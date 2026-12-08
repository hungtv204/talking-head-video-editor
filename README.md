# Talking-Head Video Editor (`v1.0`)

Hệ thống dựng video dọc Talking-Head (`1080×1920 @ 30fps`) **tách nền 5 lớp bằng AI cục bộ (0đ chi phí API)**, tích hợp trọn bộ **17+2 hiệu ứng Reels**, **3 mẫu CTA nền tảng thật (`TikTok` / `Facebook` / `Instagram`)**, **nạp Design System trực tiếp từ Excel Handoff (`chien-luoc-noi-dung-bds`) & `_Brand kit`**, cùng gói mở rộng **Bất động sản & Remotion** (bản đồ vệ tinh 3D, GeoJSON).

![Master Catalog Preview](examples/previews/master_catalog_sheet.jpg)

---

## 1. Kiến Trúc 2 Tầng Ưu Tiên

| Tầng | Vai trò | Thành phần chính |
|---|---|---|
| **Ưu tiên #1 (Gốc & Mặc định)** | Dựng Talking-Head Reels 5 lớp nhanh, nhẹ, không cần cài Remotion | `scripts/extract_matte.py` (RVM ONNX + OpenCV contours), `scripts/effects_engine.js`, `resources/stage.html`, `scripts/load_handoff.py`, `scripts/render_reel.py`, `examples/preview_studio.html` |
| **Ưu tiên #2 (Mở rộng BĐS & Remotion)** | Đạo diễn tour dự án, bản đồ vệ tinh 3D, ranh giới GeoJSON, composition Remotion | `references/*.md` (14 tài liệu BĐS), `templates/effects/*.tsx`, `fetch_map_tiles.py`, `fetch_geojson_boundary.py`, `trim_hesitations.py`, `derive_plate.py`, `extract_person_alpha.py` |

---

## 2. Bộ 3 Mẫu Social CTA Thật (`TikTok` / `Facebook` / `Instagram`)

Tự động chọn giao diện theo cột `Kênh` trong Excel Handoff, sử dụng **ảnh đại diện thật**, **tên kênh & signature nguyên văn**, và tuân thủ nguyên tắc **Zero-Fabrication** (không tự bịa số follower/bài viết ảo; không đặt SĐT/Zalo/URL/QR trên thẻ cuối):

| TikTok (`#FE2C55`) | Facebook (`#1877F2`) | Instagram (`#0095F6`) |
|---|---|---|
| ![TikTok CTA](examples/previews/19_cta_tiktok.jpg) | ![Facebook CTA](examples/previews/19_cta_facebook.jpg) | ![Instagram CTA](examples/previews/19_cta_instagram.jpg) |

---

## 3. Interactive Preview Studio v2

Mở trực tiếp file **[examples/preview_studio.html](examples/preview_studio.html)** bằng Chrome/Edge (không cần chạy server):
- Xem live `30fps` đủ **19 hiệu ứng (`01_orbit` → `19_social_cta`)**.
- **5 nút bật/tắt lớp `L0–L4`** để kiểm tra độ tách nền sau đầu/vai.
- Chuyển đổi trực tiếp **Design System Preset** (`Studio Default`, `Excel BĐS #233B50/#DEB975`, `Mar2B #181A4A/#4858A7`), chế độ **`studio_hybrid` ↔ `brand_strict`**, và **3 mẫu CTA (`TikTok | Facebook | Instagram`)**.

---

## 4. Cài Đặt & Sử Dụng Nhanh

### Yêu cầu môi trường
- Python 3.10+, `ffmpeg` / `ffprobe` trong PATH
- Thư viện Python: `opencv-python`, `numpy`, `onnxruntime`, `mediapipe`, `playwright`, `openpyxl`

```bash
# 1. Đọc & kiểm tra Excel Handoff + _Brand kit Workspace
python scripts/load_handoff.py --excel "<file.xlsx>" --video-id BDS-01

# 2. Tách nền chủ thể mượt theo thời gian (RVM ONNX, tự tải model về assets/models/)
python scripts/extract_matte.py --input "<source.mp4>" --out-dir "<build_dir>/matte" --backend rvm --max-width 432 --downsample 0.35

# 3. Render video 1080x1920 @ 30fps + QA Report + Danh sách tệp đã dùng
python scripts/render_reel.py \
  --timeline "<build_dir>/timeline.json" \
  --handoff "<file.xlsx>" \
  --video-id BDS-01 \
  --theme-mode studio_hybrid \
  --out "<final_v1.mp4>"
```

Chi tiết quy ước thiết kế & thông số: [references/reels-17-design-system.md](references/reels-17-design-system.md), [references/reels-17-catalog.md](references/reels-17-catalog.md), [references/workspace-and-handoff-contract.md](references/workspace-and-handoff-contract.md).
