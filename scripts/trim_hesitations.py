#!/usr/bin/env python3
"""
Tighten talking-head pacing by trimming dead vocal pauses and/or explicit
hesitation/stumble spans [start_sec, end_sec], with strict word-protection
so real speech syllables are never clipped.

Produces:
  1. Trimmed WAV audio (clean 10ms crossfades at cuts)
  2. Remapped captions JSON aligned 1-to-1 with trimmed timeline
  3. Segments JSON listing frame-accurate [srcStartFrame, srcEndFrame, outStartFrame, durationInFrames]
"""
import argparse
import json
import wave
import numpy as np
import subprocess


def detect_safe_pauses(audio_path: str, caps, min_pause_ms: int = 440, keep_pad_ms: int = 180, extra_cuts=()):
    cmd = [
        "ffmpeg", "-v", "error", "-i", audio_path,
        "-af", "highpass=f=300,lowpass=f=3800",
        "-ac", "1", "-ar", "16000", "-f", "f32le", "-"
    ]
    raw = subprocess.check_output(cmd)
    pcm = np.frombuffer(raw, dtype=np.float32)
    sr = 16000
    hop = int(sr * 0.02)
    rms_db = np.array([
        20 * np.log10(np.sqrt(np.mean(pcm[i * hop:(i + 1) * hop] ** 2)) + 1e-7)
        for i in range(len(pcm) // hop)
    ])
    noise_floor = np.percentile(rms_db, 18)
    thresh = noise_floor + 7.0
    is_sil = rms_db < thresh

    # Protect every real token whose duration < 800ms unless explicitly targeted in extra_cuts
    def overlaps_protected(t0: float, t1: float) -> bool:
        for es, ee in extra_cuts:
            if not (t1 <= es or t0 >= ee):
                return False
        for c in caps:
            dur_ms = c["endMs"] - c["startMs"]
            cs = (c["startMs"] - 70) / 1000.0
            ce = (c["endMs"] + 70) / 1000.0
            if dur_ms < 850:
                if not (t1 <= cs or t0 >= ce):
                    return True
        return False

    cuts = []
    # 1. Guaranteed inter-word silence gaps from captions JSON
    for i in range(len(caps)):
        prev_end = 0 if i == 0 else caps[i - 1]["endMs"]
        gap = caps[i]["startMs"] - prev_end
        if gap >= min_pause_ms:
            t0 = (prev_end + keep_pad_ms / 2.0) / 1000.0
            t1 = (caps[i]["startMs"] - keep_pad_ms / 2.0) / 1000.0
            if t1 - t0 >= 0.14:
                cuts.append((round(t0, 3), round(t1, 3)))

    # 2. Acoustic vocal silences >= min_pause_ms that do NOT clip any <850ms token
    start = None
    min_frames = max(1, min_pause_ms // 20)
    pad_sec = keep_pad_ms / 1000.0
    for i, s in enumerate(is_sil):
        if s and start is None:
            start = i
        elif not s and start is not None:
            if i - start >= min_frames:
                t0 = start * 0.02 + pad_sec / 2.0
                t1 = i * 0.02 - pad_sec / 2.0
                if t1 - t0 >= 0.18 and not overlaps_protected(t0, t1):
                    cuts.append((round(t0, 3), round(t1, 3)))
            start = None

    return cuts


def merge_intervals(intervals):
    if not intervals:
        return []
    ordered = sorted(intervals)
    merged = [list(ordered[0])]
    for s, e in ordered[1:]:
        if s <= merged[-1][1] + 0.06:
            merged[-1][1] = max(merged[-1][1], e)
        else:
            merged.append([s, e])
    return [(a, b) for a, b in merged]


def build_keep_segments(total_frames: int, cuts_sec, fps: int = 30):
    cut_frames = [(max(0, round(s * fps)), min(total_frames, round(e * fps))) for s, e in cuts_sec]
    cut_frames = [(s, e) for s, e in cut_frames if e - s >= 4]
    keep = []
    cur = 0
    out_cur = 0
    for cs, ce in cut_frames:
        if cs > cur:
            dur = cs - cur
            keep.append({
                "srcStartFrame": cur,
                "srcEndFrame": cs,
                "outStartFrame": out_cur,
                "durationInFrames": dur,
            })
            out_cur += dur
        cur = ce
    if cur < total_frames:
        dur = total_frames - cur
        keep.append({
            "srcStartFrame": cur,
            "srcEndFrame": total_frames,
            "outStartFrame": out_cur,
            "durationInFrames": dur,
        })
    return keep


def apply_cuts_to_wav(in_wav: str, out_wav: str, keep_segments, fps: int = 30, fade_ms: float = 10.0):
    with wave.open(in_wav, "rb") as wf:
        sr = wf.getframerate()
        ch = wf.getnchannels()
        sw = wf.getsampwidth()
        assert sw == 2
        raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float32)
        if ch > 1:
            raw = raw.reshape(-1, ch)
        else:
            raw = raw[:, None]

    fade_n = max(1, int(sr * fade_ms / 1000.0))
    chunks = []
    for seg in keep_segments:
        s0 = int(round(seg["srcStartFrame"] / fps * sr))
        s1 = int(round(seg["srcEndFrame"] / fps * sr))
        chunk = raw[s0:min(len(raw), s1)].copy()
        if len(chunk) > 2 * fade_n:
            ramp = np.linspace(0.0, 1.0, fade_n, dtype=np.float32)[:, None]
            chunk[:fade_n] *= ramp
            chunk[-fade_n:] *= ramp[::-1]
        chunks.append(chunk)

    joined = np.vstack(chunks)
    pcm = np.clip(joined, -32767, 32767).astype(np.int16)
    with wave.open(out_wav, "wb") as wf:
        wf.setnchannels(ch)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def remap_captions(caps, keep_segments, fps: int = 30):
    out = []
    for c in caps:
        cs_f = c["startMs"] / 1000.0 * fps
        ce_f = max(cs_f + 1.0, c["endMs"] / 1000.0 * fps)
        best_seg = None
        best_ov = 0.0
        for seg in keep_segments:
            ov = min(ce_f, seg["srcEndFrame"]) - max(cs_f, seg["srcStartFrame"])
            if ov > best_ov:
                best_ov = ov
                best_seg = seg
        # Drop only tokens completely outside kept segments (e.g., cut verbal stumbles)
        if best_seg is not None and best_ov >= 0.8:
            clamped_s = max(cs_f, best_seg["srcStartFrame"])
            clamped_e = min(ce_f, best_seg["srcEndFrame"])
            offset_f = best_seg["outStartFrame"] - best_seg["srcStartFrame"]
            ns = round((clamped_s + offset_f) / fps * 1000.0)
            ne = max(ns + 40, round((clamped_e + offset_f) / fps * 1000.0))
            nc = dict(c)
            nc["startMs"] = int(ns)
            nc["endMs"] = int(ne)
            out.append(nc)
    return out


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--audio", required=True)
    parser.add_argument("--captions", required=True)
    parser.add_argument("--out-audio", required=True)
    parser.add_argument("--out-captions", required=True)
    parser.add_argument("--out-segments", required=True)
    parser.add_argument("--total-frames", type=int, required=True)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--min-pause-ms", type=int, default=440)
    parser.add_argument("--keep-pad-ms", type=int, default=180)
    parser.add_argument("--extra-cuts", default="[]", help="JSON list of [startSec, endSec] verbal stumbles")
    args = parser.parse_args()

    caps = json.load(open(args.captions, encoding="utf-8"))
    extra = [tuple(x) for x in json.loads(args.extra_cuts)]
    auto_cuts = detect_safe_pauses(args.audio, caps, args.min_pause_ms, args.keep_pad_ms, extra)
    cuts = merge_intervals(auto_cuts + extra)
    keep = build_keep_segments(args.total_frames, cuts, args.fps)

    apply_cuts_to_wav(args.audio, args.out_audio, keep, args.fps)
    new_caps = remap_captions(caps, keep, args.fps)

    with open(args.out_captions, "w", encoding="utf-8") as f:
        json.dump(new_caps, f, ensure_ascii=False, indent=2)
    with open(args.out_segments, "w", encoding="utf-8") as f:
        json.dump({"cuts": cuts, "segments": keep}, f, indent=2)

    out_frames = sum(s["durationInFrames"] for s in keep)
    print(f"Trimmed {(args.total_frames - out_frames)/args.fps:.2f}s across {len(cuts)} cuts -> {out_frames} frames ({out_frames/args.fps:.2f}s); kept {len(new_caps)}/{len(caps)} tokens")


if __name__ == "__main__":
    main()
