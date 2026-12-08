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
import concurrent.futures
from datetime import datetime
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import threading
import time

import cv2
import numpy as np
from playwright.sync_api import sync_playwright

import load_handoff

SKILL_ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = SKILL_ROOT / "assets" / "sfx"
NEEDS_L2_EXCLUDED = (
    "05_digital_zoom",
    "09_zoom_through_cut",
    "11_pull_back_reveal",
    "18_kinetic_captions",
    "19_social_cta",
)

# Precomputed uint8 LUTs for Moody Olive-Charcoal LUT (~25x faster than float32 per-pixel)
_LUT_X = np.arange(256, dtype=np.float32) / 255.0
_CONTRAST_LUT = np.clip(((_LUT_X - 0.5) * 1.08 + 0.5 - 0.02) * 255.0, 0.0, 255.0).astype(np.uint8)
_SHIFT_LUT = np.zeros((256, 1, 3), dtype=np.uint8)
_SHIFT_LUT[:, 0, 0] = np.clip(_LUT_X * 255.0 - 0.025 * 255.0, 0.0, 255.0).astype(np.uint8)
_SHIFT_LUT[:, 0, 1] = np.clip(_LUT_X * 255.0 + 0.015 * 255.0, 0.0, 255.0).astype(np.uint8)
_SHIFT_LUT[:, 0, 2] = np.clip(_LUT_X * 255.0 - 0.020 * 255.0, 0.0, 255.0).astype(np.uint8)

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
    # Masterclass 26-Effect Pack (20_press_front -> 45_checklist_hud)
    "20_press_front": ["page-turn.wav"],
    "21_paper_tear": ["page-turn.wav"],
    "22_blade_slice": ["whip.wav"],
    "23_editorial_flash": ["switch.wav"],
    "24_post_wall": ["tick.wav", "ding.wav"],
    "25_predict_keys": ["tick.wav", "mouse-click.wav"],
    "26_day_dial": ["tick.wav", "whoosh.wav"],
    "27_letter_dive": ["whip.wav"],
    "28_live_cursor": ["mouse-click.wav", "whoosh.wav"],
    "29_blow_away": ["whoosh.wav"],
    "30_voice_note": ["switch.wav", "ding.wav"],
    "31_layer_explode": ["whoosh.wav"],
    "32_sketch_words": ["page-turn.wav"],
    "33_orbit_ring": ["whoosh.wav"],
    "34_incoming_call": ["ding.wav", "mouse-click.wav"],
    "35_clone_row": ["whoosh.wav"],
    "36_code_body": ["tick.wav", "switch.wav"],
    "37_comment_drop": ["tick.wav", "mouse-click.wav"],
    "38_follow_pill": ["mouse-click.wav", "ding.wav"],
    "39_head_stack": ["soft-impact.wav"],
    "40_rack_focus": ["whoosh.wav"],
    "41_banknote": ["page-turn.wav", "ding.wav"],
    "42_impact_frame": ["soft-impact.wav"],
    "43_dolly_zoom": ["whoosh.wav"],
    "44_highlight_captions": ["tick.wav"],
    "45_checklist_hud": ["switch.wav", "tick.wav"],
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
    """Build 3-channel uint8 vignette multiplier mask matching original tone curve."""
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w * 0.5) / (w * 0.5)
    ny = (yy - h * 0.5) / (h * 0.5)
    dist = np.sqrt(nx * nx + ny * ny)
    vig = np.clip(1.0 - 0.34 * (dist ** 1.8), 0.58, 1.0)
    vig_u8 = np.clip(vig * 255.0, 0.0, 255.0).astype(np.uint8)
    return np.repeat(vig_u8[:, :, None], 3, axis=2)


def _normalize_vignette_u8(vig_mask: np.ndarray, target_hw: tuple[int, int]) -> np.ndarray:
    """Ensure uint8 3-channel vignette mask matching target (h, w)."""
    if vig_mask.dtype != np.uint8:
        arr = np.clip(vig_mask * 255.0, 0.0, 255.0).astype(np.uint8)
    else:
        arr = vig_mask
    if arr.ndim == 2:
        arr = np.repeat(arr[:, :, None], 3, axis=2)
    elif arr.shape[2] == 1:
        arr = np.repeat(arr, 3, axis=2)
    if arr.shape[:2] != target_hw:
        arr = cv2.resize(arr, (target_hw[1], target_hw[0]), interpolation=cv2.INTER_LINEAR)
    return arr


