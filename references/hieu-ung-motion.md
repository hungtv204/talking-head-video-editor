# Thư viện Hiệu ứng & Motion Graphics (Remotion)

Tài liệu chuẩn hóa các kỹ thuật motion graphics hiện đại dùng cho video BĐS dọc (`1080 × 1920`, 30 fps), chắt lọc từ thực tế dựng bằng Remotion và đối chiếu các mẫu talking-head/editorial có độ hoàn thiện cao.

> **Nguyên tắc bắt buộc:** Cấm dùng CSS `transition` hay `@keyframes` animation trong Remotion. Mọi chuyển động (chữ, đồ họa, zoom máy, hạt sáng, con trỏ) phải tính theo `useCurrentFrame()` kết hợp `spring()` hoặc `interpolate()` để render ổn định tuyệt đối.

---

## 1. Tám kỹ thuật nâng hạng hình ảnh

| Mã | Kỹ thuật | Công thức dựng trong Remotion | Khi nào dùng |
|---|---|---|---|
| **M1** | **Blur-Reveal & Chữ 2–3 tầng (`Sans + Serif Italic Gradient`)** | Dòng dẫn dùng Sans `Regular/Medium` gọn sạch; từ khóa đinh dùng `ExtraBold` hoặc `Serif Italic` cỡ lớn phủ `linear-gradient`. Vào chữ trong `5–12 frame` bằng `filter: blur(8px → 0)` + `translateY(12px → 0)` + `opacity(0 → 1)`. | Câu hook mở đầu, kết luận đắt giá, cụm chữ chuyển ý trên cảnh nói hoặc nền giấy sáng. |
| **M2** | **Glow có chọn lọc (Selective Keyword Glow)** | Chữ trắng đi kèm giữ sạch tuyệt đối (không shadow dày, không glow). Chỉ riêng 1–2 từ khóa nhấn mới gắn 2 lớp `textShadow`: viền sáng chặt sát chữ + quầng tỏa mềm (`#F59E0B`, `#51D6BA`, `#A7EFFF`, `#D4B52C`). | Talking head nền tối hoặc nửa tối cần mắt bắt trúng từ khóa trong 0,5 giây. |
| **M3** | **Subject Pop-out & Behind-Subject Depth** | Dạng 1 (*Cover Story*): xếp lớp `footage gốc → chữ khổng lồ → người đã tách nền`. Dạng 2 (*Head-Popout Card*): đặt clip trong khung bo góc nửa dưới, tách phần đầu người nói trồi vượt mép trên khung. Nếu chưa tách mask toàn clip, giữ khoảng không phía trên đầu để đặt đồ họa thoáng. | Mở đầu tạo chiều sâu 3D, phân đoạn chia đôi màn hình đặt speaker trong card. |
| **M4** | **Nền Sóng Topo / Lưới Tỏa Tâm (thay vùng đen chết)** | Dùng `<svg>` đường cong đồng mức (*topographic lines*) dịch pha chậm hoặc lưới ô mảnh kèm `radial-gradient` tỏa sáng sau khung thẻ/bản đồ. | Mọi đoạn thu nhỏ khung người nói (split 50/50, demo màn hình, CTA cuối). |
| **M5** | **Chart Grow Phát Sáng & Radial Dot Stat** | Tuyến đường hoặc biểu đồ vẽ nét bằng `strokeDasharray / strokeDashoffset`, đặt kèm vòng sáng hạt nhân chạy ở đầu mút (`glow tip`). Số liệu đinh (`23 PHÚT`, `60–70 KM`, `98%`) đặt giữa vòng ma trận chấm tròn (`Radial Dot Matrix`) bật sáng theo góc quét. | Video hạ tầng, bản đồ tuyến metro/cao tốc, dữ liệu tăng trưởng giá hoặc tỷ lệ. |
| **M6** | **UI Widgets Có Tương Tác (Checklist, Cây, Pill CTA)** | Thẻ danh sách tự đánh dấu `✓` theo frame nói (`AnimatedChecklist`); cây nhánh quy trình nối nét theo nhịp; nút Follow/Comment có con trỏ di chuyển chạm nút. **Tách pha chữ trạng thái rõ ràng** (xem mục 3). | Liệt kê 2–3 lý do, bước pháp lý/quy trình, phần CTA mời bình luận hoặc follow. |
| **M7** | **Icon Line-Art Tự Vẽ Nét & Doodle Boil** | Dùng icon SVG nét mảnh bo tròn (`strokeLinecap="round"`, 1,5–2,5px) vẽ vào bằng `strokeDashoffset`. Nếu dùng phong cách trẻ trung (*Paper Cut*), cập nhật path hoặc biến dạng viền nhẹ mỗi 4 frame (~7,5 fps) tạo chất vẽ tay. | Minh họa khái niệm (giải tỏa, di chuyển, hành chính, bản vẽ quy hoạch). |
| **M8** | **Camera Punch-in Mượt (`2–5%`)** | Tăng nhẹ `scale` từ `1.00 → 1.035` qua `spring()` ở mốc đổi ý để giữ nhịp mắt, rồi trả hoặc cắt mượt ở câu tiếp. Chỉ dùng zoom sâu `10%+` ở cú ngắt hoặc hé lộ lớn. | Đoạn talking head dài > 6 giây chưa có B-roll chen vào. |

