# Talking head bằng Remotion

Dùng khi lời của người lên hình dẫn câu chuyện, như clip bình luận thị trường, hỏi đáp, chia sẻ kinh nghiệm hoặc giới thiệu dự án. Với số liệu và nhận định nhà đất, đối chiếu [Video thị trường và kiến thức nhà đất](thi-truong.md). Dựng và xuất từ timeline có thể chỉnh trong [Remotion](remotion.md).

## Xem nguồn và hỏi để chốt phong cách

Xem footage và nghe lời gốc hoặc đối chiếu transcript với âm thanh. Đánh dấu câu mở có ích, luận điểm, câu cần giữ nguyên ngữ cảnh, đoạn ngập ngừng, phần có thể minh họa và phần thiếu dữ liệu. Quan sát cỡ mặt, khoảng trống cho chữ và khả năng đổi crop. Từ một câu thật và một mốc nguồn, đưa 2–3 phương án dễ hình dung. Gợi ý một phương án phù hợp và nói rõ cảnh nào làm được.

| Phong cách | Hình dung trên footage (tránh rập khuôn nền tối + hộp chữ) |
|---|---|
| **Tạp chí sáng & Tài liệu** | Nền giấy sáng/kem hoặc tràn khung sáng; chữ mực đậm, bút highlight quét từ khóa, thẻ trích dẫn/tờ lịch/checklist thay cho hộp tối. |
| **Tràn khung + HUD / Đồ họa động** | Giữ footage **100% tràn màn hình**, biểu đồ mũi tên, thước đo (gauge), con số nhảy hoặc biểu tượng SVG bật trực tiếp quanh người nói theo cử chỉ. |
| **Chia đôi Tràn viền & So sánh** | Mỗi luận điểm đổi kiểu minh họa: đối đầu **A vs B** tràn 2 nửa màn hình (không khoảng đen trống), xen B-roll và chữ khổng lồ ở điểm nhấn. |
| **Bản tin Chuyên gia (Sáng hoặc Tối)** | Mở bằng cold-open chữ lớn căn giữa, thân bài phối đa dạng sơ đồ/biểu đồ SVG và phụ đề gọn (dùng khi khách chọn tông bản tin nghiêm túc). |

Hỏi 2–3 câu mỗi lượt theo phần chưa rõ. Bắt buộc chốt sớm trước khi lập đề xuất cuối: (1) **Đoạn Hook mở đầu** — hỏi khách có chọn sẵn **file hook riêng hoặc mốc trong video từ giây nào đến giây nào** không, hay để mình tự phân tích lời/hình và đề xuất đoạn hay nhất (như cold-open câu chốt ngược dòng); (2) **Phong cách minh họa & tông màu chủ đạo** — cho chọn giữa nhiều style (tạp chí sáng/highlight, tràn khung HUD động, chia đôi tràn viền 50/50, chữ khổng lồ tối giản, hoặc bản tin nền tối/màu thương hiệu), tránh tự mặc định nền đen + thẻ hộp chữ; (3) **Video có cần subtitle không** (toàn bài, thân bài bật nhưng **tắt sub riêng đoạn Hook chữ lớn căn giữa**, hay chỉ chữ nhấn); (4) **Style CTA cuối video & Avatar thương hiệu cá nhân** (ví dụ `CTA-A` Câu hỏi tranh luận, `CTA-B` Ô gợi ý từ khóa bình luận, `CTA-C` Lưu bài & hẹn phần 2, hoặc `CTA-D` Danh thiếp Avatar; hỏi thêm khách có gửi ảnh đại diện riêng hay trích frame từ clip để gắn cuối video). Ngoài ra hỏi thêm về nhịp cắt (“Điềm tĩnh hay gọn nhanh?”), cảnh chèn minh họa, giọng gốc/thu riêng và nhạc/SFX nếu brief chưa có. Khách có thể chọn “Bạn chọn giúp”.

## Dựng nhịp lời và hình