def grade_olive_charcoal(bgr: np.ndarray, vig_mask: np.ndarray) -> np.ndarray:
    """SIMD OpenCV LUT implementation of Moody Olive-Charcoal grade."""
    g = cv2.LUT(bgr, _CONTRAST_LUT)
    gray = cv2.cvtColor(g, cv2.COLOR_BGR2GRAY)
    gray3 = cv2.cvtColor(gray, cv2.COLOR_GRAY2BGR)
    g = cv2.addWeighted(g, 0.84, gray3, 0.16, 0.0)
    g = cv2.LUT(g, _SHIFT_LUT)
    vig_u8 = _normalize_vignette_u8(vig_mask, bgr.shape[:2])
    return cv2.multiply(g, vig_u8, scale=1.0 / 255.0)


def encode_rgba_data_url(bgra: np.ndarray, quality: int = 90) -> str | None:
    """Encode 4-channel BGRA cutout using fast WebP (fallback to fast PNG)."""
    ok, buf = cv2.imencode(".webp", bgra, [cv2.IMWRITE_WEBP_QUALITY, quality])
    if ok:
        return "data:image/webp;base64," + base64.b64encode(buf.tobytes()).decode("ascii")
    ok_png, png_buf = cv2.imencode(".png", bgra, [cv2.IMWRITE_PNG_COMPRESSION, 1])
    if ok_png:
        return "data:image/png;base64," + base64.b64encode(png_buf.tobytes()).decode("ascii")
    return None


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
    render_stats: dict | None = None,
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
        "renderStats": render_stats or {},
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


def resolve_frame_state(
    f_idx: int,
    fps: float,
    timeline: dict,
    handoff_cta_props: dict,
) -> dict:
    """Compute active effect, progress, caption, and hook state for frame index."""
    t_sec = f_idx / fps
    effects = timeline.get("effects", [])
    captions = timeline.get("captions", [])
    hook_cfg = timeline.get("hookHeader", {})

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

    return {
        "effectId": eff_id,
        "progress": max(0.0, min(1.0, p)),
        "props": eff_props,
        "counter": eff_counter,
        "effectLabel": eff_label,
        "showEffectLabel": show_label,
        "showHookHeader": show_hook,
        "caption": active_cap,
    }


def prepare_frame_media(
    bgr: np.ndarray,
    alpha_bgr: np.ndarray,
    vig_bg: np.ndarray,
    grade: bool,
    needs_l2: bool,
    bg_size: tuple[int, int] = (720, 1280),
    fg_size: tuple[int, int] = (540, 960),
    bg_quality: int = 88,
    fg_quality: int = 90,
) -> tuple[str, str | None]:
    """Resize first, grade at target resolution via LUT, and encode fast JPEG/WebP URLs."""
    bw, bh = bg_size
    bgr_send = bgr if (bgr.shape[1], bgr.shape[0]) == (bw, bh) else cv2.resize(bgr, (bw, bh), interpolation=cv2.INTER_AREA)
    if grade:
        bgr_send = grade_olive_charcoal(bgr_send, vig_bg)
    bg_url = bgr_to_data_url(bgr_send, quality=bg_quality)

    subj_url = None
    if needs_l2:
        fw, fh = fg_size
        bgr_fg = bgr_send if (bw, bh) == (fw, fh) else cv2.resize(bgr_send, (fw, fh), interpolation=cv2.INTER_AREA)
        alp_fg = (
            alpha_bgr[:, :, 0]
            if (alpha_bgr.shape[1], alpha_bgr.shape[0]) == (fw, fh)
            else cv2.resize(alpha_bgr[:, :, 0], (fw, fh), interpolation=cv2.INTER_LINEAR)
        )
        subj_url = encode_rgba_data_url(np.dstack([bgr_fg, alp_fg]), quality=fg_quality)
    return bg_url, subj_url


def seek_captures_exact(
    cap_bg: cv2.VideoCapture,
    cap_alpha: cv2.VideoCapture,
    src_frames: int,
    target_frame: int,
) -> None:
    """Advance VideoCaptures accurately using grab() to avoid H.264 keyframe seek drift."""
    offset = target_frame % max(1, src_frames)
    for _ in range(offset):
        ok1 = cap_bg.grab()
        ok2 = cap_alpha.grab()
        if not ok1 or not ok2:
            cap_bg.set(cv2.CAP_PROP_POS_FRAMES, 0)
            cap_alpha.set(cv2.CAP_PROP_POS_FRAMES, 0)
            cap_bg.grab()
            cap_alpha.grab()


