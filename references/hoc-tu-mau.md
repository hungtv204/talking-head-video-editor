# Kho case-study cấu trúc dựng BĐS thực chiến

Xem thêm [Quy chuẩn phối âm thanh & chuyển cảnh](hoc-am-thanh-tu-mau.md) để đọc các mốc hình, mốc tiếng và cách áp dụng vào Remotion.

Bảng tổng hợp dưới đây chắt lọc cấu trúc dựng thực chiến cho nhiều dạng video BĐS dọc/ngang để đối chiếu nhanh về bố cục, phân lớp chữ và cách chuyển cảnh; khi triển khai cho dự án mới, luôn dùng tư liệu thật và dữ kiện kiểm chứng của dự án đó.

| Mã case | Quan sát bố cục & chuyển ý | Cách áp dụng khi dựng dự án mới |
|---|---|---|
| 7417849264149236999 | Khoảng 0–5 giây có nhiều cỡ bản đồ, ranh màu và ghim. Khoảng 33–45 giây có tuyến đi, khoảng cách. | Dẫn từ toàn vùng đến vị trí và giải thích kết nối khi có dữ liệu địa lý. |
| 7526134719373692178 | Khoảng 5–8 giây số tiền lớn, các mốc sau chuyển sang tên dự án, thông số và từ khóa quanh người. | Đổi cấp độ chữ theo ý, dành chỗ trống quanh đầu và hai bên. |
| 7622295518382804245 | Khoảng 0–8 giây trộn chữ đậm, chữ viết tay và tên dự án trên cảnh biệt thự rộng. Cảnh giữa tập trung chi tiết nội thất. | Chữ nhấn có chọn lọc, cảnh đẹp có thời gian tự thể hiện. |
| 7625070223741209864 | Khoảng 0–2 giây người ngồi nhỏ trong khung với chữ quanh đầu, các mốc sau chuyển sang phòng và chi tiết. | Cỡ người trong khung quyết định diện tích chữ có thể dùng. |
| 7628227116714216712 | Khoảng 0–3.5 giây chữ BLANCA CITY trong nội thất, 5 giây có vệt sáng, phần sau chữ thay đổi theo hành động người dẫn. | Chuyển động và chữ gắn vào cảnh hoặc ý cụ thể. |
| 7632750597493591314 | Video trình bày RAW/EDITED. Khoảng 2–8 giây từ khóa lớn, phần sau có cảnh kiến trúc và chi tiết số. | Học cách phân cấp chữ. Khi giao thành phẩm dùng khung đầy đủ theo yêu cầu, khung so sánh chỉ phục vụ review. |
| 7634368522046491922 | Khoảng 0–5 giây nhiều ý chữ quanh người trên cảnh ngoại thất, các mốc sau có nội thất và lời mời liên hệ. | Từng ý thay bố cục, chừa mặt người và kiến trúc chính. |
| 7650032831904648466 | Khoảng 0–5 giây chữ cao và hẹp phía sau người lệch bên, phần giữa dùng bản đồ, phần sau thông số lớn. | Chuẩn bị bố cục người và chữ từ footage, chuyển sang minh họa khi lời cần giải thích vị trí. |
| 7664235527331204373 | Video ngang, cảnh thành phố và nội thất, hình ở các mốc mẫu hầu như không có chữ lớn. | Có thể học cách chọn góc, ánh sáng và chi tiết, cần bố cục lại nếu làm dọc. |
| 7705266375857638676 | Khoảng 0–5 giây bản đồ có ghim và phụ đề, các mốc sau dùng sơ đồ vòng và biểu đồ trên nền tối. | Đồ họa giải thích thị trường hoặc hạ tầng khi có dữ liệu đủ rõ. |

Khi phân tích thêm video tham khảo, tìm điểm chuyển bằng chuỗi frame và xem mốc lời, nhạc và tiếng trên bản mix. Ghi frame hoặc timecode, điều quan sát được và khả năng áp dụng với tư liệu hiện có. Nếu muốn mô tả chính xác loại SFX, mở đoạn phát có tiếng và kiểm cùng hình trước khi chốt.

## Chi tiết bố cục theo từng dạng bài (01 – 10)

Các mục dưới tương ứng 10 nhóm kịch bản theo bảng trên. Mốc thời gian chỉ mang tính tham khảo nhịp cắt; luôn phân biệt phần quan sát bố cục với cách triển khai bằng tư liệu thật của dự án đang dựng.

### 01 — Bản đồ → đất thật → kết nối tiện ích (59 giây)

