# Workspace & Excel Handoff Contract

Quy chuẩn kết nối khép kín giữa **tổ chức kho nguồn Workspace**, skill lập kế hoạch **`chien-luoc-noi-dung-bds` (v1.5.0)** và engine dựng **`talking-head-video-editor`**.

---

## 1. Cấu Trúc Thư Mục Workspace Chuẩn

```text
<Workspace Root>/
├── _Brand kit/                     ← Thư viện dùng chung (KHÔNG copy vào dự án)
│   ├── Avatar/                     ← avatar_tenkhongdau.png|jpg
│   ├── Signature/                  ← SIGNATURE_tenkhongdau.md (6 dòng)
│   ├── Nhac/                       ← Nhạc nền, nhạc hiệu / âm hiệu kênh
│   ├── Mau-va-chu/                 ← Bảng màu & bộ chữ thương hiệu
│   ├── Logo/                       ← Logo dùng chung
│   └── Mau-dung/                   ← Mẫu dựng dùng chung
└── <TenVietTat>/                   ← Thư mục dự án (không dấu)
    ├── 1 Video Source/YYYY-MM-DD/  ← Video quay thô điện thoại theo ngày
    ├── 2 Cảnh trám/                ← B-roll, cảnh chèn đặt tên theo nội dung
    ├── 3 Video hoàn chỉnh/YYYY-MM/ ← Thành phẩm YYYY-MM-DD_<Ten>_<loai>_vN.mp4
    ├── 4 Tài liệu dự án/           ← Bảng giá, mặt bằng, hợp đồng, tiến độ
    ├── 5 Kịch bản/                 ← Kịch bản có hậu tố cho-duyet / da-duyet / da-quay
    ├── 6 Tư liệu bổ sung/          ← Ảnh CĐT, bản đồ, hiệu ứng (bắt buộc ghi nguồn & ngày)
    └── 7 Bản dựng/<MaVideo>/       ← Project dựng + DANH_SACH_TEP_DA_DUNG.md
```

### Quy Tắc Bất Biến
1. **Không sửa/xóa/ghi đè tệp gốc**; mọi bản xuất trong `3 Video hoàn chỉnh/YYYY-MM/` tự động tăng phiên bản `_v1 → _v2`.
2. **Không chép tài sản `_Brand kit/` vào thư mục dự án** — chỉ tham chiếu đường dẫn.
3. **Không tự bịa dữ liệu thiếu**: Các trường `"chưa có"` / `"chưa xác nhận"` trong `SIGNATURE_*.md` hoặc Excel được giữ `null`; thiếu số liệu kênh thì ẩn hàng thống kê trên thẻ CTA.
4. **Mỗi bản dựng trong `7 Bản dựng/` bắt buộc có `DANH_SACH_TEP_DA_DUNG.md`** (do `render_reel.py` tự động sinh).

---

## 2. Định Dạng `SIGNATURE_tenkhongdau.md` (6 Dòng)

```markdown
- Tên hiển thị: Góc Nhìn Mua Nhà
- Câu định vị: Xem kỹ trước khi chọn nhà.
- Mã màu nhấn: #DEB975
- Kiểu kết thúc đã chọn: TikTok
- Có hay không có âm hiệu: chưa có
- Ảnh đại diện đang dùng: _Brand kit/Avatar/avatar_gocnhinmuanha.png
```

---

## 3. Quy Ước Excel Handoff (`chien-luoc-noi-dung-bds` v1.5.0)

`scripts/load_handoff.py` đọc trực tiếp cả 4 tab:

| Tab Excel | Trường đọc tự động | Vai trò khi dựng |
|---|---|---|
| **`Chiến lược kênh`** | `Tên kênh`, `Kỳ vọng`, `Mục tiêu và chỉ số`, `Người xem` | Định hướng hook, giọng văn và mục tiêu CTA |
| **`Kho tư liệu`** | `Tên dự án theo hợp đồng`, `Tên viết tắt không dấu`, `Path gốc workspace` | Neo thư mục dự án `<TenVietTat>/` và `_Brand kit/` |
| **`Nhận diện video`** *(hoặc `Design system video`)* | `Tên kênh`, `Lời giới thiệu và signature`, `Tệp avatar` + `Path tệp`, `Tệp thẻ cuối`, `Màu chính`, `Màu nhấn`, `Font tiêu đề và phụ đề`, `Cách xưng hô`, `Âm hiệu`, `Trạng thái` | Nạp CSS tokens `--primary`, `--accent`, `--font-display`, kiểm tra `Trạng thái == "Đã duyệt"`, kiểm tra độ tương phản WCAG 2.1 |
| **`Kế hoạch 4 tuần`** *(Cột `B–Q`)* | `Mã video`, `Chủ đề`, `Trạng thái`, `Kênh` (`TikTok`/`Facebook`/`Instagram`), `Thông điệp chính`, `Nguồn bằng chứng`, `Giây`, `CTA` (Cột `O`), `Path tệp tư liệu` (Cột `Q`, hỗ trợ nhiều đường dẫn mỗi dòng) | Chọn video `"Đã duyệt"`, chọn skin CTA đúng nền tảng, lấy CTA & nguồn quay thật |

---

## 4. Lệnh Chạy Nhanh

```bash
# 1. Kiểm tra & xuất ngữ cảnh Design System từ Excel + Workspace
python scripts/load_handoff.py \
  --excel "D:/.../Chien-luoc-va-ke-hoach-noi-dung-BDS-Path-tep.xlsx" \
  --workspace "D:/Workspace" \
  --video-id BDS-01 \
  --theme-mode studio_hybrid

# 2. Render video áp tự động Design System thật + sinh qa_report.json + DANH_SACH_TEP_DA_DUNG.md
python scripts/render_reel.py \
  --timeline "<build_dir>/timeline.json" \
  --handoff "D:/.../Chien-luoc-va-ke-hoach-noi-dung-BDS-Path-tep.xlsx" \
  --video-id BDS-01 \
  --theme-mode studio_hybrid \
  --out "<final_v1.mp4>"
```