def _render_chunk_worker(job: dict) -> dict:
    """Picklable worker rendering a contiguous frame slice [start_frame, end_frame) to chunk MP4."""
    t0 = time.perf_counter()
    worker_id = int(job["workerId"])
    start_frame = int(job["startFrame"])
    end_frame = int(job["endFrame"])
    total_frames = int(job["totalFrames"])
    fps = float(job["fps"])
    src_frames = int(job["srcFrames"])
    stage_url = job["stageUrl"]
    src_video = job["srcVideo"]
    alpha_video = job["alphaVideo"]
    contours = json.loads(Path(job["contoursPath"]).read_text(encoding="utf-8"))
    timeline = job["timeline"]
    handoff_cta_props = job["handoffCtaProps"]
    design_system = job["designSystem"]
    safe_mode = job["safeMode"]
    grade = bool(job["grade"])
    chunk_mp4 = job["chunkMp4"]
    font_pair = job.get("fontPair")

    lang = timeline.get("lang", "vi")
    hook_cfg = timeline.get("hookHeader", {})
    vig_720 = build_vignette_mask(720, 1280)

    cap_bg = cv2.VideoCapture(src_video)
    cap_alpha = cv2.VideoCapture(alpha_video)
    if not cap_bg.isOpened() or not cap_alpha.isOpened():
        raise RuntimeError(f"Worker {worker_id}: failed to open video/matte")

    seek_captures_exact(cap_bg, cap_alpha, src_frames, start_frame)

    ff_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "image2pipe", "-vcodec", "mjpeg", "-r", f"{fps:.3f}",
        "-i", "-",
        "-vf", "format=yuv420p",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
        "-video_track_timescale", "90000",
        chunk_mp4,
    ]
    ff_proc = subprocess.Popen(ff_cmd, stdin=subprocess.PIPE)

    with sync_playwright() as pw:
        browser = launch_browser(pw)
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.goto(stage_url, wait_until="networkidle")
        page.evaluate("() => document.fonts.ready")

        for f_idx in range(start_frame, end_frame):
            ok1, bgr = cap_bg.read()
            ok2, alpha_bgr = cap_alpha.read()
            if not ok1 or not ok2:
                cap_bg.set(cv2.CAP_PROP_POS_FRAMES, 0)
                cap_alpha.set(cv2.CAP_PROP_POS_FRAMES, 0)
                ok1, bgr = cap_bg.read()
                ok2, alpha_bgr = cap_alpha.read()

            fstate = resolve_frame_state(f_idx, fps, timeline, handoff_cta_props)
            eff_id = fstate["effectId"]
            needs_l2 = eff_id not in NEEDS_L2_EXCLUDED
            bg_url, subj_url = prepare_frame_media(bgr, alpha_bgr, vig_720, grade, needs_l2)

            c_idx = f_idx % max(1, len(contours))
            payload = {
                "bgUrl": bg_url,
                "alphaUrl": None,
                "subjectRgbaUrl": subj_url,
                "contour": contours[c_idx] if contours else [],
                "effectId": eff_id,
                "progress": fstate["progress"],
                "frameIndex": f_idx,
                "lang": lang,
                "safeMode": safe_mode,
                "designSystem": design_system,
                "fontPair": font_pair or timeline.get("fontPair") or design_system.get("fontPair"),
                "props": fstate["props"],
                "counter": fstate["counter"],
                "effectLabel": fstate["effectLabel"],
                "showEffectLabel": fstate["showEffectLabel"],
                "showHookHeader": fstate["showHookHeader"],
                "bottomScrim": bool(timeline.get("bottomScrim", False)),
                "hookLine1": hook_cfg.get("line1"),
                "hookLine2": hook_cfg.get("line2"),
                "caption": fstate["caption"],
            }
            page.evaluate("(p) => window.renderStage(p)", payload)
            shot = page.screenshot(type="jpeg", quality=92)
            assert ff_proc.stdin is not None
            ff_proc.stdin.write(shot)

            done_in_chunk = f_idx - start_frame + 1
            if done_in_chunk % 60 == 0 or f_idx + 1 == end_frame:
                print(f"[worker {worker_id}] {f_idx + 1}/{total_frames} ({done_in_chunk}/{end_frame - start_frame} in chunk)")

        browser.close()

    assert ff_proc.stdin is not None
    ff_proc.stdin.close()
    if ff_proc.wait() != 0:
        raise RuntimeError(f"Worker {worker_id}: FFmpeg H.264 pipe encoding failed")

    cap_bg.release()
    cap_alpha.release()
    elapsed = time.perf_counter() - t0
    return {
        "workerId": worker_id,
        "chunkMp4": chunk_mp4,
        "frames": end_frame - start_frame,
        "elapsedSec": round(elapsed, 3),
    }


