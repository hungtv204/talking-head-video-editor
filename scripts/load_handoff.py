"""Unified Workspace & Excel Handoff Loader for talking-head-video-editor.

Reads BOTH:
  1. Excel workbooks exported by `chien-luoc-noi-dung-bds` (v1.5.0):
     - Chiến lược kênh
     - Kho tư liệu
     - Nhận diện video (and fallback Design system video)
     - Kế hoạch 4 tuần (columns B..Q, multi-line Col Q source paths)
  2. Real `_Brand kit/` + `<TenVietTat>/1..7` Workspace structure:
     - `_Brand kit/Signature/SIGNATURE_*.md` (6-line brand card)
     - `_Brand kit/Avatar/`, `Logo/`, `Nhac/`, `Mau-va-chu/`, `Mau-dung/`

Enforces:
  - Zero-Fabrication: treats 'chưa có' / 'chưa xác nhận' / empty as None.
  - Approval Gate: flags unapproved channel identity or video rows.
  - WCAG 2.1 Contrast Guard: auto-computes safe `onAccent` and `accentGlow`.
  - Non-Overwriting Output Versioning: `_v1 -> _v2` in `3 Video hoàn chỉnh/YYYY-MM/`.
"""

from __future__ import annotations

import argparse
from datetime import datetime
import json
from pathlib import Path
import re
import unicodedata

UNSET_MARKERS = {"", "chưa có", "chua co", "chưa xác nhận", "chua xac nhan", "none", "n/a", "-"}


def clean_val(val) -> str | None:
    if val is None:
        return None
    s = str(val).strip()
    if s.lower() in UNSET_MARKERS:
        return None
    return s


def extract_hex(text: str | None) -> str | None:
    if not text:
        return None
    m = re.search(r"#([0-9a-fA-F]{6})\b", text)
    return f"#{m.group(1).upper()}" if m else None


def hex_to_rgb(hex_str: str) -> tuple[int, int, int]:
    h = hex_str.lstrip("#")
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def relative_luminance(hex_str: str) -> float:
    def lin(c: int) -> float:
        v = c / 255.0
        return v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4

    r, g, b = hex_to_rgb(hex_str)
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)


