#!/usr/bin/env python3
"""Estimate a still clean plate from one video frame and an aligned VP9 matte."""
import argparse
import subprocess
from pathlib import Path

import cv2
import numpy as np


def decode_frame(path: str, *decoder: str):
    data = subprocess.check_output(
        [
            "ffmpeg",
            "-v",
            "error",
            *decoder,
            "-i",
            path,
            "-frames:v",
            "1",
            "-c:v",
            "png",
            "-f",
            "image2pipe",
            "-",
        ]
    )
    return cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_UNCHANGED)


def generate_plate(shot: str, matte: str, output: str) -> None:
    frame = decode_frame(shot)
    foreground = decode_frame(matte, "-c:v", "libvpx-vp9")
    if foreground is None or foreground.ndim != 3 or foreground.shape[2] != 4:
        raise RuntimeError("Expected decoded VP9 matte with alpha.")
    alpha = foreground[:, :, 3]
    if alpha.shape != frame.shape[:2]:
        alpha = cv2.resize(alpha, (frame.shape[1], frame.shape[0]))
    mask = cv2.dilate(np.uint8(alpha > 24) * 255, np.ones((13, 13), np.uint8))
    small = cv2.resize(frame, (135, 240), interpolation=cv2.INTER_AREA)
    small_mask = cv2.resize(mask, (135, 240), interpolation=cv2.INTER_NEAREST)
    fill = cv2.inpaint(small, small_mask, 4, cv2.INPAINT_TELEA)
    fill = cv2.resize(fill, (frame.shape[1], frame.shape[0]), interpolation=cv2.INTER_CUBIC)
    fill = cv2.GaussianBlur(fill, (19, 19), 0)
    blend = cv2.GaussianBlur(mask, (17, 17), 0).astype(np.float32)[:, :, None] / 255
    plate = np.uint8(np.clip(frame * (1 - blend) + fill * blend, 0, 255))
    ok, encoded = cv2.imencode(".png", plate)
    if not ok:
        raise RuntimeError(f"Could not encode {output}")
    Path(output).parent.mkdir(parents=True, exist_ok=True)
    Path(output).write_bytes(encoded.tobytes())


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Estimate a clean background plate from 1 video frame + VP9 alpha matte."
    )
    parser.add_argument("shot", help="Path to source video frame/clip")
    parser.add_argument("matte", help="Path to aligned VP9 alpha matte (.webm)")
    parser.add_argument("output", help="Output PNG path for estimated clean plate")
    args = parser.parse_args()
    generate_plate(args.shot, args.matte, args.output)


if __name__ == "__main__":
    main()
