# Kho SFX chuẩn hóa cho Video BĐS (Remotion)

Toàn bộ âm thanh trong thư mục này dùng đường dẫn tĩnh cục bộ (`staticFile('sfx/<ten-file>.wav')`), tránh phụ thuộc mạng khi render song song nhiều thread.

| File | Nguồn & Giấy phép | Dùng cho điểm nhấn | Mức volume khuyến nghị |
|---|---|---|---|
| `ding.wav` | `@remotion/sfx` (`https://remotion.media/ding.wav`) | Mở Hook đầu clip, hé lộ bản đồ hoặc CTA cuối | `0.24 – 0.28` |
| `switch.wav` | `@remotion/sfx` (`https://remotion.media/switch.wav`) | Đổi thẻ luận điểm, bật bước checklist mới | `0.20 – 0.24` |
| `whoosh.wav` | `@remotion/sfx` (`https://remotion.media/whoosh.wav`) | Chuyển sang B-roll thực tế hoặc đổi chặng hình | `0.18 – 0.22` |
| `whip.wav` | `@remotion/sfx` (`https://remotion.media/whip.wav`) | Chuyển cảnh nhanh / cú punch-in lớn | `0.18 – 0.22` |
| `page-turn.wav` | `@remotion/sfx` (`https://remotion.media/page-turn.wav`) | Thẻ trích báo, tài liệu pháp lý, phong cách Tạp chí Sáng | `0.22 – 0.28` |
| `mouse-click.wav` | `@remotion/sfx` (`https://remotion.media/mouse-click.wav`) | Con trỏ bấm nút Follow / Poll CTA cuối clip | `0.22 – 0.28` |
| `shutter-modern.wav` | `@remotion/sfx` (`https://remotion.media/shutter-modern.wav`) | Hiện ảnh thực tế / khung cắt hình đầu vào | `0.18 – 0.22` |
| `tick.wav` | Tự tổng hợp DSP sạch (`48kHz`, thuần âm cao không đục thoại) | Đánh dấu từng dòng checklist (`✓`) | `0.20 – 0.25` |
| `soft-impact.wav` | Tự tổng hợp DSP sạch (`230–480Hz`, peak `< -3dB`, không tạp `<220Hz`) | Nhấn chữ khổng lồ sau người hoặc số liệu đinh | `0.22 – 0.26` |
