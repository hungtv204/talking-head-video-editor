"""Temporal subject rotoscoping engine for Talking-Head Reels Studio.

Primary backend: RobustVideoMatting (rvm_mobilenetv3_fp32.onnx) via ONNXRuntime
for temporally smooth hair/shoulder mattes without edge flicker.
Fallback backend: MediaPipe Tasks ImageSegmenter (selfie_segmenter.tflite).

Outputs:
  - matte_alpha.mp4 : 3-channel grayscale alpha matte video synced frame-for-frame
  - contours.json   : Simplified normalized subject contour polygons per frame
  - metadata.json   : Resolution, FPS, frameCount, backend, avgCoverage
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
import subprocess
import urllib.request

import cv2
import numpy as np

SKILL_ROOT = Path(__file__).resolve().parent.parent
MODELS_DIR = SKILL_ROOT / "assets" / "models"
RVM_URL = "https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx"
MP_URL = "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite"


def ensure_model(filename: str, url: str) -> Path:
    MODELS_DIR.mkdir(parents=True, exist_ok=True)
    target = MODELS_DIR / filename
    if target.exists() and target.stat().st_size > 100_000:
        return target
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as resp, open(target, "wb") as fh:
        fh.write(resp.read())
    return target


class RVMMatteExtractor:
    """Temporally coherent foreground matting via RobustVideoMatting ONNX."""

    def __init__(self, downsample_ratio: float = 0.45, max_width: int = 540):
        import onnxruntime as ort

        model_path = ensure_model("rvm_mobilenetv3_fp32.onnx", RVM_URL)
        opts = ort.SessionOptions()
        opts.intra_op_num_threads = 0
        self.session = ort.InferenceSession(
            str(model_path), sess_options=opts, providers=["CPUExecutionProvider"]
        )
        self.downsample = np.array([downsample_ratio], dtype=np.float32)
        self.max_width = max_width
        self.rec = [np.zeros((1, 1, 1, 1), dtype=np.float32) for _ in range(4)]

    def infer(self, bgr_frame: np.ndarray) -> np.ndarray:
        h, w = bgr_frame.shape[:2]
        # Run RVM at max_width for crisp speed/quality balance on CPU, then upscale alpha cleanly
        scale_w = min(w, self.max_width)
        scale_h = int(round(h * (scale_w / w)))
        # Ensure dimensions divisible by 16 for clean pooling
        scale_w = max(64, (scale_w // 16) * 16)
        scale_h = max(64, (scale_h // 16) * 16)

        resized = cv2.resize(bgr_frame, (scale_w, scale_h), interpolation=cv2.INTER_AREA)
        rgb = cv2.cvtColor(resized, cv2.COLOR_BGR2RGB).astype(np.float32) / 255.0
        src = np.transpose(rgb, (2, 0, 1))[None, ...]  # [1, 3, H, W]

        _, pha, r1o, r2o, r3o, r4o = self.session.run(
            ["fgr", "pha", "r1o", "r2o", "r3o", "r4o"],
            {
                "src": src,
                "r1i": self.rec[0],
                "r2i": self.rec[1],
                "r3i": self.rec[2],
                "r4i": self.rec[3],
                "downsample_ratio": self.downsample,
            },
        )
        self.rec = [r1o, r2o, r3o, r4o]
        alpha_small = np.clip(pha[0, 0], 0.0, 1.0)
        alpha_full = cv2.resize(alpha_small, (w, h), interpolation=cv2.INTER_LINEAR)
        return postprocess_alpha(alpha_full)


class MediaPipeMatteExtractor:
    """Fallback segmenter using MediaPipe Tasks ImageSegmenter (v1.2+)."""

    def __init__(self):
        import mediapipe as mp
        from mediapipe.tasks import python as mp_python
        from mediapipe.tasks.python import vision

        model_path = ensure_model("selfie_segmenter.tflite", MP_URL)
        base_opts = mp_python.BaseOptions(model_asset_path=str(model_path))
        options = vision.ImageSegmenterOptions(
            base_options=base_opts, output_confidence_masks=True
        )
        self.mp = mp
        self.segmenter = vision.ImageSegmenter.create_from_options(options)
        self.prev_alpha: np.ndarray | None = None

    def infer(self, bgr_frame: np.ndarray) -> np.ndarray:
        rgb = cv2.cvtColor(bgr_frame, cv2.COLOR_BGR2RGB)
        mp_img = self.mp.Image(image_format=self.mp.ImageFormat.SRGB, data=rgb)
        result = self.segmenter.segment(mp_img)
        conf = result.confidence_masks[0].numpy_view().astype(np.float32)
        if self.prev_alpha is not None:
            conf = 0.7 * conf + 0.3 * self.prev_alpha
        self.prev_alpha = conf
        return postprocess_alpha(conf)


def postprocess_alpha(alpha: np.ndarray) -> np.ndarray:
    """Lightly denoise and tighten matte edge without hard aliasing."""
    blurred = cv2.GaussianBlur(alpha, (3, 3), 0)
    # Soft S-curve around 0.5 to eliminate faint background haze
    tight = np.clip((blurred - 0.12) / 0.78, 0.0, 1.0)
    return (tight * 255.0).astype(np.uint8)


def extract_contour_points(alpha_u8: np.ndarray, max_points: int = 85) -> list[list[float]]:
    """Return simplified normalized [x, y] polygon points of the largest subject silhouette."""
    h, w = alpha_u8.shape[:2]
    _, binary = cv2.threshold(alpha_u8, 128, 255, cv2.THRESH_BINARY)
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5))
    cleaned = cv2.morphologyEx(binary, cv2.MORPH_CLOSE, kernel)
    contours, _ = cv2.findContours(cleaned, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    if not contours:
        return []
    largest = max(contours, key=cv2.contourArea)
    if cv2.contourArea(largest) < (w * h * 0.02):
        return []
    peri = cv2.arcLength(largest, True)
    eps = 0.0035 * peri
    approx = cv2.approxPolyDP(largest, eps, True)
    while len(approx) > max_points and eps < 0.03 * peri:
        eps *= 1.25
        approx = cv2.approxPolyDP(largest, eps, True)
    pts = approx.reshape(-1, 2)
    return [[round(float(x) / w, 4), round(float(y) / h, 4)] for x, y in pts]


def create_extractor(backend: str, downsample: float, max_width: int = 540):
    if backend == "mediapipe":
        return MediaPipeMatteExtractor(), "mediapipe"
    try:
        return RVMMatteExtractor(downsample_ratio=downsample, max_width=max_width), "rvm"
    except Exception as exc:
        print(f"[extract_matte] RVM failed ({exc}), falling back to MediaPipe...")
        return MediaPipeMatteExtractor(), "mediapipe"


def run_single_frame(image_path: Path, out_dir: Path, backend: str, downsample: float, max_width: int = 540) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    bgr = cv2.imread(str(image_path))
    if bgr is None:
        raise FileNotFoundError(f"Could not read image: {image_path}")
    extractor, used_backend = create_extractor(backend, downsample, max_width)
    # Warm up recurrent states 3 passes for sharpest stationary edge
    alpha_u8 = extractor.infer(bgr)
    if used_backend == "rvm":
        for _ in range(3):
            alpha_u8 = extractor.infer(bgr)

    rgba = cv2.cvtColor(bgr, cv2.COLOR_BGR2BGRA)
    rgba[:, :, 3] = alpha_u8
    cutout_path = out_dir / "subject_rgba.png"
    cv2.imwrite(str(cutout_path), rgba)

    contour = extract_contour_points(alpha_u8)
    contour_path = out_dir / "poster_contour.json"
    contour_path.write_text(json.dumps({"contour": contour, "backend": used_backend}), encoding="utf-8")
    cov = float((alpha_u8 > 128).mean())
    print(f"[single-frame] backend={used_backend}, coverage={cov:.1%}, saved={cutout_path}")


def run_video(
    video_path: Path, out_dir: Path, backend: str, downsample: float, max_frames: int | None, max_width: int = 540
) -> None:
    out_dir.mkdir(parents=True, exist_ok=True)
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise FileNotFoundError(f"Could not open video: {video_path}")

    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    if max_frames:
        total = min(total, max_frames)

    extractor, used_backend = create_extractor(backend, downsample, max_width)
    matte_mp4 = out_dir / "matte_alpha.mp4"

    ffmpeg_cmd = [
        "ffmpeg", "-y", "-v", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{w}x{h}", "-pix_fmt", "gray", "-r", f"{fps:.3f}",
        "-i", "-",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "14", "-preset", "fast",
        str(matte_mp4),
    ]
    proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE)

    contours: list[list[list[float]]] = []
    cov_sum = 0.0
    idx = 0
    while True:
        if max_frames and idx >= max_frames:
            break
        ok, frame = cap.read()
        if not ok:
            break
        alpha_u8 = extractor.infer(frame)
        if idx == 0 and used_backend == "rvm":
            # Warm-up frame 0 twice more so first frame is clean
            extractor.rec = [np.zeros((1, 1, 1, 1), dtype=np.float32) for _ in range(4)]
            for _ in range(3):
                alpha_u8 = extractor.infer(frame)

        assert proc.stdin is not None
        proc.stdin.write(alpha_u8.tobytes())
        contours.append(extract_contour_points(alpha_u8))
        cov_sum += float((alpha_u8 > 128).mean())
        idx += 1
        if idx % 60 == 0 or idx == total:
            print(f"[extract_matte] {idx}/{total} frames ({used_backend})")

    cap.release()
    assert proc.stdin is not None
    proc.stdin.close()
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f"FFmpeg matte encoding failed with code {rc}")

    avg_cov = cov_sum / max(1, idx)
    (out_dir / "contours.json").write_text(json.dumps(contours, separators=(",", ":")), encoding="utf-8")
    meta = {
        "sourceVideo": str(video_path),
        "width": w,
        "height": h,
        "fps": round(fps, 3),
        "frameCount": idx,
        "backend": used_backend,
        "avgCoverage": round(avg_cov, 4),
    }
    (out_dir / "metadata.json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"[extract_matte] Done: {idx} frames, avgCoverage={avg_cov:.1%}, out={out_dir}")


def main() -> None:
    parser = argparse.ArgumentParser(description="Extract temporal alpha matte and subject contours.")
    parser.add_argument("--input", required=True, help="Path to source video or image")
    parser.add_argument("--out-dir", required=True, help="Directory to store matte_alpha.mp4 & contours.json")
    parser.add_argument("--backend", choices=["rvm", "mediapipe"], default="rvm")
    parser.add_argument("--downsample", type=float, default=0.5, help="RVM downsample_ratio (default 0.5)")
    parser.add_argument("--max-width", type=int, default=540, help="Max width before RVM inference (default 540)")
    parser.add_argument("--max-frames", type=int, default=None)
    parser.add_argument("--single-frame", action="store_true", help="Treat --input as a still PNG/JPG image")
    args = parser.parse_args()

    inp = Path(args.input)
    out = Path(args.out_dir)
    if args.single_frame:
        run_single_frame(inp, out, args.backend, args.downsample, args.max_width)
    else:
        run_video(inp, out, args.backend, args.downsample, args.max_frames, args.max_width)


if __name__ == "__main__":
    main()
