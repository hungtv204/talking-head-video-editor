---
name: talking-head-video-editor
description: >-
  Priority #1 Talking-Head 9:16 Video Editor with 17+2 rotoscoped visual
  effects (RVM ONNX 5-Layer Stack, Moody LUT, 3-platform TikTok/Facebook/Instagram
  CTA, Gaussian blur-in Vietnamese captions, and Interactive Preview Studio v2),
  natively wired to `chien-luoc-noi-dung-bds` Excel Handoffs (.xlsx) and
  `_Brand kit` real brand Design Systems (studio_hybrid / brand_strict, WCAG
  contrast guard, Zero-Fabrication). Includes Priority #2 Real-Estate & Remotion
  extensions (3D Satellite Maps, GeoJSON boundaries, TSX presets, BĐS brief flow).
---

# Talking-Head Video Editor (`v1.0`)

Unified production skill for vertical Talking-Head Reels, TikTok, Shorts, and Real-Estate videos (`1080×1920`, `30fps`, H.264/AAC) at **zero paid API cost**.

## Priority Architecture (2-Tier Hierarchy)

1. **Priority #1 — Core Engine (`talking-head-reels-studio` Origin, Default for All Talking-Head Clips)**
   - **17+2 Rotoscoped Effects** (`01_orbit` → `17_glass_type` + `18_kinetic_captions` + `19_social_cta` across `TikTok` / `Facebook` / `Instagram`) composited on the **5-Layer Rotoscope Stack** (`L0` Graded Plate / World → `L1` Behind-Subject FX → `L2` RVM ONNX Temporal Matte & OpenCV Contours → `L3` Foreground Props / 3-Platform CTA → `L4` Global Typography & Safe Zones).
   - **Direct Excel & Workspace Handoff (`scripts/load_handoff.py`)**: Reads `chien-luoc-noi-dung-bds` `.xlsx` workbooks (`Chiến lược kênh`, `Nhận diện video`, `Kho tư liệu`, `Kế hoạch 4 tuần` cols `B–Q`) and `_Brand kit/` (`Signature/SIGNATURE_*.md`, `Avatar/`, `Logo/`, `Nhac/`, `Mau-va-chu/`, `Mau-dung/`).
   - **Playwright Chromium + FFmpeg Renderer (`scripts/render_reel.py`)**: Auto-outputs MP4, `5×4` contact sheet, `DANH_SACH_TEP_DA_DUNG.md`, and machine-readable `<stem>_qa_report.json`.
   - **Interactive Preview Studio v2 ([examples/preview_studio.html](examples/preview_studio.html))**: Standalone HTML preview with live `L0–L4` toggles, `VN/EN` switch, real Brand Design System presets, and `TikTok / Facebook / Instagram` CTA switcher.

2. **Priority #2 — Supplementary Extensions (Real-Estate & Remotion from `video-director-bds`)**
   - Activate only when the video requires **3D Satellite Maps / GeoJSON project boundaries**, multi-scene **property tours**, **Remotion `.tsx` timelines**, or detailed BĐS brief intake:
   - References: [references/kieu-dung.md](references/kieu-dung.md), [references/talking-head.md](references/talking-head.md), [references/hieu-ung-motion.md](references/hieu-ung-motion.md), [references/remotion.md](references/remotion.md), [references/dan-khach.md](references/dan-khach.md), [references/thi-truong.md](references/thi-truong.md).
   - Remotion TSX templates: `templates/effects/*.tsx` (`Map3DPrimitives.tsx`, `ModernMotionPrimitives.tsx`, `StyleComponentsExtra.tsx`, `CinematicTransitions.tsx`, `Reel17Presets.tsx`).
   - BĐS scripts: `fetch_map_tiles.py`, `fetch_geojson_boundary.py`, `trim_hesitations.py`, `derive_plate.py`, `extract_person_alpha.py`.

---

## Mandatory Workspace & Zero-Fabrication Rules