1. **Chốt mạch thoại.** Chọn câu mở từ lời thật, sau đó giữ phần giải thích và kết luận đủ hiểu. Đánh dấu đoạn nguồn cần giữ bằng in/out. **Cắt vợi khoảng ngập ngừng, khoảng lặng chết `> 0,4s` và câu lặp/nói vấp** (có thể chạy `scripts/trim_hesitations.py` với lọc dải thoại `300–3800 Hz` để dò đúng chỗ ngắc ngứ mà giữ lại `~150ms` hơi thở chuyển tự nhiên; dùng crossfade audio `10ms` tránh click). Giữ nguyên mọi phủ định, điều kiện, mốc thời gian làm đổi nghĩa. Với mỗi điểm jump-cut lộ mặt, đảo nhẹ góc khung `1,00× ↔ 1,035×` hoặc phủ B-roll để hình chuyển mượt. Nghe riêng track thoại một lượt để phát hiện mất âm cuối hoặc ghép câu sai ý.
2. **Dựng theo frame trên Remotion.** Dùng các `Sequence` cho đoạn lời, giữ mốc nguồn và mốc timeline để chỉnh được. Khi hình thấy miệng người nói, canh lời và hình cùng nhịp. Chỉ cân nhắc tăng tốc nhẹ từng đoạn sau khi cắt thừa và nghe lại. Dùng công cụ phụ trợ khi cần chuẩn bị tiếng đã khử ồn, giữ cao độ hoặc ổn định mức giữa các take. Ghép và cân lời, nhạc, SFX trong composition.
3. **Đổi hình & đa dạng hóa cách kể ở điểm chuyển ý.** Không lặp mãi một kiểu thẻ chữ trên nền đen. Kết hợp cut sạch, đổi cỡ cảnh, B-roll, **chia đôi tràn viền 50/50** (lấp đầy cả nửa trên và nửa dưới, không chừa viền đen trống), **đồ họa SVG trực quan** (thanh đối đầu `A vs B`, biểu đồ/mũi tên tăng giảm, tờ lịch thời điểm, bút highlight, thước đo Sức Mua) hoặc **chữ khổng lồ đánh nhịp**. Khi đặt người dẫn vào khung trên của bố cục chia đôi, căn `objectPosition` theo vị trí mặt thật trong footage gốc để đầu và mắt nằm cân giữa khung, không bị tụt sát mép dưới. Kiểm tra crop giữ được mặt, mắt và cử chỉ quan trọng. Với thẻ thông tin/đồ họa đi kèm câu nói, cho xuất hiện sớm ~0,5 giây ở đầu cụm dẫn để hiển thị sắc nét đúng lúc người nói nhắc tới từ khóa.
4. **Thiết kế chữ theo lời đã cắt.** Chọn lượng chữ theo [Chữ và phụ đề](chu-va-phu-de.md). Tách tiêu đề, phụ đề và nhãn dữ liệu theo vai trò. Nếu có phụ đề, ngắt theo cụm nghĩa, sửa tên riêng và số, canh theo frame của timeline sau cắt. Nhấn chuyển động hoặc màu ở từ cần nhớ, cho chữ đủ thời gian đọc. Giữ ổn định hệ chữ và vùng đọc ở cỡ điện thoại. Chữ sau người chỉ áp dụng khi cả cụm đọc được và mask ổn định.
5. **Chèn minh họa đúng ý.** Gắn mỗi hình vào một câu hoặc luận điểm: cảnh thật cho chi tiết cụ thể, ảnh hoặc trích nguồn cho ví dụ, biểu đồ cho so sánh, bản đồ cho vị trí. Cho hình đủ lâu để hiểu rồi trở về người dẫn. Giữ lời chạy qua B-roll và tắt tiếng clip chèn nếu nó tranh lời. Nếu thiếu nguồn, làm rõ khách sẽ gửi hay để mình tự tìm hoặc tạo. Đối chiếu dữ liệu và gắn nhãn khi hình chỉ minh họa.

## Đoạn thử trước khi dựng toàn bài

Nếu hướng đã chọn có SFX, đưa ít nhất một điểm nhấn đại diện vào đoạn thử và kiểm xem tiếng có lấn phụ âm hay làm đoạn nói bị khựng. Tìm nguồn và canh mốc theo [Kho SFX và cách dựng chuyển cảnh](sfx-va-chuyen-canh.md).

Render một đoạn Remotion khoảng **5–8 giây**, hoặc dài thêm vừa đủ cho trọn một ý. Dùng footage và tiếng thật của dự án, đúng tỷ lệ khung. Chọn đoạn thể hiện nhịp lời, chế độ chữ đã chọn và một điểm đổi cỡ cảnh hoặc chèn minh họa nếu có. Nếu khách phân vân giữa hai hướng, thử trên cùng một câu hoặc đoạn để dễ so sánh.

Sau khi khách duyệt [đề xuất cuối](dan-khach.md#de-xuat-cuoi), dựng đoạn thử theo phạm vi đã chốt. Kiểm file thử ở cỡ điện thoại, cả có tiếng lẫn tắt tiếng. Xem khẩu hình, hơi thở quanh điểm cắt, độ đọc của chữ và sự ăn khớp giữa câu nói với hình chèn. Gửi đoạn thử và hỏi đúng điều cần chốt, chẳng hạn “Nhịp này đã tự nhiên chưa?” hoặc “Anh/chị muốn giữ mặt người dẫn lâu hơn hay giữ cảnh minh họa ở câu này?”. Ghi phản hồi vào brief rồi dựng toàn bài theo hướng đã chốt. Nếu phản hồi đổi hướng đã duyệt, cập nhật đề xuất và chờ khách duyệt lại nội dung thay đổi.

Review bản đầy đủ theo [Quy trình đánh giá và sửa video](review.md), đặc biệt là điểm nối lời, chữ sau khi cắt lại và nguồn của hình minh họa.
