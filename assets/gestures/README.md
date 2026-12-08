# Gesture Overlay Clips

Thư mục này chứa các clip cử chỉ tay đã quay sẵn (`.webm` với alpha transparency) dùng bởi component `GestureWipeTransition` trong `CinematicTransitions.tsx`.

Khi có clip cử chỉ, hiệu ứng chuyển cảnh sẽ dùng video tay thật phủ lên — tạo cảm giác tương tác di động tự nhiên. Khi **không có clip**, component tự động chuyển sang hiệu ứng gradient swipe thay thế — **không cần video cử chỉ để chạy được chức năng cơ bản**.

---

## Các clip cần quay

| Tên tệp | Mô tả | Thời lượng |
|---|---|---|
| `swipe-up.webm` | Tay vuốt từ dưới lên trên | 0.6–0.8s |
| `swipe-left.webm` | Tay vuốt từ phải sang trái | 0.6–0.8s |
| `swipe-right.webm` | Tay vuốt từ trái sang phải | 0.6–0.8s |
| `tap-center.webm` | Tay chạm vào giữa màn hình | 0.5–0.7s |

Tất cả clip: **1080×1920 (dọc)**, **30fps**, codec **VP9 với alpha channel** (`yuva420p`).

---

## Hướng dẫn quay

1. **Phông nền:** Dùng phông xanh lá (green screen / chroma key) đồng màu, không có nếp nhăn.
2. **Khung hình:** Điện thoại hoặc camera đặt dọc (portrait), 1080×1920, 30fps hoặc 60fps.
3. **Thời lượng:** Mỗi cử chỉ 0.5–1.0 giây. Quay nhiều take để chọn take tốt nhất.
4. **Chỉ hiện tay và cẳng tay** — không để lộ người, quần áo hay vật thể khác.
5. **Ánh sáng:** Chiếu đều lên phông xanh, tránh đổ bóng tay lên phông. Dùng 2 đèn softbox hai bên nếu có.
6. **Màu da vs phông:** Không đeo găng tay xanh lá, không sơn móng tay xanh lá.

---

## Xử lý hậu kỳ bằng FFmpeg

### Chroma key phông xanh lá (green screen)

```bash
ffmpeg -i raw_gesture.mp4 \
  -vf "chromakey=0x00ff00:0.3:0.1,format=yuva420p" \
  -c:v libvpx-vp9 \
  -pix_fmt yuva420p \
  -b:v 2M \
  -an \
  swipe-up.webm
```

Các tham số `chromakey`:
- `0x00ff00` — màu xanh lá cần xoá (điều chỉnh nếu phông không đúng #00FF00)
- `0.3` — ngưỡng tương đồng (similarity) — tăng nếu còn sót xanh, giảm nếu ăn vào tay
- `0.1` — độ mềm viền (blend) — tăng để viền mượt hơn

### Phông màu khác (không phải xanh lá)

Dùng `colorkey` thay cho `chromakey`:

```bash
ffmpeg -i raw_gesture.mp4 \
  -vf "colorkey=0x0000ff:0.3:0.1,format=yuva420p" \
  -c:v libvpx-vp9 \
  -pix_fmt yuva420p \
  -b:v 2M \
  -an \
  swipe-up.webm
```

Thay `0x0000ff` bằng mã hex của màu phông thực tế.

### Cắt đúng thời lượng

```bash
ffmpeg -i raw_gesture.mp4 \
  -ss 00:00:00.200 -t 00:00:00.800 \
  -vf "chromakey=0x00ff00:0.3:0.1,format=yuva420p" \
  -c:v libvpx-vp9 \
  -pix_fmt yuva420p \
  -b:v 2M \
  -an \
  swipe-up.webm
```

---

## Quy ước đặt tên và cách Remotion tham chiếu

Clip đặt trong thư mục `public/gestures/` của dự án Remotion. Component tham chiếu qua `staticFile()`:

```tsx
import { staticFile } from "remotion";

const gestureSource = staticFile("gestures/swipe-up.webm");
```

Tên tệp phải khớp chính xác với các hằng số trong `GestureWipeTransition`:

| Hằng số trong code | Tên tệp |
|---|---|
| `"swipe-up"` | `swipe-up.webm` |
| `"swipe-left"` | `swipe-left.webm` |
| `"swipe-right"` | `swipe-right.webm` |
| `"tap-center"` | `tap-center.webm` |

Chữ thường, dùng dấu gạch ngang, không dấu cách, không ký tự đặc biệt.

---

## Cơ chế fallback

Khi `GestureWipeTransition` không tìm thấy tệp `.webm` tương ứng, component tự động dùng hiệu ứng **gradient swipe** (CSS/canvas) thay thế. Điều này có nghĩa:

- **Không cần clip cử chỉ để dự án chạy được** — chức năng cơ bản luôn hoạt động.
- Clip cử chỉ là **nâng cấp chất lượng** (premium), không phải yêu cầu bắt buộc.
- Khi thêm clip mới, chỉ cần đặt vào `public/gestures/` và component tự nhận — không cần sửa code.