---

## 2. Nhịp chuyển động, Typography & Âm thanh

1. **Nhịp thời gian chuẩn (30 fps):**
   - Xuất hiện badge/cụm dẫn: `2–4 frame` nhanh.
   - Chữ Blur-Reveal: `6–12 frame` vào + `2–4 frame` settle.
   - Giữ một cụm đồ họa/HUD tối đa **3–7 giây** theo đúng ý đang nói; **không treo một hộp HUD tĩnh suốt 15–30 giây**.
2. **Kiểm font tiếng Việt trước khi render:** Các font mặc định kiểu `Georgia` hay một số font display nước ngoài hay gãy dấu mũ (`ấ, ầ, ệ, ơ, ư, đ`). Ưu tiên `Segoe UI`, `Montserrat`, `Be Vietnam Pro`, `Inter`, và dùng `Times New Roman` hoặc Serif hỗ trợ Unicode Việt đầy đủ cho chữ nghiêng Editorial.
3. **Kỷ luật SFX (1 sự kiện thị giác = 1 tiếng sạch):**
   - Dùng `click/switch` nhẹ cho đổi trạng thái thẻ/checklist; `whoosh` thoáng cho chuyển đoạn/vào B-roll; `ding` sạch cho hé lộ số liệu hoặc CTA cuối.
   - **Không** gán SFX vào từng từ phụ đề và tránh SFX trầm `< 250 Hz` đè giọng nói.

---

## 3. Năm lỗi từ video mẫu cần tránh khi dựng

1. **Cross-fade đè chữ trạng thái (`Đang follow` chồng `Đã follow`):** Khi đổi nhãn trên cùng nút/pill, chữ cũ phải về `opacity: 0` hoàn toàn trước khi chữ mới lên `opacity: 1` (hoặc bọc `overflow: hidden` trượt dọc `translateY`).
2. **Phủ glow lên toàn bộ dòng chữ:** Làm bết nét trên điện thoại; chỉ giữ glow ở từ khóa chính.
3. **Đặt hộp chữ lặp đi lặp lại cùng 1 góc:** Phải đổi cấu trúc theo chức năng câu nói (Checklist → Bản đồ/Biểu đồ → Số liệu Radial Dot → Thẻ so sánh).
4. **Cắt ngang cứng 50/50 kiểu chia đôi thô:** Bọc khung người nói trong card bo góc mềm trên nền sóng topo/lưới có ánh sáng nền để giữ cảm giác thiết kế hiện đại.
5. **Che nút nền tảng hoặc che mặt:** Tuân thủ chuẩn vùng an toàn hậu kỳ trên khung dọc `1080 × 1920` (cách **đỉnh `≥ 270 px`**, mép **phải `≥ 180 px`**, và **đáy `≥ 500 px`** cho bài đăng thường hoặc **`≥ 672 px`** cho video dự kiến chạy quảng cáo); với clip quay trong xe, tận dụng khoảng trống trần xe phía trên đầu trong vùng an toàn (`top: 270–560 px`) để đặt đồ họa thoáng.

