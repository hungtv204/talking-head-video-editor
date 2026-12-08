# Masterclass 26-Effect Pack (`20_press_front` → `45_checklist_hud`)

Gói mở rộng 26 hiệu ứng biên tập chuyên sâu cho `talking-head-video-editor` (v1.2), đóng gói trong [scripts/masterclass_fx_pack.js](../scripts/masterclass_fx_pack.js), hỗ trợ đầy đủ tiếng Việt (`vi`) / tiếng Anh (`en`), thích ứng tự động với bộ **Design System (`studio_hybrid` / `brand_strict`)** và **8 cặp font Việt hóa offline**.

| ID chính | Alias hỗ trợ | Tên tiếng Việt | Tên tiếng Anh | Lớp (`L0–L4`) | Peak | SFX mặc định |
|---|---|---|---|---|---|---|
| `20_press_front` | `mc_01_press_front` | Trang Nhất Báo Cổ | Vintage Press Front | `L0, L2, L4` | `0.72` | `page-turn.wav` |
| `21_paper_tear` | `mc_02_paper_tear` | Xé Giấy Chuyển Cảnh | Paper Tear Reveal | `L0, L2, L4` | `0.55` | `page-turn.wav` |
| `22_blade_slice` | `mc_03_blade_slice` | Lưỡi Dao Chém Khung | Blade Slice | `L0, L2, L4` | `0.55` | `whip.wav` |
| `23_editorial_flash` | `mc_04_editorial_flash` | Thẻ Chữ Chuyển Nhịp | Editorial Word Flash | `L0, L2, L4` | `0.55` | `switch.wav` |
| `24_post_wall` | `mc_05_post_wall` | Bức Tường Lưới Dữ Liệu | Heatmap Post Wall | `L0, L1, L2` | `0.78` | `tick.wav, ding.wav` |
| `25_predict_keys` | `mc_06_predict_keys` | Bàn Phím Gợi Ý Từ | Predictive Keyboard | `L0, L2, L3` | `0.72` | `tick.wav, mouse-click.wav` |
| `26_day_dial` | `mc_07_day_dial` | Mặt Đồng Hồ Thời Gian | Day Dial Wipe | `L0, L1, L2` | `0.82` | `tick.wav, whoosh.wav` |
| `27_letter_dive` | `mc_08_letter_dive` | Lao Xuyên Mặt Chữ | Letter Dive Mask | `L0, L2, L4` | `0.58` | `whip.wav` |
| `28_live_cursor` | `mc_09_live_cursor` | Con Trỏ & Khung Chọn | Live Editor Cursor | `L0, L2, L3` | `0.65` | `mouse-click.wav, whoosh.wav` |
| `29_blow_away` | `mc_10_blow_away` | Thổi Bay Hạt Bụi | Particle Blow Away | `L0, L2, L3` | `0.45` | `whoosh.wav` |
| `30_voice_note` | `mc_11_voice_note` | Thẻ Ghi Âm Sóng Nhạc | Voice Note Bubble | `L0, L2, L3` | `0.65` | `switch.wav, ding.wav` |
| `31_layer_explode` | `mc_12_layer_explode` | Bung Tách Lớp 3D | 3D Layer Explode | `L0..L4` | `0.68` | `whoosh.wav` |
| `32_sketch_words` | `mc_13_sketch_words` | Chữ Phác Thảo Bút Mực | Sketch Crosshatch Words | `L0, L1, L2` | `0.78` | `page-turn.wav` |
| `33_orbit_ring` | `mc_14_orbit_ring` | Vòng Chữ Quay 3D (v2) | 3D Orbit Text Ring (v2) | `L0, L1, L2, L3` | `0.56` | `whoosh.wav` |
| `34_incoming_call` | `mc_15_incoming_call` | Thông Báo Cuộc Gọi Đến | Incoming Call Banner | `L0, L2, L3` | `0.55` | `ding.wav, mouse-click.wav` |
| `35_clone_row` | `mc_16_clone_row` | Hàng Nhân Bản Chủ Thể | Subject Clone Row | `L0, L1, L2` | `0.58` | `whoosh.wav` |
| `36_code_body` | `mc_17_code_body` | Dòng Mã Phủ Cơ Thể | Code Mosaic Body | `L0, L1, L2, L3` | `0.62` | `tick.wav, switch.wav` |
| `37_comment_drop` | `mc_18_comment_drop` | Thả Bình Luận Tương Tác | Comment Drop Reply | `L0, L2, L3` | `0.72` | `tick.wav, mouse-click.wav` |
| `38_follow_pill` | `mc_19_follow_pill` | Nút Theo Dõi CTA | Follow Pill CTA | `L0, L2, L3` | `0.65` | `mouse-click.wav, ding.wav` |
| `39_head_stack` | `mc_20_head_stack` | Thẻ Rơi Xếp Chồng | Falling Head Stack | `L0, L1, L2` | `0.56` | `soft-impact.wav` |
| `40_rack_focus` | `mc_21_rack_focus` | Chuyển Nét Điện Ảnh | Cinematic Rack Focus | `L0, L2` | `0.65` | `whoosh.wav` |
| `41_banknote` | `mc_22_banknote` | Tờ Tiền Khắc Nét Cổ | Engraved Banknote | `L0, L2, L4` | `0.68` | `page-turn.wav, ding.wav` |
| `42_impact_frame` | `mc_23_impact_frame` | Khung Chớp Manga | Anime Impact Frame | `L0, L2, L4` | `0.60` | `soft-impact.wav` |
| `43_dolly_zoom` | `mc_24_dolly_zoom` | Thu Phóng Vertigo | Hitchcock Dolly Zoom | `L0, L2` | `0.65` | `whoosh.wav` |
| `44_highlight_captions` | `mc_25_highlight_captions` | Phụ Đề Nhấn Từ Khóa | Editorial Highlight Captions | `L0, L2, L4` | `0.62` | `tick.wav` |
| `45_checklist_hud` | `mc_26_checklist_hud` | Bảng Danh Sách Tiến Độ | Checklist Tracker HUD | `L0, L2, L3` | `0.60` | `switch.wav, tick.wav` |