def build_project_preview_html(
    out_html: Path,
    timeline: dict,
    timeline_path: Path,
    src_video: Path,
    matte_dir: Path,
    contours: list,
    design_system: dict,
    handoff_cta_props: dict,
    safe_mode: str,
    grade: bool,
    fps: float,
    total_frames: int,
    preview_fps: float = 2.0,
    font_pair: str | None = None,
    serve_mode: bool = False,
    audio_src: str | None = None,
) -> Path:
    """Build standalone interactive Project Timeline Preview Studio HTML in seconds."""
    tpl_path = SKILL_ROOT / "resources" / "project_preview_studio.html"
    stage_html = (SKILL_ROOT / "resources" / "stage.html").read_text(encoding="utf-8")
    css_start = stage_html.index("<style>") + len("<style>")
    css_end = stage_html.index("</style>")
    stage_css = stage_html[css_start:css_end]
    mc_pack_path = SKILL_ROOT / "scripts" / "masterclass_fx_pack.js"
    mc_pack_js = mc_pack_path.read_text(encoding="utf-8") if mc_pack_path.exists() else ""
    engine_js = mc_pack_js + "\n" + (SKILL_ROOT / "scripts" / "effects_engine.js").read_text(encoding="utf-8")

    # Select uniform timestamps at preview_fps (capped) + midpoints of every effect block
    step = max(1, int(round(fps / max(0.5, preview_fps))))
    sample_set = set(range(0, total_frames, step))
    max_uniform = 110
    if len(sample_set) > max_uniform:
        stride = max(1, total_frames // max_uniform)
        sample_set = set(range(0, total_frames, stride))
    for slot in timeline.get("effects", []):
        mid_t = (float(slot["start"]) + float(slot["end"])) * 0.5
        mid_f = max(0, min(total_frames - 1, int(round(mid_t * fps))))
        sample_set.add(mid_f)
    sample_indices = sorted(sample_set)

    cap_bg = cv2.VideoCapture(str(src_video))
    cap_alpha = cv2.VideoCapture(str(matte_dir / "matte_alpha.mp4"))
    src_frames = max(1, int(cap_bg.get(cv2.CAP_PROP_FRAME_COUNT)))
    vig_360 = build_vignette_mask(360, 640)

    keyframes: list[dict] = []
    cur_pos = -1
    for f_idx in sample_indices:
        src_idx = f_idx % src_frames
        if src_idx < cur_pos or cur_pos < 0:
            cap_bg.set(cv2.CAP_PROP_POS_FRAMES, 0)
            cap_alpha.set(cv2.CAP_PROP_POS_FRAMES, 0)
            cur_pos = 0
        while cur_pos < src_idx:
            cap_bg.grab()
            cap_alpha.grab()
            cur_pos += 1
        ok1, bgr = cap_bg.read()
        ok2, alpha_bgr = cap_alpha.read()
        cur_pos += 1
        if not ok1 or not ok2:
            continue
        bg_url, subj_url = prepare_frame_media(
            bgr,
            alpha_bgr,
            vig_360,
            grade=grade,
            needs_l2=True,
            bg_size=(360, 640),
            fg_size=(270, 480),
            bg_quality=80,
            fg_quality=82,
        )
        keyframes.append({
            "frame": f_idx,
            "bgUrl": bg_url,
            "subjectRgbaUrl": subj_url,
        })

    cap_bg.release()
    cap_alpha.release()

    # Subsample contours cleanly so HTML stays lightweight
    c_stride = max(1, len(contours) // 60)
    lite_contours = contours[::c_stride] if contours else []

    fonts_href = "/assets/fonts/fonts.css" if serve_mode else (SKILL_ROOT / "assets" / "fonts" / "fonts.css").as_uri()
    fonts_tag = f'<link rel="stylesheet" href="{fonts_href}" />'

    payload = {
        "projectName": timeline_path.stem,
        "fps": fps,
        "totalFrames": total_frames,
        "safeMode": safe_mode,
        "fontPair": font_pair or timeline.get("fontPair") or design_system.get("fontPair"),
        "designSystem": design_system,
        "handoffCta": handoff_cta_props,
        "timeline": timeline,
        "contours": lite_contours,
        "keyframes": keyframes,
        "audioSrc": audio_src,
    }

    html_doc = tpl_path.read_text(encoding="utf-8")
    html_doc = html_doc.replace("<!--__FONTS_CSS_TAG__-->", fonts_tag)
    html_doc = html_doc.replace("/*__STAGE_CSS__*/", stage_css)
    html_doc = html_doc.replace("/*__ENGINE_JS__*/", engine_js)
    html_doc = html_doc.replace("/*__PREVIEW_DATA__*/null", json.dumps(payload, ensure_ascii=False))

    out_html.parent.mkdir(parents=True, exist_ok=True)
    out_html.write_text(html_doc, encoding="utf-8")
    return out_html


def serve_preview_studio(preview_html: Path, src_video: Path, total_dur: float, port: int = 0) -> None:
    """Serve live preview studio + local fonts + extracted source audio over HTTP."""
    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir)
        audio_file = tmp_path / "preview_audio.m4a"
        has_audio = False
        probe = subprocess.run(
            ["ffprobe", "-v", "error", "-select_streams", "a", "-show_entries", "stream=index", "-of", "csv=p=0", str(src_video)],
            capture_output=True, text=True, check=False,
        )
        if probe.stdout.strip():
            res = subprocess.run(
                [
                    "ffmpeg", "-y", "-v", "error",
                    "-i", str(src_video),
                    "-t", f"{total_dur:.3f}",
                    "-vn", "-c:a", "aac", "-b:a", "128k",
                    str(audio_file),
                ],
                capture_output=True, text=True, check=False,
            )
            has_audio = res.returncode == 0 and audio_file.exists()

        html_bytes = preview_html.read_bytes()
        if has_audio:
            html_txt = html_bytes.decode("utf-8").replace('"audioSrc": null', '"audioSrc": "/preview_audio.m4a"')
            html_bytes = html_txt.encode("utf-8")

        class PreviewHandler(SimpleHTTPRequestHandler):
            def __init__(self, *args, **kwargs):
                super().__init__(*args, directory=str(SKILL_ROOT), **kwargs)

            def log_message(self, fmt: str, *args) -> None:
                return

            def do_GET(self):
                clean_path = self.path.split("?", 1)[0]
                if clean_path in ("/", "/preview"):
                    self.send_response(200)
                    self.send_header("Content-Type", "text/html; charset=utf-8")
                    self.send_header("Content-Length", str(len(html_bytes)))
                    self.end_headers()
                    self.wfile.write(html_bytes)
                    return
                if clean_path == "/preview_audio.m4a" and has_audio:
                    data = audio_file.read_bytes()
                    self.send_response(200)
                    self.send_header("Content-Type", "audio/mp4")
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                    return
                super().do_GET()

        server = ThreadingHTTPServer(("127.0.0.1", port), PreviewHandler)
        bound_port = server.server_address[1]
        url = f"http://127.0.0.1:{bound_port}/preview"
        print(f"[preview_serve] Live Preview Studio running at: {url} (Ctrl+C to stop)")
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n[preview_serve] Stopped.")
        finally:
            server.shutdown()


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
    workers: int = 0,
    font_pair: str | None = None,
    preview_only: bool = False,
    preview_serve: bool = False,
    preview_port: int = 0,
    preview_fps: float = 2.0,
) -> dict:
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
            font_pair=font_pair,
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
    active_font_pair = font_pair or timeline.get("fontPair") or design_system.get("fontPair")
    if active_font_pair:
        design_system["fontPair"] = active_font_pair

    src_video = resolve_path(timeline["sourceVideo"], tl_dir)
    matte_dir = resolve_path(timeline.get("matteDir", str(tl_dir / "matte")), tl_dir)

    if not (matte_dir / "matte_alpha.mp4").exists() or not (matte_dir / "contours.json").exists():
        print(f"[render_reel] Matte missing at {matte_dir}, running extract_matte.py...")
        subprocess.run(
            ["python", str(SKILL_ROOT / "scripts" / "extract_matte.py"), "--input", str(src_video), "--out-dir", str(matte_dir)],
            check=True,
        )

    contours_path = matte_dir / "contours.json"
    contours = json.loads(contours_path.read_text(encoding="utf-8"))
    alpha_video = matte_dir / "matte_alpha.mp4"

    cap_bg = cv2.VideoCapture(str(src_video))
    cap_alpha = cv2.VideoCapture(str(alpha_video))
    if not cap_bg.isOpened() or not cap_alpha.isOpened():
        raise RuntimeError("Failed to open source video or matte_alpha.mp4")

    fps = float(timeline.get("fps") or cap_bg.get(cv2.CAP_PROP_FPS) or 30.0)
    src_frames = int(cap_bg.get(cv2.CAP_PROP_FRAME_COUNT))
    cap_bg.release()
    cap_alpha.release()

    effects = timeline.get("effects", [])
    captions = timeline.get("captions", [])
    tl_end = max([float(e["end"]) for e in effects] + [float(c["end"]) for c in captions] + [src_frames / fps])
    if max_duration is not None:
        tl_end = min(tl_end, max_duration)
    total_frames = max(1, int(round(tl_end * fps)))

    handoff_cta_props: dict = {}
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

    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    preview_html = out_mp4.parent / f"preview_studio_{out_mp4.stem}.html"
    t_prev0 = time.perf_counter()
    build_project_preview_html(
        out_html=preview_html,
        timeline=timeline,
        timeline_path=timeline_path,
        src_video=src_video,
        matte_dir=matte_dir,
        contours=contours,
        design_system=design_system,
        handoff_cta_props=handoff_cta_props,
        safe_mode=safe_mode,
        grade=grade,
        fps=fps,
        total_frames=total_frames,
        preview_fps=preview_fps,
        font_pair=active_font_pair,
        serve_mode=preview_serve,
    )
    print(f"[render_reel] Project Preview Studio ready in {time.perf_counter() - t_prev0:.2f}s -> {preview_html}")

    if preview_serve:
        serve_preview_studio(preview_html, src_video, tl_end, port=preview_port)
        return {"previewHtml": str(preview_html)}

    if preview_only:
        return {"previewHtml": str(preview_html)}

    if workers <= 0:
        effective_workers = min(4, max(1, (os.cpu_count() or 4) // 3)) if total_frames >= 90 else 1
    else:
        effective_workers = min(max(1, workers), total_frames)

    t_render0 = time.perf_counter()
    server, port = start_skill_server()
    stage_url = f"http://127.0.0.1:{port}/resources/stage.html"

    with tempfile.TemporaryDirectory() as tmp_dir:
        tmp_path = Path(tmp_dir)
        raw_mp4 = tmp_path / "video_only.mp4"

        if effective_workers == 1:
            job = {
                "workerId": 0,
                "startFrame": 0,
                "endFrame": total_frames,
                "totalFrames": total_frames,
                "fps": fps,
                "srcFrames": src_frames,
                "stageUrl": stage_url,
                "srcVideo": str(src_video),
                "alphaVideo": str(alpha_video),
                "contoursPath": str(contours_path),
                "timeline": timeline,
                "handoffCtaProps": handoff_cta_props,
                "designSystem": design_system,
                "safeMode": safe_mode,
                "grade": grade,
                "chunkMp4": str(raw_mp4),
                "fontPair": active_font_pair,
            }
            _render_chunk_worker(job)
        else:
            print(f"[render_reel] Launching {effective_workers} parallel Playwright workers for {total_frames} frames...")
            chunk_size = (total_frames + effective_workers - 1) // effective_workers
            jobs = []
            for wi in range(effective_workers):
                s_f = wi * chunk_size
                e_f = min(total_frames, s_f + chunk_size)
                if s_f >= e_f:
                    continue
                jobs.append({
                    "workerId": wi,
                    "startFrame": s_f,
                    "endFrame": e_f,
                    "totalFrames": total_frames,
                    "fps": fps,
                    "srcFrames": src_frames,
                    "stageUrl": stage_url,
                    "srcVideo": str(src_video),
                    "alphaVideo": str(alpha_video),
                    "contoursPath": str(contours_path),
                    "timeline": timeline,
                    "handoffCtaProps": handoff_cta_props,
                    "designSystem": design_system,
                    "safeMode": safe_mode,
                    "grade": grade,
                    "chunkMp4": str(tmp_path / f"chunk_{wi:02d}.mp4"),
                    "fontPair": active_font_pair,
                })

            results: list[dict] = []
            with concurrent.futures.ProcessPoolExecutor(max_workers=len(jobs)) as ex:
                futs = [ex.submit(_render_chunk_worker, j) for j in jobs]
                for fut in concurrent.futures.as_completed(futs):
                    results.append(fut.result())

            results.sort(key=lambda r: r["workerId"])
            concat_txt = tmp_path / "concat.txt"
            concat_lines = [f"file '{Path(r['chunkMp4']).as_posix()}'" for r in results]
            concat_txt.write_text("\n".join(concat_lines) + "\n", encoding="utf-8")

            res_cat = subprocess.run(
                ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(concat_txt), "-c", "copy", str(raw_mp4)],
                capture_output=True, text=True, check=False,
            )
            if res_cat.returncode != 0:
                raise RuntimeError(f"FFmpeg chunk concat failed:\n{res_cat.stderr}")

        used_sfx = mix_audio_with_sfx(raw_mp4, src_video, timeline, tl_end, out_mp4)

    server.shutdown()
    render_sec = time.perf_counter() - t_render0
    effective_fps = total_frames / max(0.01, render_sec)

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

    render_stats = {
        "workers": effective_workers,
        "totalFrames": total_frames,
        "renderSec": round(render_sec, 2),
        "effectiveFps": round(effective_fps, 2),
        "fontPair": active_font_pair,
    }
    qa_path = run_qa_report(out_mp4, sheet_path, matte_dir, handoff_ctx, used_sfx, render_stats=render_stats)
    m_path = manifest_out or (out_mp4.parent / "DANH_SACH_TEP_DA_DUNG.md")
    write_used_files_manifest(m_path, out_mp4, timeline_path, src_video, matte_dir, used_sfx, handoff_ctx)
    print(
        f"[render_reel] Completed in {render_sec:.2f}s ({effective_fps:.2f} fps, workers={effective_workers}): {out_mp4}\n"
        f"  preview_studio={preview_html}\n  contact_sheet={sheet_path}\n  qa_report={qa_path}\n  manifest={m_path}"
    )
    return {
        "outMp4": str(out_mp4),
        "previewHtml": str(preview_html),
        "qaReport": str(qa_path),
        "renderStats": render_stats,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Render 1080x1920 Talking-Head Reels timeline to MP4.")
    parser.add_argument("--timeline", required=True, help="Path to timeline.json")
    parser.add_argument("--out", required=True, help="Output MP4 path (preview HTML derives stem from this)")
    parser.add_argument("--no-grade", action="store_true", help="Disable Moody Olive-Charcoal grade")
    parser.add_argument("--safe-mode", choices=["organic", "ads"], default="organic")
    parser.add_argument("--max-duration", type=float, default=None)
    parser.add_argument("--handoff", help="Optional Excel handoff .xlsx path from chien-luoc-noi-dung-bds")
    parser.add_argument("--workspace", help="Optional Workspace root containing _Brand kit/ and project folders")
    parser.add_argument("--video-id", help="Optional Mã video (e.g., BDS-01) in Excel handoff")
    parser.add_argument("--theme-mode", choices=["studio_hybrid", "brand_strict"], default="studio_hybrid")
    parser.add_argument("--font-pair", choices=sorted(load_handoff.FONT_PAIRS.keys()), default=None, help="Override 2-font Vietnamese pairing")
    parser.add_argument("--workers", type=int, default=0, help="Parallel Playwright workers (0=auto, 1..8)")
    parser.add_argument("--preview-only", action="store_true", help="Generate offline Project Preview Studio HTML in seconds without MP4 render")
    parser.add_argument("--preview-serve", action="store_true", help="Start live HTTP Project Preview Studio with audio sync")
    parser.add_argument("--preview-port", type=int, default=0, help="Port for --preview-serve (0=auto)")
    parser.add_argument("--preview-fps", type=float, default=2.0, help="Keyframes/sec sampled for Project Preview Studio")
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
        workers=args.workers,
        font_pair=args.font_pair,
        preview_only=args.preview_only,
        preview_serve=args.preview_serve,
        preview_port=args.preview_port,
        preview_fps=args.preview_fps,
    )


if __name__ == "__main__":
    main()
