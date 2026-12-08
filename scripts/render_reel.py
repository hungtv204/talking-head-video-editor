"""Production 1080x1920 @ 30fps renderer for Talking-Head Video Editor.

Pipeline:
  1. Loads timeline.json (and optional Excel/Workspace handoff via load_handoff.py).
  2. Auto-runs extract_matte.py if matteDir/matte_alpha.mp4 is missing.
  3. Applies Moody Olive-Charcoal LUT to source frames (unless grade=false / --no-grade).
  4. Serves skill root over an in-memory 127.0.0.1 HTTP server for zero-CORS WOFF2 loading.
  5. Renders every frame via Playwright Chromium + unified effects_engine.js (with Design System tokens & 3-platform CTA).
  6. Mixes source audio + synchronized effect SFX cues through FFmpeg alimiter (<= -2.0 dB).
  7. Auto-generates 5x4 contact_sheet.jpg, DANH_SACH_TEP_DA_DUNG.md, and fframes-inspired <stem>_qa_report.json.
"""

from __future__ import annotations

import argparse
import base64
from datetime import datetime
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import re
import subprocess
import tempfile
import threading

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

import load_handoff

SKILL_ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = SKILL_ROOT / "assets" / "sfx"

DEFAULT_SFX_MAP = {
    "01_orbit": ["whoosh.wav"],
    "02_couch_wall": ["shutter-modern.wav"],
    "03_ui_world": ["tick.wav"],
    "04_frame_break": ["whip.wav"],
    "05_digital_zoom": ["soft-impact.wav"],
    "06_phone_mockup": ["soft-impact.wav", "ding.wav"],
    "07_checklist": ["switch.wav"],
    "08_headline_wall": ["mouse-click.wav"],
    "09_zoom_through_cut": ["whip.wav", "whoosh.wav"],
    "10_chart_grow": ["whoosh.wav", "ding.wav"],
    "11_pull_back_reveal": ["whoosh.wav", "switch.wav"],
    "12_green_screen": ["shutter-modern.wav"],
    "13_paper_cut": ["page-turn.wav"],
    "14_doodle_boil": ["page-turn.wav"],
    "15_vertigo": ["whip.wav"],
    "16_cover_story": ["shutter-modern.wav"],
    "17_glass_type": ["ding.wav"],
    "19_social_cta": ["mouse-click.wav", "ding.wav"],
}


def launch_browser(pw):
    for ch in ("msedge", "chrome"):
        try:
            return pw.chromium.launch(headless=True, channel=ch)
        except Exception:
            pass
    return pw.chromium.launch(headless=True)


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, fmt: str, *args) -> None:
        return


def start_skill_server() -> tuple[ThreadingHTTPServer, int]:
    handler = partial(QuietHandler, directory=str(SKILL_ROOT))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = server.server_address[1]
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server, port


def build_vignette_mask(w: int, h: int) -> np.ndarray:
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w * 0.5) / (w * 0.5)
    ny = (yy - h * 0.5) / (h * 0.5)
    dist = np.sqrt(nx * nx + ny * ny)
    vig = np.clip(1.0 - 0.34 * (dist ** 1.8), 0.58, 1.0)
    return vig[:, :, None]


def grade_olive_charcoal(bgr: np.ndarray, vig_mask: np.ndarray) -> np.ndarray:
    """Fast vectorized Moody Olive-Charcoal grade."""
    f = bgr.astype(np.float32) / 255.0
    f = np.clip((f - 0.5) * 1.08 + 0.5 - 0.02, 0.0, 1.0)
    luma = (0.114 * f[:, :, 0] + 0.587 * f[:, :, 1] + 0.299 * f[:, :, 2])[:, :, None]
    f = luma + (f - luma) * 0.84
    f[:, :, 0] = np.clip(f[:, :, 0] - 0.025, 0.0, 1.0)
    f[:, :, 1] = np.clip(f[:, :, 1] + 0.015, 0.0, 1.0)
    f[:, :, 2] = np.clip(f[:, :, 2] - 0.020, 0.0, 1.0)
    f = f * vig_mask
    return (np.clip(f, 0.0, 1.0) * 255.0).astype(np.uint8)


