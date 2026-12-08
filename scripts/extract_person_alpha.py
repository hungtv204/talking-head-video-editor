#!/usr/bin/env python3
"""
Extract a CFR transparent VP9 foreground matte video (yuva420p, alpha_mode=1)
for behind-subject overlays and Head-Popout cards in Remotion.

Usage:
  python extract_person_alpha.py --input v4_source.mp4 --output v4_fg_alpha.webm --start 4.40 --duration 134.20 --fps 30
"""
import argparse
import os
import subprocess
import sys
import time
import cv2
import numpy as np
import mediapipe as mp
from mediapipe.tasks import python
from mediapipe.tasks.python import vision


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--start", type=float, default=0.0)
    parser.add_argument("--duration", type=float, required=True)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument(
        "--model",
        default=os.path.join(os.path.dirname(__file__), "..", "assets", "models", "selfie_segmenter.tflite"),
    )
    args = parser.parse_args()

    cap = cv2.VideoCapture(args.input)
    w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    cap.release()
    if w <= 0 or h <= 0:
        raise RuntimeError(f"Cannot read video dimensions from {args.input}")

    total_frames = round(args.duration * args.fps)
    frame_bytes = w * h * 3

    base_options = python.BaseOptions(model_asset_path=os.path.abspath(args.model))
    options = vision.ImageSegmenterOptions(base_options=base_options, output_confidence_masks=True)
    segmenter = vision.ImageSegmenter.create_from_options(options)

    dec_cmd = [
        "ffmpeg", "-v", "error", "-ss", f"{args.start:.3f}", "-i", args.input,
        "-vf", f"fps={args.fps}", "-t", f"{args.duration:.3f}",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-"
    ]
    enc_cmd = [
        "ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgra",
        "-s", f"{w}x{h}", "-r", str(args.fps), "-i", "-",
        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-auto-alt-ref", "0",
        "-deadline", "realtime", "-cpu-used", "6", "-crf", "22", args.output
    ]

    dec = subprocess.Popen(dec_cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    enc = subprocess.Popen(enc_cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)

    t0 = time.time()
    prev_mask = None
    kernel = np.ones((3, 3), np.uint8)
    count = 0
    last_bgra = None

    while count < total_frames:
        raw = dec.stdout.read(frame_bytes)
        if len(raw) < frame_bytes:
            break
        bgr = np.frombuffer(raw, dtype=np.uint8).reshape((h, w, 3))
        rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
        mp_img = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        conf = segmenter.segment(mp_img).confidence_masks[0].numpy_view().squeeze()
        m = np.clip((conf - 0.52) / 0.36, 0.0, 1.0)
        m = cv2.erode(m, kernel, iterations=1)
        m = cv2.GaussianBlur(m, (5, 5), 0)
        if prev_mask is not None:
            m = 0.72 * m + 0.28 * prev_mask
        prev_mask = m
        alpha = (np.clip(m, 0.0, 1.0) * 255).astype(np.uint8)
        last_bgra = np.dstack([bgr, alpha]).tobytes()
        enc.stdin.write(last_bgra)
        count += 1

    while count < total_frames and last_bgra is not None:
        enc.stdin.write(last_bgra)
        count += 1

    dec.stdout.close()
    dec.wait()
    enc.stdin.close()
    enc.wait()
    print(f"Done: {count} frames -> {args.output} ({round(time.time() - t0, 2)}s)", file=sys.stderr)
    sys.exit(enc.returncode)


if __name__ == "__main__":
    main()