**Quan sát:** 8 giây chèn tài liệu có dòng tô nổi; 10–13 giây ranh vùng. 16–24 giây flycam có viền vàng, diện tích và đường tiếp cận xanh; 26–27 giây đường liên xã và khoảng cách. 32–38 giây ghim tiện ích quanh vị trí; 40–51 giây đường nét đứt và khoảng cách; 54–57 giây trở lại flycam, chèn giấy tờ. Các mốc này không có một dải chép lời liên tục.

**Cách kể:** Trả lời lần lượt “ở đâu → mảnh nào → vào bằng đường nào → gần gì → căn cứ gì”. Nhãn và tuyến làm công việc giải thích, không cần chép lại mọi lời.

**Tái tạo:** Mở từng lớp thông tin, giữ màu vị trí xuyên suốt. Nối bản đồ và flycam quanh cùng điểm nhận diện. Tracking mặt đất cho viền/tuyến khi camera đổi góc. Giấy tờ chỉ lấy phần có ích, đủ đọc và bảo vệ thông tin cá nhân. Cần vị trí, ranh và tuyến có căn cứ; không đánh đồng bán kính, đường đi và thời gian di chuyển.

### 02 — Người dẫn làm trục, chữ đổi theo ý (94 giây)

**Quan sát:** Người đi ngoài trời, có khoảng trống trên đầu. Khoảng 8 giây số tiền rất lớn trên/dưới người; 17 giây tiêu đề và tên thương hiệu phía trên. 26–35 giây nhiều mốc không có chữ nội dung. 39–53 giây logo/tên thay vai trò; 57–85 giây các ý chính sách và thời điểm xuất hiện theo cụm.

**Cách kể:** Lời nói được cô thành điểm nhớ, xen khoảng nghỉ thị giác. Số chính lớn, điều kiện nhỏ hơn, người vẫn là tâm điểm. Đây là chữ theo ý, không phải phụ đề chép mọi lời.

**Tái tạo:** Chọn ý từ transcript, mỗi ý một cụm nhấn. Có nhịp vào–đọc–ra, thay bố cục khi chức năng đổi; màu/font thống nhất theo vai trò. Không sao bố cục khoảng trời rộng vào cận mặt trong xe. Giữ điều kiện đi cùng ưu đãi, không chỉ giữ con số đẹp.

### 03 — Chữ biên tập + tour có khoảng thở (63 giây)

**Quan sát mở:** 0,15–0,79 giây “PHÁP LÝ” xanh lớn và chữ bổ trợ nhỏ; 1,43–1,75 giây “NHÀ” hồng; 2,07–3,35 giây “Giá” kiểu viết tay và “KHÔNG HỀ RẺ” đậm; từ khoảng 4 giây nhận diện dự án. Người nhỏ trên cảnh rộng, khoảng trời dành cho chữ.

**Quan sát thân:** 11–22 giây kiến trúc, bàn ăn, tủ, chi tiết không có phụ đề ở các mốc xem. 25–31 giây người dẫn và chữ theo lời trở lại; 34–42 giây nhường cho không gian; 45–51 giây thông số/chữ nhấn quay lại.

**Cách kể:** Chuỗi nhận định ngắn → cảnh đẹp chứng minh → người giải thích → chi tiết. Chế độ chữ thay đổi theo đoạn.

**Tái tạo:** Một font đậm có dấu, một font mềm cho ít từ bổ trợ; màu theo vai trò. Cảnh tổng giúp hiểu không gian, cảnh trung/cận thể hiện vật liệu và ánh sáng. Tắt chữ ở cảnh cần ngắm, chỉ đưa lại khi có ý mới. Không bắt nhịp tour nhanh bằng câu mở.

### 04 — Mở bằng hành động bất ngờ, thân bài ít chữ (31 giây)

**Quan sát mở:** 0,15 giây mờ theo chuyển động, 0,47 giây người ngồi rõ. 1,43–2,39 giây tên dự án sau đầu và địa danh phía trước. 3,03 giây người chỉ lên; 3,35 giây vệt dọc; 3,67–3,99 giây người không còn trong hình, ghế đổi trạng thái; 4,31 giây mờ rồi đổi góc.

**Quan sát thân:** 8–29 giây bếp/bàn ăn → chi tiết → phòng → ban công → phòng ngủ → vệ sinh → ngoại thất đêm. 12,82–15,23 giây có lớp khung/dải hình; 16,44, 20,05, 23,67 giây có trạng thái zoom blur. Phần này gần như chỉ có hình và chữ ký tác giả, không chạy phụ đề lời.

**Tái tạo:** Hiệu ứng biến mất cần động tác được lên trước; có thể dùng clean plate, mask, điểm cắt giấu trong vệt mờ. Chưa đủ bằng chứng xác nhận tác giả dùng cơ chế nào. Tour dùng rộng–chi tiết–không gian tiếp, chuyển cảnh theo chuyển động có sẵn. Không gọi mọi blur là speed ramp khi chưa kiểm tra tốc độ. Nguồn không có nền sạch vẫn học được phần tour, không cần ép màn biến mất.

