# Kiểu dựng video BĐS

Chọn từ cảnh có thể chứng minh bằng tư liệu đã xem. Dùng các nguồn mẫu để học nguyên lý và cách trình bày, rồi dựng theo dự án của khách.

| Kiểu | Đầu vào và cách dựng | Kiểm tra bản thử |
|---|---|---|
| **1. Bản đồ bay vào dự án** | Địa chỉ hoặc tọa độ, nền bản đồ được phép dùng và tuyến thật. Bay từ vùng rộng xuống ghim, sau đó lần lượt hiện 1–3 tuyến quan trọng. Có thể dựng bằng MapLibre. Với bản đồ MP4, thêm tuyến ở đoạn đứng yên hoặc làm lại lớp bản đồ để tuyến bám camera. | Ghim và tuyến đúng địa lý. Chữ đọc được, còn ghi nguồn. [Animaps](https://animaps.ai/blog/real-estate-location-video-map) · [MapLibre](https://maplibre.org/maplibre-gl-js/docs/examples/fly-to-a-location/) |
| **2. Viền đất bám flycam** | Footage và bản vẽ đã đối chiếu. Đặt các góc ranh trên frame tham chiếu. Dùng planar tracking nếu mặt đất gần phẳng. Với orbit có chênh cao hoặc chuyển động phối cảnh rõ, cân nhắc camera tracking 3D. | So các mốc cố định xuyên suốt shot và kiểm tra viền ở chỗ bị vật thể che. [Adobe Motion Tracking](https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/track-motion/tracking-stabilizing-motion-cs5.html) |
| **3. POV tăng giảm tốc** | Ưu tiên take đi theo đúng mặt bằng. Tăng tốc khi đi qua hành lang, về tốc độ thường trước khi tới phòng, ban công hoặc view chính. Nếu làm minimap, lưu các mốc sau khi đổi tốc độ. | Người xem đọc được không gian và hướng đi. Kiểm tra mép cửa khi nội suy frame. [Property Walkthrough Reels](https://customer.realestate.com.au/wp-content/uploads/2026/05/R-BF26010-Property-Walkthrough-Flyer-4.pdf) |
| **4. Cắt khớp qua cửa hoặc cột** | Chọn hai take cùng hướng lia và chiều cao máy. Cắt khi vật che khung hoặc dùng mask theo mép vật che để mở shot sau. | Phát lại khi tắt nhạc để kiểm tra cảm giác liền mạch quanh điểm cắt. [Joel Van Beek](https://www.youtube.com/watch?v=LnbDaoKNBcs) |
| **5. Chữ lớn sau người dẫn** | Footage có đoạn người đi qua vị trí chữ. Xếp footage gốc, chữ, rồi lớp người đã tách nền. Dành thời gian đọc trọn tên hoặc thông số. | Kiểm tra viền tóc, tay áo, ngón tay và độ tương phản ở nhiều frame. [Studio Sunday, 12:04](https://www.youtube.com/watch?v=sh5sGvypPcw&t=724s) · [Adobe Roto Brush](https://helpx.adobe.com/after-effects/desktop/roto-brush-and-refine-matte/roto-brush/roto-brush-refine-matte.html) |
| **6. Tour có sơ đồ góc màn hình** | Mặt bằng đúng tầng và lộ trình. Vẽ lại sơ đồ đơn giản, tô sáng phòng theo timecode. Chỉ dùng chấm di chuyển khi có cơ sở xác định đường đi. | Đọc được trên điện thoại, đúng chiều, tên phòng khớp thời điểm qua cửa. [RoomReel](https://roomreel.app/) |
| **7. Ngày sang chạng vạng** | Hai take cùng vị trí, tiêu cự, bố cục, hoặc ảnh thật kèm bản đêm minh họa. Căn khung theo điểm cố định rồi đổi ánh sáng bằng mask hoặc lớp chồng. | Mái, cửa, cảnh quan khớp. Gắn nhãn “Ánh sáng minh họa” cho phần tạo dựng. [Vlad Sateev](https://www.youtube.com/watch?v=EqkVQjI-PsY) |
| **8. Phòng trống sang có nội thất** | Ảnh hiện trạng và phiên bản staging cùng góc. Căn theo cửa, chân tường, sàn. Dùng đường quét hoặc hòa hình. | Đường kiến trúc nối liền, đồ đúng tỷ lệ. Gắn nhãn “Nội thất minh họa” trong phần có đồ. [ReelTours](https://reeltours.io/) |
| **9. Mặt bằng 2D dựng lên 3D** | Mặt bằng có tỷ lệ, kích thước, cửa và tầng. Dựng khối bằng Three.js hoặc Blender. Thử một đoạn đi từ mặt bằng đến tường nâng lên và camera đi vào phòng. | So tỷ lệ và lối đi. Đánh dấu số đo giả định và gắn nhãn khi 3D là minh họa. [Casa Larga](https://github.com/Sam1983Aing/casa-larga) |
| **10. So sánh tiến độ bằng flycam** | Tối thiểu hai mốc có cùng khu vực. Căn theo giao lộ, mái nhà hoặc mốc cố định. Dùng thanh quét khi hai khung khớp, hai khung cạnh nhau khi góc lệch. | Ngày được ghi đúng loại, khu vực đối chiếu rõ, thay đổi nhìn thấy trong hình. [Rich Charpentier](https://www.youtube.com/watch?v=CGeEXYeSReM) |

Một số cách kết hợp để cho khách dễ hình dung:

- **Căn hộ:** 2–3 giây view đẹp, tour có sơ đồ, cắt qua cửa khi cần nối hai take. Để đoạn ở trong phòng đủ lâu cho người xem nhìn được bố cục.
- **Dự án hoặc đất nền:** bản đồ dẫn tới vị trí, cắt sang flycam thật, thêm viền nếu có ranh phù hợp. Giữ riêng thông tin về vị trí, quy hoạch và tình trạng thực tế.
- **Tiến độ:** lấy mốc ngày làm cấu trúc, dùng cùng một khu vực để so, chốt bằng cảnh thật mới nhất đã xác nhận.
- **Chỉ có ảnh:** dùng chuyển động nhẹ và zoom có chủ đích. Với năng lực ảnh hiện có, ưu tiên một điểm bán thật. Dùng staging cùng góc nếu có ảnh phù hợp và khách muốn minh họa.

## 6 cấu trúc phối hợp kịch bản dựng thực tế

Đọc thêm chi tiết theo timecode tại [Kho cấu trúc dựng thực chiến](hoc-tu-mau.md) khi chọn một hướng dưới đây. Đây là cấu trúc kể chuyện của cả bài, không phải chỉ thêm hiệu ứng lên footage bất kỳ.

| Hướng | Cấu trúc và cách làm | Điều kiện / cách đơn giản hơn |
|---|---|---|
| **Tour ít chữ / không phụ đề** | Mở bằng view tốt, nối tổng–trung–cận, khớp hướng máy và màu; nhạc/tiếng thật theo lựa chọn. Chỉ tên dự án/CTA nếu cần. | Nhiều cảnh đủ nét và kể được không gian; thiếu cảnh thì tour ngắn, không lặp zoom cho đủ thời lượng. |
| **Người dẫn + chữ theo ý** | Chọn ý nổi bật, phân cấp từ khóa/điều kiện, có khoảng không chữ; xen B-roll chứng minh. | Cảnh có chỗ đọc chữ; nếu cận mặt dùng chữ cạnh người hoặc cảnh phụ. |
| **Chữ bám mặt bàn/tường** | Canh phối cảnh, track theo mốc, xử lý che khuất, vào theo cử chỉ. | Mặt phẳng nhìn rõ; nếu tracking trượt dùng tiêu đề phẳng ngoài cảnh, không giả vờ chữ đã bám. |
| **Chuyển cảnh bằng hành động** | Chỉ tay/mở cửa/ngồi xuống làm điểm chuyển; có thể dùng mask, clean plate, blur. | Cần động tác và nguồn phù hợp; thay bằng cut đúng cử chỉ nếu thiếu. |
| **Người dẫn + bản đồ giải thích** | Đặt câu hỏi, mở từng lớp vị trí/tuyến/dữ kiện, trở lại sản phẩm và CTA. | Nguồn địa lý đúng; nếu thiếu dùng sơ đồ quan hệ có nhãn minh họa, không giả bản đồ thật. |
| **Phân tích bằng đồ họa** | Luận điểm–bằng chứng–hình, nhấn số, sơ đồ/biểu đồ, phụ đề theo nhu cầu. | Dữ liệu có nguồn/ngày/đơn vị. Thẻ dùng cho dữ kiện, không phủ thẻ mọi shot. |

Chọn chế độ chữ cho mỗi đoạn bằng [Chữ và phụ đề](chu-va-phu-de.md). Nhạc/SFX của mẫu chưa được nghe kiểm đầy đủ; khi tái tạo phải chọn và nghe thử, không gán tên tiếng hoặc nhịp theo suy đoán hình.

<a id="phong-cach-da-dang"></a>
## 6 phong cách hình ảnh & minh họa (tránh rập khuôn nền tối + hộp chữ)

Tuyệt đối không mặc định mọi clip đều đặt khung video bo góc trên nền đen với các hộp chữ lặp đi lặp lại. Chọn 1 phong cách chủ đạo hợp nội dung/thị hiếu khách và phối ít nhất **2–3 cách trình bày khác nhau** theo từng đoạn (so sánh, số liệu, thời điểm, kết luận) trong cùng video dài > 30 giây:

| Phong cách | Diện mạo & bảng màu gợi ý | Công cụ mô tả nội dung thu hút (Remotion) | Hợp với nội dung |
|---|---|---|---|
| **1. Tạp chí Sáng / Editorial Paper** | Nền giấy kem/trắng ngà (`#F7F3EA`), chữ mực đậm (`#18181B`), nhấn cam cháy (`#EA580C`) hoặc xanh rêu (`#166534`). | Video cắt sắc nét hoặc chia mảng sáng, hiệu ứng **bút dạ highlight** quét dưới từ khóa, đường kẻ mảnh `1px`, mũi tên SVG tự vẽ nét (`strokeDashoffset`). | Phân tích thị trường cao cấp, góc nhìn chuyên gia sang trọng. |
| **2. Tràn khung + HUD Động (Full-Bleed Kinetic)** | Giữ footage **100% tràn màn hình** không nền đen. Lớp kính mờ nhẹ (`blur`) + viền mảnh. | Con số đếm nhảy (`Counter`), đồng hồ đo áp lực/tăng giảm (Gauge), nhãn ghim bay vào theo cử chỉ tay, icon SVG chuyển động trực tiếp trên cảnh. | Review căn hộ/dự án, talking head năng lượng, clip cần giữ biểu cảm gần. |
| **3. Chia đôi Tràn viền 50/50 (True Split)** | Lấp đầy **100% khung 9:16** bằng 2 mảng màu tương phản mạnh (Trên/Dưới hoặc Trái/Phải tràn sát mép, **không chừa viền đen chết**). | Đấu đối xứng **A vs B** (`Cầu vay` vs `Tiền gửi`), thanh lực kéo co, cán cân nghiêng động, so sánh Trước/Sau hoặc 2 kịch bản. | So sánh phương án đầu tư, giải thích nguyên nhân – hệ quả, đối chiếu số liệu. |
| **4. Hồ sơ Tài liệu & Báo chí (Document Cutout)** | Nền giấy xám sáng/vở kẻ ô (`#EFECE6`), tông mực báo + nhấn đỏ/vàng highlighter. | Thẻ trích báo/văn bản nghiêng nhẹ có **kẹp ghim**, hiệu ứng đóng dấu (`CHÚ Ý` / `THỰC TẾ`), **tờ lịch Quý/tháng** lật trang, checklist bật `✓ / ✕` theo câu nói. | Tin chính sách, lãi suất, quy hoạch, pháp lý, kiểm chứng tin đồn. |
| **5. Chữ Khổng Lồ Đánh Nhịp (Big-Type Minimalist)** | Giữ footage sáng tự nhiên, gần như không box/khung viền. | Mỗi ý chỉ tung **1 cụm chữ Display khổng lồ** (`80–130px`) hoặc ký hiệu nhấn cực lớn (`≠`, `↑`, `×2`), kết hợp flash chuyển cảnh hoặc chữ sau người (`mask`). | Hook mở đầu thu hút, chia sẻ quan điểm ngắn gọn, nhịp nhanh hiện đại. |
| **6. Bản tin Dữ liệu Nền tối (Dark Newsroom)** | Xanh teal/đen sâu (`#0E1E22` / `#0B0F14`), nhấn hổ phách (`#FFC378`) & xanh ngọc (`#51D6BA`). *(Chỉ là 1 lựa chọn, không dùng làm mặc định).* | Khi dùng nền tối, tránh lặp 1 mẫu thẻ hộp chữ ở mọi đoạn: phải xen biểu đồ cột/đường SVG động, dòng tiền chảy hoặc đoạn tràn màn hình. | Tin nóng buổi tối, vĩ mô tài chính, tổng hợp nhiều số liệu nặng. |

### Nguyên tắc chống nhàm chán & chống “khoảng đen chết”
1. **Không để khoảng trống vô nghĩa:** Nếu thu khung người nói để minh họa, đặt khung video bo góc mềm trên nền **sóng đường cong topo / lưới tỏa tâm** hoặc để mảng đồ họa **chiếm trọn vùng thiết kế**, không để nền đen trống trơn quá 25% trên và dưới khung hình.
2. **Mỗi luận điểm một hình thức kể (tối đa 3–7 giây/nhịp):** Không treo một hộp HUD tĩnh suốt 20 giây. Ví dụ video hạ tầng/thị trường: Hook *Blur-Reveal 2–3 tầng + Glow từ khóa* → Luận điểm 1 *Checklist tự tick `✓` hoặc Line-Art SVG* → Luận điểm 2 *Bản đồ Chart Grow phát sáng + Radial Dot Stat* → Luận điểm 3 *Thẻ so sánh 2 chiều* → Kết luận *Chữ Editorial tối giản trên cảnh sạch*. Tham khảo công thức dựng chi tiết tại [Thư viện Hiệu ứng & Motion Graphics](hieu-ung-motion.md).
3. **Đồ họa giải nghĩa thay vì chép lại nguyên chữ:** Chuyển câu nói dài thành **sơ đồ quan hệ, vòng chấm số liệu, thanh tỷ lệ, dấu so sánh (`>`, `≠`, `→`), checklist hoặc tuyến đường phát sáng** để mắt hiểu trong 1 giây ngay cả khi tắt tiếng.

<a id="style-cta"></a>
## 7 Style CTA cuối video BĐS (`2–3,5 giây` cuối)

Không kết thúc bằng màn hình đen tĩnh vô hồn hay nhồi nhiều SĐT/nút cùng lúc. Với môi giới xây **thương hiệu cá nhân**, ưu tiên **nền đen studio tối giản (`#07090D`)** (hoặc mờ kính trên cảnh cuối) kèm **Ảnh đại diện (Avatar tròn), Tên & Chức danh** đồng bộ bảng màu đã chốt:

| Mã Style | Phù hợp cho loại video | Hình thức hiển thị & gắn Avatar thương hiệu cá nhân |
|---|---|---|
| **CTA-A · Câu hỏi tranh luận (Debate Poll)** | Talking head phân tích thị trường, lãi suất, quan điểm | Avatar tròn + Tên/Chức danh nhỏ phía trên thẻ câu hỏi 2 phe (*Giữ giá vs Điều chỉnh*) kèm mũi tên xuống phần bình luận. |
| **CTA-B · Ô gợi ý bình luận 1-1 (Comment Prompt)** | Tư vấn khu vực, giải đáp thắc mắc | Avatar gắn cạnh lời mời *"Trả lời trực tiếp dưới bình luận"* + thanh gõ từ khóa phát sáng (*Gõ tên khu vực / "TƯ VẤN"*). |
| **CTA-C · Lưu bài & Follow Kênh (Series)** | Series kiến thức, phân tích chuyên sâu | Nhắc *"Lưu lại đối chiếu"* + Avatar có huy hiệu `+ Follow [Tên]` mời xem tiếp Phần 2. |
| **CTA-D · Danh thiếp Luxury (Avatar Card)** | Tour căn hộ, biệt thự, review nhà mẫu | Ảnh view đẹp làm mờ dịu hòa nền đen, **Avatar tròn viền vàng nổi bật**, Tên + Slogan chuyên viên và nút *"Đặt lịch xem thực tế"*. |
| **CTA-E · Thẻ "3 Giá trị Khi Inbox" Chính chủ** | Mở bán dự án, gửi bảng giá/mặt bằng | Dòng chữ ký *Avatar + Tên người gửi PDF* ở đầu thẻ + 3 gạch đầu dòng tài liệu (*Mặt bằng · Bảng giá · Lịch xem*). |
| **CTA-F · Map Pin & Chuyên viên Thực địa** | Flycam đất nền, bản đồ vị trí | Radar ghim đỏ/vàng trên bản đồ vệ tinh hòa nền đen + Avatar nhỏ gọn mời nhắn nhận ghim Google Maps & quy hoạch 1/500. |
| **CTA-G · Thanh Timeline + Follow Kênh** | Cập nhật tiến độ xây dựng theo tháng | Thanh mốc thời gian (*T1 → T11 → Bàn giao*) + thanh Creator nhỏ gắn Avatar & nút *"Follow xem tiến độ tháng sau"*. |

### 4 nguyên tắc vùng an toàn cho CTA cuối
1. Gắn đúng vào **1,5–3,5 giây cuối** khi lời nói vừa mời tương tác, giữ chuyển động nhẹ để không tụt view.
2. **Mỗi clip chỉ xin 1 hành động duy nhất** (bình luận hoặc inbox đặt lịch hoặc follow).
3. Nếu khách xây thương hiệu cá nhân nhưng chưa gửi ảnh Avatar riêng, đề xuất **cắt 1 khung đẹp chính diện từ clip hoặc dùng ảnh đại diện đã duyệt**, tuyệt đối không tự ghép ảnh lạ.
4. Đặt nội dung căn giữa gọn hoặc lệch trái, tuân thủ chuẩn vùng an toàn hậu kỳ trên khung dọc `1080 × 1920`: cách **đỉnh `≥ 270 px`**, mép **phải `≥ 180 px`**, và **đáy `≥ 500 px`** cho bài đăng thường (hoặc **`≥ 672 px`** cho video dự kiến chạy quảng cáo) để không bị cột nút tương tác hay khung cắt hiển thị của TikTok/Meta Reels che mất chữ.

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