### Chuẩn Safe Zone 2 tầng tại Mar2B (khung chuẩn 1080 × 1920)

Áp dụng đồng bộ từ khâu ghi hình đến khâu hậu kỳ Remotion để bảo đảm toàn bộ chữ, tiêu đề, phụ đề và nút kêu gọi hành động (CTA) hiển thị trọn vẹn trên mọi giao diện:

| Tầng chuẩn | Phạm vi áp dụng | Thông số bắt buộc |
|---|---|---|
| **Tầng 1 — Khi quay** | Bố cục khung hình gốc | Giữ khoảng cách đặt máy **`0,8–1,2 m`** (khi quay trong xe) hoặc **`1,5–2,2 m`** (khi quay ngoài trời); phần đỉnh đầu chừa trống **`20–30%`** chiều cao khung hình và đặt chủ thể **lệch nhẹ sang trái** để chừa vùng thoáng phía trên và bên phải. |
| **Tầng 2 — Khi hậu kỳ** | Tiêu đề, phụ đề, thẻ dữ kiện, nút CTA (`1080 × 1920`) | Đặt toàn bộ lớp chữ và nút CTA cách **đỉnh `≥ 270 px`**, cách **mép phải `≥ 180 px`**, và cách **đáy `≥ 500 px`** đối với bài đăng thường (Organic) hoặc **`≥ 672 px`** đối với video dự kiến chạy quảng cáo. |

**Số liệu tham chiếu nền tảng (cơ sở đối chiếu):**
- **TikTok Ads (chính thức):** đỉnh `240 px`, đáy `660 px`, hai bên `120 px` cộng thêm cột nút bên phải `180 px` tính từ `y = 840 px` trở xuống.
- **Meta Reels Ads (`14%` trên / `35%` dưới / `6%` hai bên):** đỉnh `~269 px`, đáy `672 px`, hai bên `~65 px` cộng thêm cột nút dưới bên phải `~130–160 px`; khi hiển thị trên Feed có thể bị cắt tỷ lệ `4:5` thành `1080 × 1350`, làm mất `285 px` ở cả mép trên lẫn mép dưới.
- **Bài đăng thường (Organic):** vùng đáy thực tế thường bị cụm chú thích và nút giao diện che khoảng `320–484 px`.

---

## 4. Kho tài nguyên dùng chung đóng gói trong Skill

Khi dựng dự án mới, sao chép từ trong skill sang `public/` và `src/effects/` của project mới (tuyệt đối không tham chiếu chéo từ folder dự án của khách hàng khác):