### 05 — Người tương tác với chữ và đồ vật (30 giây)

**Quan sát:** Mở góc nghiêng, 0,47–0,79 giây giảm màu; 1,11–1,43 giây mảng màu cam/đỏ quanh người. 2–4 giây “BLANCA CITY” có chiều sâu/phối cảnh trong phòng; gần 5 giây vệt sáng. 8–10 giây chữ pháp lý quanh người. 12–15 giây người chỉ cùng các số; 17–18 giây mở tủ, chữ ở vùng tủ; 22–24 giây “Booking/Early Bird” nghiêng theo mặt bàn. 27,5–28,7 giây ở các mốc xem là đen.

**Cách kể:** Hành động dẫn mắt tới thông tin; chữ có vị trí trong không gian, không chỉ nằm đáy hình.

**Tái tạo:** Đánh dấu lúc tay tới vị trí rồi cho ý chính xuất hiện. Mặt bàn/tủ dùng tracking mặt phẳng hoặc keyframe phối cảnh, che khuất khi người đi ngang. Nếu camera ít đổi góc, keyframe đơn giản có thể đủ. Kiểm tra trượt chữ và số che mặt. Đuôi đen không tự động là phong cách để học; kiểm tra rồi cắt nếu không có dụng ý.

### 06 — Demo trước/sau, phân cấp lời thành hình (92 giây)

**Quan sát:** RAW nhỏ cạnh EDITED lớn trên nền mờ. 8 giây tiêu đề đậm và chữ mềm; 21 giây ba hình phân loại; 30 giây ý về ánh sáng; 39 giây diện tích mặt nước; 56–74 giây giá/chính sách; xen cảnh phòng và cảnh quan. Có từ khóa lẫn câu bổ trợ, không chỉ một kiểu caption.

**Cách kể:** Hình tổng/chi tiết giải thích lời, số liệu được ưu tiên cỡ chữ. Khung RAW/EDITED phục vụ giới thiệu năng lực biên tập.

**Tái tạo:** Học bố cục bên trong khung EDITED; dùng khung đầy đủ khi giao thành phẩm. Chỉ dựng so sánh trước/sau khi khách cần review. Kiểm cỡ chữ ở tỷ lệ xuất thật, không nhìn toàn khung demo rồi kết luận chữ quá nhỏ.

### 07 — Nhiều kỹ thuật, tổ chức thành chặng (44 giây)

**Quan sát:** 0,47–1,75 giây chữ xây dần thành ý; 2,71–3,67 giây “BIỂN” trên, “LÂU DÀI” dưới; 4,31–4,95 giây logo. 8–10 giây ngoại thất đêm; 12 giây người trong bếp; 13–16 giây chữ nghiêng theo mặt bàn. 19 giây đi cầu thang; 21–24 giây mờ chuyển phòng; 25 giây chia mảng có texture chấm; 27–31 giây phòng/chi tiết; 35–42 giây CTA, cuối nút liên hệ nhỏ.

**Cách kể:** Mở lấy chú ý → không gian/giá trị → chuỗi cảnh nhanh → hành động tiếp. Kỹ thuật đổi theo nhiệm vụ.

**Tái tạo:** Một hệ chữ/màu, một điểm nhấn mạnh ở mở và một chuyển đoạn đặc biệt là hướng thử. Nhường cảnh yên sau đoạn nhiều hiệu ứng. Không áp mọi kỹ thuật vào clip ngắn thiếu góc quay. Nút/box nhỏ có ích ở CTA; vấn đề là dùng sai vai trò, không phải mọi box đều xấu.

### 08 — Người dẫn → bản đồ giải thích → sản phẩm (95 giây)

**Quan sát:** 0–5 giây chữ đỏ/trắng cao hẹp sau đầu lệch bên, xen từ trước người như “QUẬN 2”. 17–40 giây bản đồ tối, ghim xanh, tuyến màu, tên đường; 35 giây thẻ nguồn tin. 44 giây sơ đồ tuyến; 49 giây người; 54–67 giây khu khoanh màu trên quy hoạch; 72 giây số lớn trong nội thất; cuối lời mời nhận thông tin.

**Cách kể:** Tạo câu hỏi so sánh → dùng bản đồ trả lời → trở lại căn hộ/hành động tiếp. Không giữ người dẫn trên màn hình khi hình giải thích làm tốt hơn.

**Tái tạo:** Mỗi luận điểm gắn một lớp bản đồ, mở đúng lúc, làm nhạt phần thừa. Giữ mã màu có nghĩa, ghi nguồn và ngày; phân biệt hiện hữu với dự kiến. Chữ sau đầu vẫn phải đọc trọn được. Ghim đẹp không chứng minh địa lý đúng; giá/quy hoạch trong mẫu không phải dữ liệu dùng lại.

