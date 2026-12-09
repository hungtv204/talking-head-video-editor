"""Build standalone Interactive Proposal Board HTML (de_xuat_hieu_ung_<stem>.html).

Samples 1 real video frame + RVM WebP alpha matte at the midpoint of each timeline
effect slot (~1-2s total) so the user can click any row in the proposal table and
watch that exact effect animate on the real speaker before committing to full MP4 render.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import cv2

import render_reel

SKILL_ROOT = Path(__file__).resolve().parent.parent


def build_proposal_board(timeline_path: Path, out_html: Path, grade: bool = True) -> Path:
    tl_dir = timeline_path.parent
    tl = json.loads(timeline_path.read_text(encoding="utf-8"))
    src_video = render_reel.resolve_path(tl["sourceVideo"], tl_dir)
    matte_dir = render_reel.resolve_path(tl.get("matteDir", str(tl_dir / "matte")), tl_dir)

    contours_path = matte_dir / "contours.json"
    contours = json.loads(contours_path.read_text(encoding="utf-8")) if contours_path.exists() else []
    c_stride = max(1, len(contours) // 40)
    lite_contours = contours[::c_stride] if contours else []

    cap_bg = cv2.VideoCapture(str(src_video))
    cap_alpha = cv2.VideoCapture(str(matte_dir / "matte_alpha.mp4"))
    fps = float(tl.get("fps") or cap_bg.get(cv2.CAP_PROP_FPS) or 30.0)
    src_frames = max(1, int(cap_bg.get(cv2.CAP_PROP_FRAME_COUNT)))
    effects = tl.get("effects", [])
    captions = tl.get("captions", [])
    dur_sec = max([float(e["end"]) for e in effects] + [src_frames / fps])
    vig = render_reel.build_vignette_mask(360, 640)

    slot_media: list[dict] = []
    slot_captions: list[str] = []
    slot_notes: list[str] = []

    for slot in effects:
        s0, s1 = float(slot["start"]), float(slot["end"])
        mid_t = (s0 + s1) * 0.5
        f_idx = min(src_frames - 1, max(0, int(round(mid_t * fps))))
        cap_bg.set(cv2.CAP_PROP_POS_FRAMES, f_idx)
        cap_alpha.set(cv2.CAP_PROP_POS_FRAMES, f_idx)
        ok1, bgr = cap_bg.read()
        ok2, alp = cap_alpha.read()
        if ok1 and ok2:
            bg_url, fg_url = render_reel.prepare_frame_media(
                bgr, alp, vig, grade=grade, needs_l2=True,
                bg_size=(360, 640), fg_size=(270, 480), bg_quality=82, fg_quality=84,
            )
        else:
            bg_url, fg_url = None, None
        slot_media.append({"bgUrl": bg_url, "subjectRgbaUrl": fg_url})

        # Pick representative caption overlapping this slot
        best_cap = ""
        for cap in captions:
            if float(cap["end"]) > s0 and float(cap["start"]) < s1:
                best_cap = str(cap["text"]).replace("**", "")
                break
        slot_captions.append(best_cap)
        slot_notes.append(str(slot.get("note", "")))

    cap_bg.release()
    cap_alpha.release()

    stage_html = (SKILL_ROOT / "resources" / "stage.html").read_text(encoding="utf-8")
    css_start = stage_html.index("<style>") + len("<style>")
    css_end = stage_html.index("</style>")
    stage_css = stage_html[css_start:css_end]
    engine_js = (SKILL_ROOT / "scripts" / "effects_engine.js").read_text(encoding="utf-8")
    mc_js = (SKILL_ROOT / "scripts" / "masterclass_fx_pack.js").read_text(encoding="utf-8")
    fonts_href = (SKILL_ROOT / "assets" / "fonts" / "fonts.css").as_uri()

    payload = {
        "projectName": tl.get("project") or timeline_path.stem,
        "durationSec": dur_sec,
        "timeline": tl,
        "contours": lite_contours,
        "slotMedia": slot_media,
        "slotCaptions": slot_captions,
        "slotNotes": slot_notes,
    }

    tpl = (SKILL_ROOT / "resources" / "proposal_board.html").read_text(encoding="utf-8")
    html_out = tpl.replace("<!--__FONTS_CSS_TAG__-->", f'<link rel="stylesheet" href="{fonts_href}" />')
    html_out = html_out.replace("/*__STAGE_CSS__*/", stage_css)
    html_out = html_out.replace("/*__ENGINE_JS__*/", engine_js)
    html_out = html_out.replace("/*__MC_PACK_JS__*/", mc_js)
    html_out = html_out.replace("/*__PROPOSAL_DATA__*/null", json.dumps(payload, ensure_ascii=False))

    out_html.parent.mkdir(parents=True, exist_ok=True)
    out_html.write_text(html_out, encoding="utf-8")
    print(f"[build_proposal_board] Ready ({len(effects)} slots) -> {out_html}")
    return out_html


def main() -> None:
    parser = argparse.ArgumentParser(description="Build standalone Interactive Proposal Board HTML.")
    parser.add_argument("--timeline", required=True, help="Path to timeline.json")
    parser.add_argument("--out", required=True, help="Output HTML path")
    parser.add_argument("--no-grade", action="store_true")
    args = parser.parse_args()
    build_proposal_board(Path(args.timeline).resolve(), Path(args.out).resolve(), grade=not args.no_grade)


if __name__ == "__main__":
    main()