def contrast_ratio(hex1: str, hex2: str) -> float:
    l1, l2 = relative_luminance(hex1), relative_luminance(hex2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def lighten_hex(hex_str: str, mix: float = 0.28) -> str:
    r, g, b = hex_to_rgb(hex_str)
    nr = int(round(r + (255 - r) * mix))
    ng = int(round(g + (255 - g) * mix))
    nb = int(round(b + (255 - b) * mix))
    return f"#{nr:02X}{ng:02X}{nb:02X}"


def slugify_vi(text: str) -> str:
    s = unicodedata.normalize("NFD", text.replace("đ", "d").replace("Đ", "D"))
    s = "".join(ch for ch in s if unicodedata.category(ch) != "Mn")
    s = re.sub(r"[^a-zA-Z0-9]+", "-", s).strip("-").lower()
    return s or "video"


def normalize_platform(channel_text: str | None) -> str:
    if not channel_text:
        return "tiktok"
    low = channel_text.lower()
    if "facebook" in low or "fb" in low or "reels fb" in low:
        return "facebook"
    if "insta" in low or "ig" in low:
        return "instagram"
    return "tiktok"


AVAILABLE_FONTS = (
    "Anton",
    "Be Vietnam Pro",
    "Cormorant Garamond",
    "Dancing Script",
    "JetBrains Mono",
    "Lora",
    "Merriweather",
    "Montserrat",
    "Oswald",
    "Pangolin",
    "Patrick Hand",
    "Playfair Display",
    "Space Grotesk",
)

FONT_PAIRS: dict[str, dict[str, str]] = {
    "editorial-luxury": {
        "display": "Playfair Display",
        "body": "Be Vietnam Pro",
        "serif": "Playfair Display",
        "impact": "Playfair Display",
    },
    "b2b-executive": {
        "display": "Space Grotesk",
        "body": "Be Vietnam Pro",
        "serif": "Playfair Display",
        "impact": "Space Grotesk",
    },
    "tech-blueprint": {
        "display": "JetBrains Mono",
        "body": "Space Grotesk",
        "serif": "Playfair Display",
        "impact": "JetBrains Mono",
    },
    "whiteboard-marker": {
        "display": "Patrick Hand",
        "body": "Be Vietnam Pro",
        "serif": "Patrick Hand",
        "impact": "Patrick Hand",
    },
    "chalk-sketch": {
        "display": "Pangolin",
        "body": "Oswald",
        "serif": "Pangolin",
        "impact": "Pangolin",
    },
    "bold-viral-hook": {
        "display": "Anton",
        "body": "Be Vietnam Pro",
        "serif": "Playfair Display",
        "impact": "Anton",
    },
    "poetic-essay": {
        "display": "Cormorant Garamond",
        "body": "Lora",
        "serif": "Cormorant Garamond",
        "impact": "Cormorant Garamond",
    },
    "modern-storyteller": {
        "display": "Merriweather",
        "body": "Montserrat",
        "serif": "Merriweather",
        "impact": "Merriweather",
    },
}


def map_font_family(font_raw: str | None) -> tuple[str, str]:
    """Map font string from Excel/Brand to local bundled Vietnamese-ready WOFF2 families."""
    if not font_raw:
        return "Be Vietnam Pro", "Be Vietnam Pro"
    parts = [p.strip() for p in re.split(r"[/,|]", font_raw) if p.strip()]
    matched: list[str] = []
    for p in parts:
        found = next((f for f in AVAILABLE_FONTS if f.lower() in p.lower()), None)
        if found:
            matched.append(found)
    if not matched:
        return "Be Vietnam Pro", "Be Vietnam Pro"
    if len(matched) == 1:
        return matched[0], matched[0]
    return matched[0], matched[1]


def parse_signature_md(sig_path: Path) -> dict:
    """Parse 6-line SIGNATURE_tenkhongdau.md per Workspace Prompt contract."""
    text = sig_path.read_text(encoding="utf-8", errors="ignore")
    out: dict[str, str | None] = {
        "file": str(sig_path),
        "channelName": None,
        "signature": None,
        "accentColor": None,
        "endStyle": None,
        "audioStinger": None,
        "avatarRef": None,
    }
    for raw_line in text.splitlines():
        line = re.sub(r"^[\-\*\d\.\s]+", "", raw_line).strip()
        if ":" not in line:
            continue
        k, v = [p.strip() for p in line.split(":", 1)]
        kl = k.lower()
        val = clean_val(v)
        if "tên hiển thị" in kl or "tên kênh" in kl:
            out["channelName"] = val
        elif "định vị" in kl or "signature" in kl:
            out["signature"] = val
        elif "màu nhấn" in kl or "màu" in kl:
            out["accentColor"] = extract_hex(val) or val
        elif "kiểu kết thúc" in kl or "thẻ cuối" in kl:
            out["endStyle"] = val
        elif "âm hiệu" in kl or "nhạc hiệu" in kl:
            out["audioStinger"] = val
        elif "ảnh đại diện" in kl or "avatar" in kl:
            out["avatarRef"] = val
    return out


def scan_brand_kit(workspace: Path) -> dict:
    """Scan _Brand kit/ subfolders strictly by path reference."""
    bk = workspace / "_Brand kit"
    result: dict = {
        "exists": bk.exists(),
        "root": str(bk),
        "signatureDoc": None,
        "avatars": [],
        "logos": [],
        "audio": [],
        "colorsAndFonts": [],
        "templates": [],
    }
    if not bk.exists():
        return result

    sig_dir = bk / "Signature"
    if sig_dir.exists():
        sigs = sorted(sig_dir.glob("SIGNATURE_*.md"))
        if sigs:
            result["signatureDoc"] = parse_signature_md(sigs[0])

    for key, sub in [
        ("avatars", "Avatar"),
        ("logos", "Logo"),
        ("audio", "Nhac"),
        ("colorsAndFonts", "Mau-va-chu"),
        ("templates", "Mau-dung"),
    ]:
        folder = bk / sub
        if folder.exists():
            result[key] = [
                str(p)
                for p in sorted(folder.iterdir())
                if p.is_file() and p.name.upper() != "QUY-TAC.MD"
            ]
    return result


def resolve_ref_path(raw_path: str | None, excel_dir: Path | None, workspace: Path | None) -> tuple[str | None, bool]:
    if not raw_path:
        return None, False
    p = Path(raw_path)
    candidates: list[Path] = []
    if p.is_absolute():
        candidates.append(p)
    else:
        if workspace:
            candidates.append(workspace / p)
        if excel_dir:
            candidates.append(excel_dir / p)
            candidates.append(excel_dir.parent / p)
    for c in candidates:
        if c.exists():
            return str(c.resolve()), True
    return raw_path, False


def parse_excel_handoff(excel_path: Path, video_id: str | None) -> dict:
    import openpyxl

    wb = openpyxl.load_workbook(excel_path, data_only=True, read_only=True)
    data: dict = {
        "excelPath": str(excel_path),
        "strategy": {},
        "storage": {},
        "identity": {},
        "videoRow": None,
        "approvedVideoIds": [],
        "warnings": [],
    }

    # 1. Chiến lược kênh
    if "Chiến lược kênh" in wb.sheetnames:
        ws = wb["Chiến lược kênh"]
        for row in ws.iter_rows(values_only=True):
            label = clean_val(row[1] if len(row) > 1 else None)
            val = clean_val(row[2] if len(row) > 2 else None)
            if not label:
                continue
            ll = label.lower()
            if "tên kênh" in ll:
                data["strategy"]["channelName"] = val
            elif "kỳ vọng" in ll:
                data["strategy"]["expectation"] = val
            elif "mục tiêu" in ll:
                data["strategy"]["goal"] = val
            elif "người xem" in ll:
                data["strategy"]["audience"] = val
            elif "định vị" in ll:
                data["strategy"]["positioning"] = val

    # 2. Kho tư liệu
    if "Kho tư liệu" in wb.sheetnames:
        ws = wb["Kho tư liệu"]
        for row in ws.iter_rows(values_only=True):
            label = clean_val(row[1] if len(row) > 1 else None)
            val = clean_val(row[2] if len(row) > 2 else None)
            if not label:
                continue
            ll = label.lower()
            if "tên dự án" in ll:
                data["storage"]["projectName"] = val
            elif "tên viết tắt" in ll:
                data["storage"]["shortName"] = val
            elif "path gốc workspace" in ll:
                data["storage"]["workspaceRoot"] = val

    # 3. Nhận diện video (or Design system video fallback)
    id_sheet_name = (
        "Nhận diện video"
        if "Nhận diện video" in wb.sheetnames
        else "Design system video"
        if "Design system video" in wb.sheetnames
        else None
    )
    if id_sheet_name:
        ws = wb[id_sheet_name]
        ident = data["identity"]
        ident["unapprovedItems"] = []
        for row in ws.iter_rows(values_only=True):
            item = clean_val(row[1] if len(row) > 1 else None)
            val = clean_val(row[2] if len(row) > 2 else None)
            status = clean_val(row[3] if len(row) > 3 else None)
            path_val = clean_val(row[4] if len(row) > 4 else None)
            if not item or item.lower() == "hạng mục":
                continue
            il = item.lower()
            if "tên kênh" in il:
                ident["channelName"] = val
            elif "signature" in il or "lời giới thiệu" in il:
                ident["signature"] = val
            elif "tệp avatar" in il or "tên tệp avatar" in il:
                ident["avatarFile"] = val
                if path_val:
                    ident["avatarPath"] = path_val
            elif "tệp thẻ cuối" in il:
                ident["endCardPath"] = path_val or val
            elif "mẫu thẻ cuối" in il:
                ident["endCardLayout"] = val
            elif "màu chính / màu nhấn" in il and val:
                hexes = re.findall(r"#[0-9a-fA-F]{6}", val)
                if len(hexes) >= 1:
                    ident["primaryColor"] = hexes[0].upper()
                if len(hexes) >= 2:
                    ident["accentColor"] = hexes[1].upper()
            elif "màu chính" in il:
                ident["primaryColor"] = extract_hex(val)
            elif "màu nhấn" in il:
                ident["accentColor"] = extract_hex(val)
            elif "font" in il:
                ident["fontSpec"] = val
            elif "xưng hô" in il:
                ident["pronouns"] = val
            elif "âm hiệu" in il:
                ident["audioStinger"] = val

            if status and status.lower() not in ("đã duyệt", "cách áp dụng"):
                ident["unapprovedItems"].append(f"{item}: {status}")

    # 4. Kế hoạch 4 tuần (B..Q)
    if "Kế hoạch 4 tuần" in wb.sheetnames:
        ws = wb["Kế hoạch 4 tuần"]
        header_map: dict[str, int] = {}
        for row in ws.iter_rows(values_only=True):
            row_vals = [clean_val(c) for c in row]
            if not header_map:
                if any(v and v.lower() == "mã video" for v in row_vals):
                    for idx, h in enumerate(row_vals):
                        if h:
                            header_map[h.lower()] = idx
                continue

            def col(name_sub: str, fallback_idx: int | None = None) -> str | None:
                for hk, hi in header_map.items():
                    if name_sub in hk:
                        return row_vals[hi] if hi < len(row_vals) else None
                if fallback_idx is not None and fallback_idx < len(row_vals):
                    return row_vals[fallback_idx]
                return None

            code = col("mã video", 1)
            if not code:
                continue
            status = col("trạng thái", 5) or ""
            if status.lower() == "đã duyệt":
                data["approvedVideoIds"].append(code)

            if video_id and code.strip().lower() == video_id.strip().lower():
                raw_paths = col("path tệp", 16)
                src_paths = [p.strip() for p in re.split(r"[\r\n;]+", raw_paths) if p.strip()] if raw_paths else []
                data["videoRow"] = {
                    "videoId": code,
                    "week": col("tuần", 2),
                    "publishDate": col("ngày đăng", 3),
                    "topic": col("chủ đề", 4),
                    "status": status,
                    "channel": col("kênh", 6),
                    "platform": normalize_platform(col("kênh", 6)),
                    "owner": col("phụ trách", 7),
                    "pillar": col("trụ cột", 8),
                    "keyMessage": col("thông điệp", 9),
                    "evidenceSource": col("bằng chứng", 10),
                    "shootRequirements": col("tư liệu cần quay", 11),
                    "format": col("định dạng", 12),
                    "durationSec": col("giây", 13),
                    "cta": col("cta", 14),
                    "missingNotes": col("cần bổ sung", 15),
                    "sourcePathsRaw": src_paths,
                }
                if status.lower() != "đã duyệt":
                    data["warnings"].append(
                        f"Video {code} đang ở trạng thái '{status}' (chưa 'Đã duyệt'). Không xuất bản chính thức trước khi duyệt."
                    )

        if video_id and data["videoRow"] is None:
            data["warnings"].append(f"Không tìm thấy Mã video '{video_id}' trong tab 'Kế hoạch 4 tuần'.")

    wb.close()
    return data


def suggest_output_paths(
    workspace: Path | None, short_name: str | None, video_id: str | None, topic: str | None
) -> dict | None:
    if not workspace or not short_name:
        return None
    proj = workspace / short_name
    vid_tag = video_id or "video"
    build_dir = proj / "7 Bản dựng" / vid_tag
    now = datetime.now()
    month_dir = proj / "3 Video hoàn chỉnh" / now.strftime("%Y-%m")
    slug = slugify_vi(topic or vid_tag)[:32]
    stem_base = f"{now.strftime('%Y-%m-%d')}_{short_name}_{slug}"

    ver = 1
    if month_dir.exists():
        while (month_dir / f"{stem_base}_v{ver}.mp4").exists():
            ver += 1
    final_mp4 = month_dir / f"{stem_base}_v{ver}.mp4"
    return {
        "projectRoot": str(proj),
        "buildDir": str(build_dir),
        "manifestPath": str(build_dir / "DANH_SACH_TEP_DA_DUNG.md"),
        "finalMp4": str(final_mp4),
    }


def load_context(
    excel_path: Path | None = None,
    workspace_path: Path | None = None,
    video_id: str | None = None,
    theme_mode: str = "studio_hybrid",
    font_pair: str | None = None,
) -> dict:
    warnings: list[str] = []
    missing_files: list[str] = []

    excel_data = parse_excel_handoff(excel_path, video_id) if excel_path else None
    if excel_data:
        warnings.extend(excel_data["warnings"])

    ws_root = workspace_path
    if not ws_root and excel_data:
        raw_ws = excel_data["storage"].get("workspaceRoot")
        if raw_ws:
            ws_root = Path(raw_ws)

    brand_kit = scan_brand_kit(ws_root) if ws_root else {"exists": False}
    sig_doc = brand_kit.get("signatureDoc") or {}
    ident = (excel_data or {}).get("identity", {})
    strat = (excel_data or {}).get("strategy", {})
    vrow = (excel_data or {}).get("videoRow") or {}

    # Cross-check SIGNATURE_*.md vs Excel
    if sig_doc.get("channelName") and ident.get("channelName") and sig_doc["channelName"] != ident["channelName"]:
        warnings.append(
            f"Xung đột tên kênh: SIGNATURE='{sig_doc['channelName']}' vs Excel='{ident['channelName']}'."
        )
    if sig_doc.get("accentColor") and ident.get("accentColor") and sig_doc["accentColor"] != ident["accentColor"]:
        warnings.append(
            f"Xung đột màu nhấn: SIGNATURE='{sig_doc['accentColor']}' vs Excel='{ident['accentColor']}'."
        )

    channel_name = sig_doc.get("channelName") or ident.get("channelName") or strat.get("channelName")
    signature_text = sig_doc.get("signature") or ident.get("signature")
    primary_color = ident.get("primaryColor") or "#101211"
    accent_color = sig_doc.get("accentColor") or ident.get("accentColor") or "#F8E479"
    font_display, font_body = map_font_family(ident.get("fontSpec"))
    font_serif = "Playfair Display"
    font_impact = "Anton"
    active_font_pair = font_pair if font_pair in FONT_PAIRS else None
    if active_font_pair:
        fp = FONT_PAIRS[active_font_pair]
        font_display = fp["display"]
        font_body = fp["body"]
        font_serif = fp["serif"]
        font_impact = fp["impact"]

    # WCAG 2.1 contrast check for buttons/pills on accent
    on_accent = "#111210" if contrast_ratio("#111210", accent_color) >= contrast_ratio("#FFFFFF", accent_color) else "#FFFFFF"
    accent_glow = lighten_hex(accent_color, 0.28)
    wcag_btn = round(contrast_ratio(on_accent, accent_color), 2)
    if wcag_btn < 4.5:
        warnings.append(f"Độ tương phản chữ trên màu nhấn {accent_color} đạt {wcag_btn}:1 (< 4.5:1).")

    # Resolve real avatar & end-card paths
    excel_dir = excel_path.parent if excel_path else None
    raw_avatar = ident.get("avatarPath") or sig_doc.get("avatarRef") or (brand_kit.get("avatars") or [None])[0]
    avatar_resolved, avatar_ok = resolve_ref_path(raw_avatar, excel_dir, ws_root)
    if raw_avatar and not avatar_ok:
        missing_files.append(f"Avatar: {raw_avatar}")

    raw_endcard = ident.get("endCardPath")
    endcard_resolved, endcard_ok = resolve_ref_path(raw_endcard, excel_dir, ws_root)
    if raw_endcard and not endcard_ok:
        missing_files.append(f"Thẻ cuối: {raw_endcard}")

    # Resolve Col Q source footage paths
    resolved_sources: list[dict] = []
    for sp in vrow.get("sourcePathsRaw", []):
        rpath, ok = resolve_ref_path(sp, excel_dir, ws_root)
        resolved_sources.append({"path": rpath, "exists": ok})
        if not ok:
            missing_files.append(f"Source cột Q: {sp}")
    if vrow and not vrow.get("sourcePathsRaw"):
        missing_files.append(f"Cột Q (Path tệp tư liệu) của {vrow.get('videoId')} đang trống.")

    platform = vrow.get("platform") or normalize_platform(sig_doc.get("endStyle"))
    design_system = {
        "themeMode": theme_mode,
        "primary": primary_color,
        "accent": accent_color,
        "accentGlow": accent_glow,
        "onAccent": on_accent,
        "fontDisplay": font_display,
        "fontBody": font_body,
        "fontSerif": font_serif,
        "fontImpact": font_impact,
        "pronouns": ident.get("pronouns"),
        "audioStinger": sig_doc.get("audioStinger") or ident.get("audioStinger"),
    }
    if active_font_pair:
        design_system["fontPair"] = active_font_pair

    social_cta = {
        "platform": platform,
        "name": channel_name,
        "handle": slugify_vi(channel_name).replace("-", ".") if channel_name else None,
        "bio1": signature_text,
        "keyword": vrow.get("cta") or "BÌNH LUẬN",
        "avatarPath": avatar_resolved if avatar_ok else None,
        "endCardPath": endcard_resolved if endcard_ok else None,
        "zeroFabrication": True,
    }

    short_name = (excel_data or {}).get("storage", {}).get("shortName")
    out_paths = suggest_output_paths(ws_root, short_name, video_id, vrow.get("topic"))

    return {
        "designSystem": design_system,
        "socialCta": social_cta,
        "videoSpec": vrow,
        "strategy": strat,
        "resolvedSourceFiles": resolved_sources,
        "brandKitRefs": brand_kit,
        "approvedVideoIds": (excel_data or {}).get("approvedVideoIds", []),
        "outputPaths": out_paths,
        "warnings": warnings,
        "missingFiles": missing_files,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Load Excel Handoff + _Brand kit Workspace Design System.")
    parser.add_argument("--excel", help="Path to Chien-luoc-va-ke-hoach-noi-dung-BDS*.xlsx")
    parser.add_argument("--workspace", help="Root workspace directory containing _Brand kit/ and project folders")
    parser.add_argument("--video-id", help="Mã video in Kế hoạch 4 tuần (e.g., BDS-01)")
    parser.add_argument("--theme-mode", choices=["studio_hybrid", "brand_strict"], default="studio_hybrid")
    parser.add_argument("--font-pair", choices=sorted(FONT_PAIRS.keys()), default=None, help="Optional 2-font Vietnamese pairing preset")
    parser.add_argument("--out", help="Optional path to save resolved context JSON")
    args = parser.parse_args()

    ctx = load_context(
        excel_path=Path(args.excel).resolve() if args.excel else None,
        workspace_path=Path(args.workspace).resolve() if args.workspace else None,
        video_id=args.video_id,
        theme_mode=args.theme_mode,
        font_pair=args.font_pair,
    )
    txt = json.dumps(ctx, ensure_ascii=False, indent=2)
    if args.out:
        Path(args.out).write_text(txt, encoding="utf-8")
    print(txt)


if __name__ == "__main__":
    main()