def bgr_to_data_url(bgr: np.ndarray, quality: int = 88) -> str:
    ok, buf = cv2.imencode(".jpg", bgr, [cv2.IMWRITE_JPEG_QUALITY, quality])
    if not ok:
        raise RuntimeError("Failed to encode JPEG frame")
    return "data:image/jpeg;base64," + base64.b64encode(buf.tobytes()).decode("ascii")


def file_to_data_url(file_path: Path | str | None) -> str | None:
    if not file_path:
        return None
    p = Path(file_path)
    if not p.exists():
        return None
    ext = p.suffix.lower().lstrip(".")
    mime = "image/png" if ext == "png" else "image/webp" if ext == "webp" else "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(p.read_bytes()).decode("ascii")


def resolve_path(p_str: str, base_dir: Path) -> Path:
    p = Path(p_str)
    if p.is_absolute():
        return p
    if (base_dir / p).exists():
        return (base_dir / p).resolve()
    return (SKILL_ROOT / p).resolve()


def mix_audio_with_sfx(
    raw_video_no_audio: Path,
    source_video: Path,
    timeline: dict,
    total_dur: float,
    out_mp4: Path,
) -> list[str]:
    """Mix source audio + effect SFX cues + alimiter <= -2.0 dB. Returns used SFX filenames."""
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(source_video)],
        capture_output=True, text=True, check=False,
    )
    has_src_audio = bool(probe.stdout.strip())
    src_vol = float(timeline.get("sourceAudioVolume", 0.85))

    inputs: list[str] = ["-i", str(raw_video_no_audio)]
    filter_parts: list[str] = []
    mix_labels: list[str] = []
    used_sfx: list[str] = []
    in_idx = 1

    if has_src_audio:
        inputs.extend(["-i", str(source_video)])
        filter_parts.append(f"[{in_idx}:a]atrim=0:{total_dur:.3f},asetpts=PTS-STARTPTS,volume={src_vol:.2f}[a_src]")
        mix_labels.append("[a_src]")
        in_idx += 1
    else:
        filter_parts.append(f"anullsrc=r=44100:cl=stereo,atrim=0:{total_dur:.3f}[a_bed]")
        mix_labels.append("[a_bed]")

    sfx_gain = float(timeline.get("sfxVolume", 0.36))
    for idx, slot in enumerate(timeline.get("effects", [])):
        sfx_list = slot.get("sfx")
        if sfx_list is None:
            sfx_list = DEFAULT_SFX_MAP.get(slot.get("effectId", ""), [])
        if not sfx_list:
            continue
        start_s = float(slot["start"])
        end_s = float(slot["end"])
        for s_idx, sfx_name in enumerate(sfx_list[:2]):
            sfx_file = SFX_DIR / sfx_name
            if not sfx_file.exists():
                continue
            used_sfx.append(sfx_name)
            cue_ms = int(round((start_s + (0.0 if s_idx == 0 else max(0.25, (end_s - start_s) * 0.55))) * 1000))
            inputs.extend(["-i", str(sfx_file)])
            lbl = f"sfx_{idx}_{s_idx}"
            filter_parts.append(f"[{in_idx}:a]aresample=44100,adelay={cue_ms}|{cue_ms},volume={sfx_gain:.2f}[{lbl}]")
            mix_labels.append(f"[{lbl}]")
            in_idx += 1

    if len(mix_labels) == 1:
        filter_parts.append(f"{mix_labels[0]}alimiter=limit=0.72:level=disabled:attack=5:release=50,volume=-0.5dB[aout]")
    else:
        joined = "".join(mix_labels)
        filter_parts.append(
            f"{joined}amix=inputs={len(mix_labels)}:duration=first:normalize=0,"
            f"alimiter=limit=0.72:level=disabled:attack=5:release=50,volume=-0.5dB[aout]"
        )

    cmd = [
        "ffmpeg", "-y", "-v", "error",
        *inputs,
        "-filter_complex", ";".join(filter_parts),
        "-map", "0:v:0", "-map", "[aout]",
        "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
        "-shortest",
        str(out_mp4),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True, check=False)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg audio mix failed:\n{res.stderr}")
    return sorted(set(used_sfx))