### 09 — Phim không gian tối giản (37 giây, khung ngang)

**Quan sát:** 8–11 giây toàn phòng khách, có tên dự án nhỏ ở một mốc; 12–16 giây bàn/ghế/bếp/cầu thang; 18–23 giây ngủ/thay đồ/vệ sinh; 26–29 giây phòng/ban công; 30–35 giây tòa nhà/thành phố. Có mốc mờ chuyển động và lóe sáng, phần lớn cảnh không có chữ nội dung.

**Cách kể:** Bố cục, ánh sáng và thứ tự góc quay mang thông tin. Không cần một câu cho mỗi cảnh. Không phụ đề vẫn có thể có tên dự án hoặc CTA nhỏ.

**Tái tạo:** Mở bằng không gian đẹp, nối tổng–trung–cận, khớp hướng di chuyển và màu. Giữ view chính đủ lâu. Chuyển sang dọc cần chọn lại vùng nhìn từng shot hoặc take dọc; crop giữa hàng loạt sẽ mất thiết kế. ASR 12 giây đầu không ra lời không chứng minh cả video không lời; nhạc + âm môi trường là phương án đề xuất, chưa phải kết luận về mẫu.

### 10 — Giải thích bằng bản đồ, số liệu, sơ đồ (176 giây)

**Quan sát:** 0–5 giây tuyến/vòng sáng/số lớn trên bản đồ, đồng thời có phụ đề ngắn dưới. 8–17 giây phối cảnh; 26–43 giây hiện trường/bản đồ/số; 61–96 giây sơ đồ vòng, vé, giao thông, nhãn dịch vụ; khoảng 131 giây đồ họa so sánh; 149–158 giây ví dụ quốc tế và biểu đồ. Nền tối, chữ trắng/vàng xuyên suốt.

**Cách kể:** Lời mang lập luận, đồ họa giải thích quan hệ, phụ đề giúp theo lời. Hai lớp chữ có chức năng riêng nên có thể cùng tồn tại nếu không tranh đọc.

**Tái tạo:** Lập bảng luận điểm–bằng chứng–hình trước animation. Mỗi màn hình giải quyết một câu hỏi. Rõ đơn vị, trục, khoảng thời gian và nguồn. Thẻ thông tin hợp để gom dữ kiện; không mang mọi thẻ sang shot người dẫn. Không dùng phối cảnh làm bằng chứng hiện trạng, hoặc biến quan hệ suy đoán thành kết luận chắc chắn.

## Chọn hướng từ nguồn khách thực có

| Hướng cho khách chọn | Nguồn phù hợp | Mẫu học |
|---|---|---|
| Ngắm nhà, chữ tối giản | Nhiều góc phòng/view/chi tiết tốt | 04, 09 |
| Người dẫn + chữ theo ý | Lời rõ, khoảng trống hoặc cảnh phụ | 02, 03 |
| Người tương tác + chữ trong không gian | Có cử chỉ, mặt phẳng và góc quay phù hợp | 05, 07 |
| Vị trí được giải thích bằng bản đồ | Tọa độ/ranh/tuyến có căn cứ | 01, 08 |
| Bản tin/phân tích bằng hình | Lập luận, số liệu, nguồn kiểm chứng | 10 |

Chọn vai trò video trước, chọn lượng chữ theo từng đoạn sau; đọc [Chữ và phụ đề](chu-va-phu-de.md). Không mặc định TikTok cần karaoke caption, cũng không mặc định ít chữ sẽ sang.

## Cách học thêm mẫu

Ghi file/timecode, tỷ lệ, video thành phẩm hay demo before/after. Xem cấu trúc toàn bài, lấy mẫu dày ở hook/chuyển cảnh/chỗ che chữ; phát đoạn thật khi cần kết luận nhịp. Ghi theo đoạn: thông tin, cỡ cảnh, chuyển động máy, vai trò chữ, bố cục trước/sau người, màu, thời gian đọc và điểm cắt. Phân biệt cut, blur, speed ramp, tracking, masking; thiếu bằng chứng thì nói “có thể tái tạo bằng…”.

Nghe để lập cue lời/nhạc/tiếng thật/SFX/khoảng im. ASR và waveform không thay đánh giá nghe về giọng tự nhiên hoặc tiếng lấn lời. Nếu chưa nghe được, ghi thiếu, tách thiết kế đề xuất khỏi quan sát. Mỗi bài học cần điều kiện dùng, cách dựng, cách review và phương án đơn giản hơn. Thử trên nguồn của khách trước khi coi là recipe đã chứng minh. Không suy ra giữ chân/lượt xem từ hình thức.