- **Font nghệ thuật Việt hóa (`assets/fonts/` + `templates/effects/loadLuxuryFonts.ts`):** `Playfair Display`, `Cormorant Garamond`, `Be Vietnam Pro`, `Oswald`, `Anton`.
- **Bộ component TSX chuẩn (`templates/effects/`):**
  - `ModernMotionPrimitives.tsx`: `BlurReveal`, `TwoTierHeadline`, `BehindSubjectRing`, `TopoGridBackdrop`, `RadialDotStat`, `AnimatedChecklist`, `AnimatedLineIcon`, `InteractivePollPill`.
  - `StyleComponentsExtra.tsx`: `HeadPopoutCard` (đầu trồi vượt khung kem), `GlowLineChart` (biểu đồ đường phát sáng), `DocumentCutoutCard` (thẻ báo chí/đóng dấu/highlighter).
  - `Map3DPrimitives.tsx`: `GlowingBoundaryPolygon` (ranh giới GeoJSON phát sáng), `MapRadarPulse` (sóng radar tâm dự án), `MapLollipopPin` (ghim POI chân trụ dọc), `MapPhotoCardPin` (thẻ ảnh dự án ghim bản đồ), `ProvinceSpotlightMap` (tách sáng ranh giới tỉnh trên nền tối), `TiltShiftScene` (mờ ống kính trên/dưới kiểu mô hình).
  - `CinematicTransitions.tsx`: `OpticalBeamWipe` (vệt sáng lật cảnh), `GlassCardStack3D` (stack thẻ kính 3D xoay), `RadialZoomWhip` (zoom-blur tâm tròn), `CursorClickTransition` (con trỏ chuột bấm chuyển cảnh), `GestureWipeTransition` (tay gạt màn hình alpha `.webm` hoặc fallback gradient).
  - `Reel17Presets.tsx`: `OrbitCards` (thẻ xoay 3D trước/sau matte), `UIWorldBackdrop` (giao diện gõ chữ sau chủ thể), `FrameBreakCard`, `PhoneMockupCard`, `HeadlineWall`, `ZoomThroughCut`, `PullBackReveal`, `PaperCutMatte` (viền trắng bám matte + giấy xé), `DoodleBoilAccent` (rung seed mỗi 3 frame), `VertigoDollyZoom` (dolly zoom ngược chiều), `GlassTypeOverlay` (chữ kính khúc xạ nền).
- **SFX chuẩn hóa (`assets/sfx/`):** `ding.wav`, `switch.wav`, `whoosh.wav`, `whip.wav`, `page-turn.wav`, `mouse-click.wav`, `shutter-modern.wav`, `tick.wav`, `soft-impact.wav`.
- **Kho Gesture Alpha (`assets/gestures/`):** chứa clip tay gạt/chạm nền trong suốt `.webm` (VP9 `yuva420p`) dùng cho `GestureWipeTransition`; xem hướng dẫn quay & tách phông tại `assets/gestures/README.md`.
- **Script tự động hóa (`scripts/`):**
  - `extract_person_alpha.py`: Xuất video foreground tách nền `yuva420p` (`alpha_mode=1`) đúng CFR 30fps dùng model `assets/models/selfie_segmenter.tflite`.
  - `derive_plate.py`: Ước lượng ảnh nền sạch (`clean plate` PNG) từ 1 frame video gốc và matte VP9 alpha phục vụ `VertigoDollyZoom` và `GlassTypeOverlay`.
  - `trim_hesitations.py`: Dò khoảng lặng thoại (`300–3800 Hz`) + cắt cụm nói vấp/lặp, đồng bộ song song file WAV + JSON phụ đề + mảng `segments` cho Remotion.
  - `fetch_map_tiles.py`: Tải & ghép tile bản đồ thật (`Esri World Imagery` vệ tinh, `Esri Dark Gray`, `Esri Street`, `Esri Topo`) theo tọa độ GPS Web Mercator và xuất JSON `metersPerPixel`, `pxPer10Km` cùng tọa độ điểm ga/dự án chuẩn xác cho cả kiểu **Minh họa Vệ tinh** lẫn **Bản đồ Bay 3D (Kiểu 1)**.
  - `fetch_geojson_boundary.py`: Kéo ranh giới hành chính (tỉnh/huyện/phường từ OSM Overpass hoặc GeoJSON cục bộ), chiếu sang hệ pixel khớp `fetch_map_tiles.py` và xuất `svgPathD`, `centroid`, `bbox` cho `GlowingBoundaryPolygon` và `ProvinceSpotlightMap` (hướng dẫn: `scripts/README_geojson.md`).