Read [references/workspace-and-handoff-contract.md](references/workspace-and-handoff-contract.md) before modifying client folders:
1. **Real Brand System First**: Always parse Excel `Nhận diện video` and `_Brand kit/Signature/SIGNATURE_*.md` via `scripts/load_handoff.py`. Support `--theme-mode studio_hybrid` (keep dark cinematic contrast + brand accent/fonts/avatar) or `--theme-mode brand_strict` (full brand surfaces + WCAG 2.1 auto-contrast guard).
2. **Zero-Fabrication**: Never invent follower counts, post stats, brand colors, positioning taglines, or file paths. Any field marked `"chưa có"` / `"chưa xác nhận"` remains omitted/hidden; report missing files (`missingFiles`) cleanly.
3. **Reference `_Brand kit/` Only**: Never copy shared `_Brand kit` assets into `<TenVietTat>/` project folders.
4. **Never Overwrite or Mutate Originals**: Keep source clips untouched. Store intermediates in `<TenVietTat>/7 Bản dựng/<MaVideo>/` (always writing `DANH_SACH_TEP_DA_DUNG.md`) and version final renders as `_v1`, `_v2`, ... inside `<TenVietTat>/3 Video hoàn chỉnh/YYYY-MM/`.
5. **Safe End Card**: Keep phone numbers, Zalo IDs, URLs, and QR codes **off** `19_social_cta` (in-channel actions only: follow, comment keyword, save, message).
6. **9:16 Safe Zones**: `--safe-mode organic` (`top >= 270px`, `bottom >= 500px`, `right >= 180px`) or `ads` (`bottom >= 672px`). Captions auto-shift to `top: 280px` whenever `19_social_cta` is active.

---

## 4-Step Production Workflow

### Step 1: Load Excel / Workspace Handoff & Draft Timeline
```bash
python scripts/load_handoff.py --excel "<workbook.xlsx>" --video-id BDS-01 --theme-mode studio_hybrid
```
- Verify `status == "Đã duyệt"`, inspect `missingFiles` and `warnings`.
- Draft `timeline.json` following [examples/timeline_demo_17_effects.json](examples/timeline_demo_17_effects.json) and effect specs in [references/reels-17-catalog.md](references/reels-17-catalog.md) & [references/reels-17-design-system.md](references/reels-17-design-system.md).

### Step 2: Temporal Rotoscoping (`scripts/extract_matte.py`)
```bash
python scripts/extract_matte.py --input "<source.mp4>" --out-dir "<build_dir>/matte" --backend rvm --max-width 432 --downsample 0.35
```
- Produces `matte_alpha.mp4`, `contours.json` (for `13_paper_cut` sticker edge & `14_doodle_boil` 7.5fps contour), and `metadata.json`.

### Step 3: Audition in Interactive Preview Studio
- Open [examples/preview_studio.html](examples/preview_studio.html) directly in Chrome/Edge to audition all 19 modules, toggle `L0–L4`, switch `studio_hybrid` vs `brand_strict`, and preview `TikTok / Facebook / Instagram` CTA cards.

### Step 4: Render & Mandatory QA Gate (`scripts/render_reel.py`)
```bash
python scripts/render_reel.py --timeline "<build_dir>/timeline.json" --handoff "<workbook.xlsx>" --video-id BDS-01 --theme-mode studio_hybrid --out "<final_v1.mp4>" --manifest-out "<build_dir>/DANH_SACH_TEP_DA_DUNG.md"
```
- **Mandatory Validation Gate** before client delivery:
  1. Inspect `<out_stem>_qa_report.json`: confirm `h264`, `1080×1920`, `30/1`, `passAudioPeak: true` (`maxVolumeDb <= -2.0 dB`).
  2. Open `<out_stem>_contact_sheet.jpg` via `read_file` to verify RVM subject occlusion, brand colors, avatar, Vietnamese diacritics, and Safe Zone bounds.
  3. Verify `DANH_SACH_TEP_DA_DUNG.md` lists every source/brand/SFX dependency cleanly.
