# Talking-Head Video Editor (`v1.3`)

> **[Xem Live Interactive Preview Studio](https://hungtv204.github.io/talking-head-video-editor/examples/preview_studio.html)** *(GitHub Pages — hỗ trợ deep-link `?fx=<effectId>&fontPair=<key>` cho 45 hiệu ứng, 5 lớp L0–L4, 8 `fontPair` & 3 mẫu CTA)*

Hệ thống dựng video dọc Talking-Head (`1080×1920 @ 30fps`) **tách nền 5 lớp bằng AI cục bộ (0đ chi phí API)**, tối ưu tốc độ render **đa luồng (`--workers`) + SIMD LUT grading + WebP matte**, tích hợp trọn bộ **45 hiệu ứng Reels (19 Core + 26 Masterclass Pack)**, **13 font Việt hóa offline + 8 bộ `fontPair`**, **3 mẫu CTA nền tảng thật (`TikTok` / `Facebook` / `Instagram`)**, **nạp Design System trực tiếp từ Excel Handoff (`chien-luoc-noi-dung-bds`) & `_Brand kit`**, cùng gói mở rộng **Bất động sản & Remotion**.

![Master Catalog Preview](examples/previews/master_catalog_sheet.jpg)

![Masterclass 26 FX Pack](examples/previews/master_catalog_sheet_mc26.jpg)

---

## 1. Kiến Trúc 2 Tầng Ưu Tiên

| Tầng | Vai trò | Thành phần chính |
|---|---|---|
| **Ưu tiên #1 (Gốc & Mặc định)** | Dựng Talking-Head Reels 5 lớp nhanh, nhẹ, không cần cài Remotion | `scripts/extract_matte.py` (RVM ONNX + OpenCV contours), `scripts/effects_engine.js`, `scripts/masterclass_fx_pack.js`, `resources/stage.html`, `scripts/load_handoff.py`, `scripts/render_reel.py`, `examples/preview_studio.html` |
| **Ưu tiên #2 (Mở rộng BĐS & Remotion)** | Đạo diễn tour dự án, bản đồ vệ tinh 3D, ranh giới GeoJSON, composition Remotion | `references/*.md` (14 tài liệu BĐS), `templates/effects/*.tsx`, `fetch_map_tiles.py`, `fetch_geojson_boundary.py`, `trim_hesitations.py`, `derive_plate.py`, `extract_person_alpha.py` |

---

## 2. Bộ 3 Mẫu Social CTA Thật (`TikTok` / `Facebook` / `Instagram`)

Tự động chọn giao diện theo cột `Kênh` trong Excel Handoff, sử dụng **ảnh đại diện thật**, **tên kênh & signature nguyên văn**, và tuân thủ nguyên tắc **Zero-Fabrication** (không tự bịa số follower/bài viết ảo; không đặt SĐT/Zalo/URL/QR trên thẻ cuối):

| TikTok (`#FE2C55`) | Facebook (`#1877F2`) | Instagram (`#0095F6`) |
|---|---|---|
| ![TikTok CTA](examples/previews/19_cta_tiktok.jpg) | ![Facebook CTA](examples/previews/19_cta_facebook.jpg) | ![Instagram CTA](examples/previews/19_cta_instagram.jpg) |

---

## 3. Interactive Preview Studio v3 & Project Timeline Scrubber

- **Catalog Preview Studio**:
  - **Xem Live trên web (GitHub Pages)**: [https://hungtv204.github.io/talking-head-video-editor/examples/preview_studio.html](https://hungtv204.github.io/talking-head-video-editor/examples/preview_studio.html)
  - **Mở cục bộ trên máy**: [examples/preview_studio.html](examples/preview_studio.html) (mở bằng Chrome/Edge để xem live `30fps` đủ **45 hiệu ứng** gồm tab `Core (19)` & `Master (26)`, bật/tắt **5 lớp `L0–L4`**, đổi **Design System Preset**, **`8 fontPair`**, **`studio_hybrid` ↔ `brand_strict`**, và **3 mẫu CTA (`TikTok | Facebook | Instagram`)**).
- **Project Timeline Preview Studio (`--preview-only` / `--preview-serve`)**: Sinh `preview_studio_<stem>.html` trong ~1–2 giây để bấm Play/Pause, kéo timeline dự án thật qua từng effect block, đổi nhanh **8 `fontPair`** & màu thương hiệu và tải `timeline_tuned.json` trước khi render MP4.

---

## 4. Cài Đặt & Sử Dụng Nhanh

### Yêu cầu môi trường
- Python 3.10+, `ffmpeg` / `ffprobe` trong PATH
- Thư viện Python: `opencv-python`, `numpy`, `onnxruntime`, `mediapipe`, `playwright`, `openpyxl`

```bash
# 1. Đọc & kiểm tra Excel Handoff + _Brand kit Workspace (hỗ trợ --font-pair)
python scripts/load_handoff.py --excel "<file.xlsx>" --video-id BDS-01 --font-pair b2b-executive

# 2. Tách nền chủ thể mượt theo thời gian (RVM ONNX, tự tải model về assets/models/)
python scripts/extract_matte.py --input "<source.mp4>" --out-dir "<build_dir>/matte" --backend rvm --max-width 432 --downsample 0.35

# 3. Xem trước Timeline dự án thật trong 1-2 giây trước khi render MP4
python scripts/render_reel.py --timeline "<build_dir>/timeline.json" --handoff "<file.xlsx>" --video-id BDS-01 --out "<final_v1.mp4>" --preview-only

# 4. Render song song đa luồng 1080x1920 @ 30fps + QA Report + Danh sách tệp đã dùng
python scripts/render_reel.py \
  --timeline "<build_dir>/timeline.json" \
  --handoff "<file.xlsx>" \
  --video-id BDS-01 \
  --theme-mode studio_hybrid \
  --workers 4 \
  --out "<final_v1.mp4>"
```

Chi tiết quy ước thiết kế & thông số: [references/reels-17-design-system.md](references/reels-17-design-system.md), [references/reels-17-catalog.md](references/reels-17-catalog.md), [references/masterclass-26-catalog.md](references/masterclass-26-catalog.md), [references/workspace-and-handoff-contract.md](references/workspace-and-handoff-contract.md).

Timeline mẫu sẵn chạy: [examples/timeline_demo_17_effects.json](examples/timeline_demo_17_effects.json) (`17+2` Core) và [examples/timeline_demo_mc26_effects.json](examples/timeline_demo_mc26_effects.json) (`26` Masterclass FX Pack).
