# Đánh giá và sửa bản dựng BĐS

Review bản xuất thật. Trên các agent có công cụ đọc ảnh (Antigravity, Claude Code, Codex), dùng FFmpeg trích lưới 6–12 frame đại diện đầu–giữa–cuối từng cảnh (`hstack`/`vstack`) rồi mở ảnh xem trực tiếp để bắt lỗi bố cục trước khi bàn giao. Với yêu cầu review video đã có, phân biệt nhận xét có thể xác minh từ file với lựa chọn phong cách cần khách duyệt. Ghi mỗi vấn đề theo timecode trên bản xuất, lý do và cách sửa. Xếp lỗi chữ, lệch lời, sai dữ kiện và hình/tiếng bị hỏng trước phần thẩm mỹ.

Ở mỗi điểm nhấn, dừng trên frame đại diện và xác định người xem sẽ đọc từ nào đầu tiên. Nếu nhìn thấy hai cụm cạnh tranh, giảm hoặc dời một cụm. Kiểm font, dấu, weight, trục căn, khoảng cách dòng và vùng an toàn ở cỡ điện thoại. Với cue có SFX, xem điểm đỉnh âm rơi vào frame chữ/hành động và kiểm mức có lấn lời. Với hai phiên bản chỉ khác giọng, đối chiếu độ dài, hình và điểm cắt trước khi kiểm nhịp và khẩu hình.

Đối chiếu chế độ chữ đã chọn trước khi review. Không trừ điểm vì thiếu phụ đề ở tour chủ đích ít chữ; xem hình có kể đủ không gian và thông tin cần nhớ không. Với video theo lời, kiểm tra hiểu luận điểm khi nghe và khi tắt tiếng theo mục tiêu khách. Các mục phụ đề bên dưới chỉ áp dụng ở đoạn có phụ đề. Đọc [Chữ và phụ đề](chu-va-phu-de.md) khi cần phân biệt caption, headline và nhãn.

| Hạng mục | Cách kiểm tra | Sửa theo vấn đề |
|---|---|---|
| Câu mở và mạch nội dung | Xem vài giây đầu có tiếng và tắt tiếng, ở cỡ điện thoại. Người xem phải hiểu đề tài và biết vì sao nên xem tiếp. Xem đoạn chuyển ý và đoạn kết để kiểm tra kết luận. | Rút mở đầu vòng vo, chọn một câu hoặc một hình chủ đạo, giảm các lớp tranh sự chú ý. |
| Tiêu đề, đồ họa và màu | Kiểm tra font có đủ ký tự tiếng Việt thật. Xem chữ ở frame sáng, tối và lúc đi sau tóc, vai hoặc tay. Kiểm tra khoảng cách giữa các dòng, độ tương phản, kích thước, chữ chạm mép và vùng nút TikTok. | Đổi font thiếu dấu, chỉnh hàng chữ, di chuyển hoặc làm nền chữ khi cần. Với chữ sau người dẫn, xem liên tiếp quanh điểm giao để phát hiện viền nhấp nháy, rồi chỉnh mask. |
| Phụ đề | Đối chiếu lời thật, dấu tiếng Việt, tên riêng và số liệu. Xem cụm xuất hiện đúng nhịp, có đủ thời gian đọc và không bị văng khỏi vùng an toàn. So lúc nhấn màu/đổi cỡ với từ thực sự được nói. | Gom hoặc tách theo cụm có nghĩa, chỉnh mốc, giảm chuyển động lặp và nhấn có chọn lọc. Xem đoạn nhanh nhất ở kích thước gần điện thoại. |
| Nhịp và chuyển cảnh | Xem cả video ở tốc độ thường rồi xem kỹ quanh các điểm cắt. Kiểm tra khựng, jump cut, ảnh đứng đột ngột, nhịp xem không gian và hiệu ứng có che lời hoặc nội dung hay không. | Dời điểm cắt theo nhịp câu, giảm hiệu ứng, giữ thêm khoảng nghỉ ở ý cần hiểu, hoặc dùng cảnh phụ họa có liên quan. |
| Giọng, nhạc và SFX | So với giọng gốc nếu có. Kiểm tra tiếng bị méo/vỡ đỉnh (`peak = 1,0`), bước nhảy mẫu đột ngột, tiếng “phụt phầm” do noise gate đóng mở gắt, âm tiết bị cắt, tiếng bíp hẹp tần từ thiết bị/xe lẫn trong nguồn, SFX có đè lời hoặc dội `< 250 Hz` và nhạc chênh mức. Đo đỉnh âm và xác nhận nghe rõ ở đoạn nói nhỏ. | Bỏ noise gate gắt, chuyển lọc tuyến tính mượt, notch đúng đoạn có tiếng bíp, giữ dư đỉnh `<= -2 dB`, thay SFX trầm/nhiễu hơi bằng SFX thuần âm đơn nhịp và chỉnh ranh cắt. |
| Thông tin và file xuất | So tuyên bố, số và nhãn minh họa với nguồn. Kiểm tra thời lượng, kích thước, số khung hình, stream tiếng và sự đồng bộ ở đầu, giữa, cuối. Xác nhận file mở và giải mã được. | Sửa hoặc lược bỏ dữ kiện chưa xác nhận. Render lại và kiểm đúng phiên bản bàn giao. |

Sau khi sửa, xem lại vùng được chỉnh và kiểm tra xem phần đó có gây lỗi mới ở đoạn kế tiếp hay không. Báo ngắn những gì đã sửa, đề xuất thẩm mỹ còn cần lựa chọn và phần chưa được kiểm chứng. Với lỗi có thể sửa ngay trong yêu cầu dựng, sửa trước khi bàn giao.

## Review sau phản hồi thực tế

Đánh giá hiệu quả truyền đạt trước độ phức tạp của hiệu ứng. Chữ sau người chỉ đạt khi người xem có thời gian đọc trọn ý. Kiểm tra từ bị che tại các mốc đầu, giữa và cuối chuyển động. Kiểm tra các box có hợp cảnh và có làm hình thành giao diện thẻ lặp lại hay không. Nếu cả phụ đề và tiêu đề cùng lặp một ý, giảm một lớp. So với mẫu khách đã chọn và chỉ rõ khác biệt quan sát được. Tự sửa lỗi có căn cứ, đưa đoạn thử mới cho khách đánh giá gu thẩm mỹ.

Kiểm tra chữ bám cảnh có trượt trên mặt bàn/tường, tốc độ camera có gây khó nhìn phòng, đoạn đẹp có bị chữ che và có đuôi đen thừa. Ghi cho mỗi lỗi: timecode, thấy/nghe gì, ảnh hưởng, cách sửa, đã kiểm lại hay chưa. Tách kết quả xem ảnh, xem chuyển động, đọc transcript, đo tiếng và nghe thực tế; không ghi “đã review âm thanh” nếu chỉ có waveform/ASR. Không báo hiệu quả giữ chân hoặc tỷ lệ xem khi chưa có dữ liệu nền tảng.