def run_qa_report(
    out_mp4: Path,
    sheet_path: Path,
    matte_dir: Path,
    handoff_ctx: dict | None,
    used_sfx: list[str],
) -> Path:
    """Emit machine-readable QA report inspired by fframes."""
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "stream=codec_name,pix_fmt,width,height,r_frame_rate,channels,sample_rate", "-show_entries", "format=duration", "-of", "json", str(out_mp4)],
        capture_output=True, text=True, check=True,
    )
    probe_json = json.loads(probe.stdout)
    vol_res = subprocess.run(
        ["ffmpeg", "-i", str(out_mp4), "-af", "volumedetect", "-f", "null", "-"],
        capture_output=True, text=True, check=False,
    )
    mean_db = None
    max_db = None
    for line in vol_res.stderr.splitlines():
        if "mean_volume:" in line:
            m = re.search(r"mean_volume:\s*([-\d.]+)", line)
            if m:
                mean_db = float(m.group(1))
        if "max_volume:" in line:
            m = re.search(r"max_volume:\s*([-\d.]+)", line)
            if m:
                max_db = float(m.group(1))

    matte_meta = {}
    if (matte_dir / "metadata.json").exists():
        matte_meta = json.loads((matte_dir / "metadata.json").read_text(encoding="utf-8"))

    vstream = next((s for s in probe_json.get("streams", []) if s.get("codec_name") == "h264" or s.get("width")), {})
    report = {
        "generatedAt": datetime.now().isoformat(timespec="seconds"),
        "outputMp4": str(out_mp4),
        "contactSheet": str(sheet_path),
        "video": {
            "codec": vstream.get("codec_name"),
            "pixFmt": vstream.get("pix_fmt"),
            "width": vstream.get("width"),
            "height": vstream.get("height"),
            "fps": vstream.get("r_frame_rate"),
            "durationSec": float(probe_json.get("format", {}).get("duration", 0)),
        },
        "audio": {
            "meanVolumeDb": mean_db,
            "maxVolumeDb": max_db,
            "passPeakLimit": (max_db is not None and max_db <= -2.0),
        },
        "matte": {
            "backend": matte_meta.get("backend"),
            "frameCount": matte_meta.get("frameCount"),
            "avgCoverage": matte_meta.get("avgCoverage"),
        },
        "usedSfx": used_sfx,
        "handoffWarnings": (handoff_ctx or {}).get("warnings", []),
        "handoffMissingFiles": (handoff_ctx or {}).get("missingFiles", []),
    }
    qa_path = out_mp4.parent / f"{out_mp4.stem}_qa_report.json"
    qa_path.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    return qa_path


def write_used_files_manifest(
    manifest_path: Path,
    out_mp4: Path,
    timeline_path: Path,
    src_video: Path,
    matte_dir: Path,
    used_sfx: list[str],
    handoff_ctx: dict | None,
) -> Path:
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    lines = [
        "# DANH SÁCH TỆP ĐÃ DÙNG",
        f"- Ngày xuất: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}",
        f"- Video đầu ra: `{out_mp4}`",
        f"- Timeline JSON: `{timeline_path}`",
        f"- Video nguồn (đọc trực tiếp, không sửa file gốc): `{src_video}`",
        f"- Thư mục Alpha Matte: `{matte_dir}`",
    ]
    if handoff_ctx:
        cta = handoff_ctx.get("socialCta", {})
        ds = handoff_ctx.get("designSystem", {})
        lines.extend([
            "",
            "## Tài Nguyên Nhận Diện & Handoff (Chỉ Tham Chiếu Path)",
            f"- Kênh / Nền tảng: `{cta.get('name') or 'N/A'}` (`{cta.get('platform')}`)",
            f"- Theme Mode: `{ds.get('themeMode')}` | Màu chính: `{ds.get('primary')}` | Màu nhấn: `{ds.get('accent')}`",
            f"- Ảnh đại diện: `{cta.get('avatarPath') or 'Chưa có'}`",
            f"- Thẻ cuối thiết kế sẵn: `{cta.get('endCardPath') or 'Dùng template động'}`",
        ])
        for sf in handoff_ctx.get("resolvedSourceFiles", []):
            lines.append(f"- Tư liệu cột Q: `{sf.get('path')}` (exists={sf.get('exists')})")
    if used_sfx:
        lines.extend(["", "## Âm Thanh SFX Đã Dùng"])
        for s in used_sfx:
            lines.append(f"- `{SFX_DIR / s}`")
    manifest_path.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return manifest_path


def render_timeline(
    timeline_path: Path,
    out_mp4: Path,
    grade: bool = True,
    safe_mode: str = "organic",
    max_duration: float | None = None,
    handoff_excel: Path | None = None,
    workspace: Path | None = None,
    video_id: str | None = None,
    theme_mode: str = "studio_hybrid",
    manifest_out: Path | None = None,
) -> None:
    tl_dir = timeline_path.parent
    timeline = json.loads(timeline_path.read_text(encoding="utf-8"))
    if "grade" in timeline and grade:
        grade = bool(timeline["grade"])

    handoff_ctx = None
    if handoff_excel or workspace:
        handoff_ctx = load_handoff.load_context(
            excel_path=handoff_excel,
            workspace_path=workspace,
            video_id=video_id,
            theme_mode=theme_mode,
        )
        for w in handoff_ctx.get("warnings", []):
            print(f"[handoff WARNING] {w}")
        for m in handoff_ctx.get("missingFiles", []):
            print(f"[handoff MISSING] {m}")

    design_system = dict(timeline.get("designSystem", {}))
    if handoff_ctx:
        design_system = dict(handoff_ctx["designSystem"])
        design_system.update(timeline.get("designSystem", {}))
        design_system["themeMode"] = theme_mode

    src_video = resolve_path(timeline["sourceVideo"], tl_dir)
    matte_dir = resolve_path(timeline.get("matteDir", str(tl_dir / "matte")), tl_dir)

    if not (matte_dir / "matte_alpha.mp4").exists() or not (matte_dir / "contours.json").exists():
        print(f"[render_reel] Matte missing at {matte_dir}, running extract_matte.py...")
        subprocess.run(
            ["python", str(SKILL_ROOT / "scripts" / "extract_matte.py"), "--input", str(src_video), "--out-dir", str(matte_dir)],
            check=True,
        )

    contours = json.loads((matte_dir / "contours.json").read_text(encoding="utf-8"))
    cap_bg = cv2.VideoCapture(str(src_video))
    cap_alpha = cv2.VideoCapture(str(matte_dir / "matte_alpha.mp4"))
    if not cap_bg.isOpened() or not cap_alpha.isOpened():
        raise RuntimeError("Failed to open source video or matte_alpha.mp4")

    fps = float(timeline.get("fps") or cap_bg.get(cv2.CAP_PROP_FPS) or 30.0)
    src_frames = int(cap_bg.get(cv2.CAP_PROP_FRAME_COUNT))
    effects = timeline.get("effects", [])
    captions = timeline.get("captions", [])
    tl_end = max([float(e["end"]) for e in effects] + [float(c["end"]) for c in captions] + [src_frames / fps])
    if max_duration is not None:
        tl_end = min(tl_end, max_duration)
    total_frames = int(round(tl_end * fps))

    # Prepare optional real avatar / end-card data URLs from handoff
    handoff_cta_props = {}
    if handoff_ctx:
        cta = handoff_ctx["socialCta"]
        handoff_cta_props = {
            "platform": cta.get("platform"),
            "name": cta.get("name"),
            "handle": cta.get("handle"),
            "bio1": cta.get("bio1"),
            "keyword": cta.get("keyword"),
            "avatarUrl": file_to_data_url(cta.get("avatarPath")),
            "endCardImageUrl": file_to_data_url(cta.get("endCardPath")),
        }

    lang = timeline.get("lang", "vi")
    hook_cfg = timeline.get("hookHeader", {})
    vig_mask = build_vignette_mask(1080, 1920)
    out_mp4.parent.mkdir(parents=True, exist_ok=True)

    server, port = start_skill_server()
    stage_url = f"http://127.0.0.1:{port}/resources/stage.html"

    with tempfile.TemporaryDirectory() as tmp_dir:
        raw_mp4 = Path(tmp_dir) / "video_only.mp4"
        ff_cmd = [
            "ffmpeg", "-y", "-v", "error",
            "-f", "image2pipe", "-vcodec", "mjpeg", "-r", f"{fps:.3f}",
            "-i", "-",
            "-vf", "format=yuv420p",
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
            str(raw_mp4),
        ]
        ff_proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)

        with sync_playwright() as pw:
            browser = launch_browser(pw)
            page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            page.goto(stage_url, wait_until="networkidle")
            page.evaluate("() => document.fonts.ready")

            for f_idx in range(total_frames):
                ok1, bgr = cap_bg.read()
                ok2, alpha_bgr = cap_alpha.read()
                if not ok1 or not ok2:
                    cap_bg.set(cv2.CAP_PROP_POS_FRAMES, 0)
                    cap_alpha.set(cv2.CAP_PROP_POS_FRAMES, 0)
                    ok1, bgr = cap_bg.read()
                    ok2, alpha_bgr = cap_alpha.read()

                if bgr.shape[:2] != (1920, 1080):
                    bgr = cv2.resize(bgr, (1080, 1920), interpolation=cv2.INTER_AREA)
                if alpha_bgr.shape[:2] != (1920, 1080):
                    alpha_bgr = cv2.resize(alpha_bgr, (1080, 1920), interpolation=cv2.INTER_LINEAR)

                if grade:
                    bgr = grade_olive_charcoal(bgr, vig_mask)

                t_sec = f_idx / fps
                active_slot = None
                for slot in effects:
                    if float(slot["start"]) <= t_sec < float(slot["end"]):
                        active_slot = slot
                        break
                if active_slot is None and effects and t_sec >= float(effects[-1]["end"]):
                    active_slot = effects[-1]

                if active_slot:
                    s0, s1 = float(active_slot["start"]), float(active_slot["end"])
                    p = (t_sec - s0) / max(0.05, s1 - s0)
                    eff_id = active_slot["effectId"]
                    eff_props = dict(active_slot.get("props", {}))
                    if eff_id == "19_social_cta" and handoff_cta_props:
                        for k, v in handoff_cta_props.items():
                            if v is not None and k not in eff_props:
                                eff_props[k] = v
                    eff_counter = active_slot.get("counter")
                    eff_label = active_slot.get("label")
                    show_label = active_slot.get("showLabel", True)
                else:
                    p = 0.5
                    eff_id = "18_kinetic_captions"
                    eff_props = {}
                    eff_counter = None
                    eff_label = None
                    show_label = False

                active_cap = None
                for cap in captions:
                    if float(cap["start"]) <= t_sec < float(cap["end"]):
                        c0, c1 = float(cap["start"]), float(cap["end"])
                        active_cap = {
                            "text": cap["text"],
                            "progress": (t_sec - c0) / max(0.05, c1 - c0),
                            "duration": c1 - c0,
                            "position": cap.get("position", "auto"),
                        }
                        break

                show_hook = False
                if hook_cfg.get("enabled", True):
                    h_start = float(hook_cfg.get("start", 0.0))
                    h_end = float(hook_cfg.get("end", 8.5))
                    show_hook = h_start <= t_sec < h_end

                c_idx = f_idx % max(1, len(contours))
                needs_l2 = eff_id not in (
                    "05_digital_zoom", "09_zoom_through_cut", "11_pull_back_reveal",
                    "18_kinetic_captions", "19_social_cta"
                )
                bgr_send = cv2.resize(bgr, (720, 1280), interpolation=cv2.INTER_AREA)
                subj_url = None
                if needs_l2:
                    bgr_540 = cv2.resize(bgr, (540, 960), interpolation=cv2.INTER_AREA)
                    alp_540 = cv2.resize(alpha_bgr[:, :, 0], (540, 960), interpolation=cv2.INTER_LINEAR)
                    ok_png, png_buf = cv2.imencode(".png", np.dstack([bgr_540, alp_540]), [cv2.IMWRITE_PNG_COMPRESSION, 1])
                    if ok_png:
                        subj_url = "data:image/png;base64," + base64.b64encode(png_buf.tobytes()).decode("ascii")

                payload = {
                    "bgUrl": bgr_to_data_url(bgr_send, quality=88),
                    "alphaUrl": None,
                    "subjectRgbaUrl": subj_url,
                    "contour": contours[c_idx] if contours else [],
                    "effectId": eff_id,
                    "progress": max(0.0, min(1.0, p)),
                    "frameIndex": f_idx,
                    "lang": lang,
                    "safeMode": safe_mode,
                    "designSystem": design_system,
                    "props": eff_props,
                    "counter": eff_counter,
                    "effectLabel": eff_label,
                    "showEffectLabel": show_label,
                    "showHookHeader": show_hook,
                    "bottomScrim": bool(timeline.get("bottomScrim", False)),
                    "hookLine1": hook_cfg.get("line1"),
                    "hookLine2": hook_cfg.get("line2"),
                    "caption": active_cap,
                }
                page.evaluate("(p) => window.renderStage(p)", payload)
                shot = page.screenshot(type="jpeg", quality=92)
                assert ff_proc.stdin is not None
                ff_proc.stdin.write(shot)

                if (f_idx + 1) % 60 == 0 or f_idx + 1 == total_frames:
                    print(f"[render_reel] {f_idx + 1}/{total_frames} frames")

            browser.close()

        assert ff_proc.stdin is not None
        ff_proc.stdin.close()
        if ff_proc.wait() != 0:
            raise RuntimeError("FFmpeg H.264 pipe encoding failed")

        cap_bg.release()
        cap_alpha.release()
        used_sfx = mix_audio_with_sfx(raw_mp4, src_video, timeline, tl_end, out_mp4)

    server.shutdown()

    sheet_path = out_mp4.parent / f"{out_mp4.stem}_contact_sheet.jpg"
    sample_fps = 20.0 / max(1.0, tl_end)
    subprocess.run(
        [
            "ffmpeg", "-y", "-v", "error",
            "-i", str(out_mp4),
            "-vf", f"fps={sample_fps:.4f},scale=270:480,tile=5x4",
            "-frames:v", "1",
            str(sheet_path),
        ],
        check=True,
    )

    qa_path = run_qa_report(out_mp4, sheet_path, matte_dir, handoff_ctx, used_sfx)
    m_path = manifest_out or (out_mp4.parent / "DANH_SACH_TEP_DA_DUNG.md")
    write_used_files_manifest(m_path, out_mp4, timeline_path, src_video, matte_dir, used_sfx, handoff_ctx)
    print(f"[render_reel] Completed: {out_mp4}\n  contact_sheet={sheet_path}\n  qa_report={qa_path}\n  manifest={m_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Render 1080x1920 Talking-Head Reels timeline to MP4.")
    parser.add_argument("--timeline", required=True, help="Path to timeline.json")
    parser.add_argument("--out", required=True, help="Output MP4 path")
    parser.add_argument("--no-grade", action="store_true", help="Disable Moody Olive-Charcoal grade")
    parser.add_argument("--safe-mode", choices=["organic", "ads"], default="organic")
    parser.add_argument("--max-duration", type=float, default=None)
    parser.add_argument("--handoff", help="Optional Excel handoff .xlsx path from chien-luoc-noi-dung-bds")
    parser.add_argument("--workspace", help="Optional Workspace root containing _Brand kit/ and project folders")
    parser.add_argument("--video-id", help="Optional Mã video (e.g., BDS-01) in Excel handoff")
    parser.add_argument("--theme-mode", choices=["studio_hybrid", "brand_strict"], default="studio_hybrid")
    parser.add_argument("--manifest-out", help="Optional path for DANH_SACH_TEP_DA_DUNG.md")
    args = parser.parse_args()

    render_timeline(
        Path(args.timeline).resolve(),
        Path(args.out).resolve(),
        grade=not args.no_grade,
        safe_mode=args.safe_mode,
        max_duration=args.max_duration,
        handoff_excel=Path(args.handoff).resolve() if args.handoff else None,
        workspace=Path(args.workspace).resolve() if args.workspace else None,
        video_id=args.video_id,
        theme_mode=args.theme_mode,
        manifest_out=Path(args.manifest_out).resolve() if args.manifest_out else None,
    )


if __name__ == "__main__":
    main()
