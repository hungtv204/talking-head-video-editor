# Kho SFX và cách dựng chuyển cảnh

Để chọn nhịp và cách phối chuẩn theo nhịp dựng BĐS, xem [Quy chuẩn phối âm thanh & chuyển cảnh](hoc-am-thanh-tu-mau.md).

Tra theo vai trò của âm thanh: hook, intro, nền, chuyển ý, cao trào hoặc outro. CC0 và miễn phí theo giấy phép riêng là hai lựa chọn khác nhau. Xác nhận điều khoản từng mục cho đúng kênh, nhất là khi video vừa đăng thường vừa chạy quảng cáo.

## Nguồn web ưu tiên · TiếngĐộng.com

Bắt đầu tại [TiếngĐộng.com](https://tiengdong.com/) khi cần tìm hiệu ứng âm thanh miễn phí. Tìm theo hành động hoặc điểm đổi ý trên hình, ví dụ “tiếng lướt chuyển cảnh”, “bật chữ”, “nhấn số”, “mở cửa”, “bước chân” hoặc “bấm nút”. Mở trang riêng của ứng viên, nghe thử, lấy file từ nút tải và ghi đường dẫn trang âm trong dự án. Ví dụ để thử màu âm là [Tiếng Ting](https://tiengdong.com/tieng-ting-mp3) cho mốc hiện thông tin và [Tiếng Cầm điện thoại](https://tiengdong.com/tieng-cam-dien-thoai) cho thao tác thật.

Trang cho tải miễn phí và đề xuất ghi liên kết nguồn. Đối chiếu [trang bản quyền](https://tiengdong.com/copyright), nguồn gốc của từng âm và mục đích sử dụng trước khi đưa vào bản đăng. Trang lưu ý một số nhạc nền và meme có thể bị nền tảng nhận diện bản quyền. Khi mục tải thiếu căn cứ về quyền sử dụng hoặc âm chưa hợp cảnh, thử nguồn Remotion hay kho có giấy phép rõ cho mục đích đó.

## SFX chính thức của Remotion

Thử [@remotion/sfx](https://www.remotion.dev/docs/sfx/) để bổ sung lựa chọn cho cùng cảnh. Ghép `whoosh` hoặc `whip` với cảnh đổi chặng nhanh. Thử `pageTurn` cho tài liệu và `uiSwitch` cho thao tác thực sự có hình minh họa. Chọn theo hành động trên màn hình và kiểm giấy phép tại trang của âm. Dùng bản video tham chiếu để học điểm đặt tiếng, độ dài và mức nhấn. Chỉ đưa âm của video mẫu vào bản đăng khi đã xác định quyền cho chính đoạn âm đó.

Đối chiếu phần chuyển cảnh và bản nghe thử trong [hướng dẫn Remotion](remotion.md#hai-package-cho-sfx-va-chuyen-canh).

## Chọn kho và file theo dự án

| Kho miễn phí | Dùng khi | Điều khoản cần đối chiếu |
|---|---|---|
| [Mixkit Sound Effects](https://mixkit.co/free-sound-effects/) | Tiếng lướt, tiếng nhấn, click hoặc hiệu ứng mở đề. Thử tìm tên **Fast small sweep transition** cho cú chuyển gọn. | [Sound Effects Free License](https://mixkit.co/license/modal/sfxFree/) cho dùng trong video thương mại và quảng cáo trực tuyến, không bắt buộc ghi công theo FAQ của kho. Giấy phép có hạn chế phân phối file âm riêng, trong template hoặc kèm source files. Dùng đường dẫn tham chiếu khi chia sẻ skill hoặc giao project. |
| [Pixabay Sound Effects](https://pixabay.com/sound-effects/) | Tìm thêm ambience, tiếng thao tác, tiếng bước và texture nhẹ. | Kiểm tra [Content License](https://pixabay.com/service/license-summary/) và trang từng file. Giấy phép có hạn chế phân phối nội dung độc lập và cần lưu ý quyền của bên thứ ba ghi trong [điều khoản](https://pixabay.com/service/terms/). |
| [Freesound](https://freesound.org/) | Tiếng thực địa như chốt cửa, bước chân, tiếng phòng. Ví dụ [Door Knock của qubodup](https://freesound.org/people/qubodup/sounds/442878/) có nhãn CC0. | Kiểm [FAQ giấy phép](https://freesound.org/help/faq/) và trang từng âm. Ưu tiên CC0. Chỉ chọn CC BY khi đáp ứng được ghi công, và bỏ mục non-commercial cho video bán hàng hoặc quảng cáo. Một số file cần đăng nhập để tải. |
| [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) | Gói CC0 cho click, tap và tiếng hiện nhãn ngắn. Hợp ghim bản đồ, hiện số hoặc CTA nhỏ. | Trang gói ghi CC0. Lưu tên và link gói cùng file cụ thể đã chọn để tái dựng. |
| [Mixkit Stock Music](https://mixkit.co/free-stock-music/) | Nhạc không lời cho intro, nền tour, nhịp xây dần hoặc outro. | [Giấy phép Stock Music](https://mixkit.co/license/modal/musicFree/) có mục cho bài mạng xã hội và quảng cáo trực tuyến. Dùng điều khoản dành cho nhạc của kho. |
| [Pixabay Music](https://pixabay.com/music/) | Nhạc nền, logo ngắn, intro/outro, các đoạn nhạc tăng dần. | Kiểm [Content License](https://pixabay.com/service/license-summary/) và nhãn Content ID trên trang bài. Với video YouTube cần giảm khả năng nhận claim tự động, ưu tiên ứng viên chưa gắn nhãn Content ID, lưu chứng chỉ tải nếu có. Xem [FAQ Content ID](https://pixabay.com/service/faq/). |
| [YouTube Audio Library](https://www.youtube.com/audiolibrary) | Nguồn bổ sung khi kênh chính là YouTube. Có nhạc và SFX, lọc được theo yêu cầu ghi công. | Xem [hướng dẫn YouTube](https://support.google.com/youtube/answer/3376882). Kiểm riêng phạm vi khi cần dùng cùng file ngoài YouTube. |

Trước khi ghép, mở trang file, xác nhận mục đích dùng, nghe thử trong ngữ cảnh lời và nhạc. Lấy file qua cách tải hợp lệ vào project. Ghi tên file, tác giả nếu có, URL trang file, giấy phép, ngày đối chiếu và ghi công cần thiết. Với gói skill và dự án giao source, dùng link thay cho file SFX có điều khoản hạn chế phân phối. Nếu không lấy được ứng viên phù hợp, thử tiếng quay gốc hoặc tự tạo tiếng đơn giản. Giữ file nguồn và giấy phép ngoài bản ZIP skill.

## Chọn tiếng theo đoạn video

| Đoạn | Từ khóa tra và ứng viên tham khảo | Cách đặt trong bản dựng |
|---|---|---|
| Hook, lúc câu mở bật ra | `soft hit`, `short accent`, `subtle tick`. Tra [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) hoặc [Mixkit SFX](https://mixkit.co/free-sound-effects/). | Đặt một tiếng gọn vào mốc chữ hoặc hình mở đúng ý. Chừa khoảng nghe rõ câu đầu. |
| Intro, lúc hiện tên dự án | `logo reveal`, `clean stinger`, `short intro`. Thử [Short Logo Intro Sound](https://pixabay.com/sound-effects/musical-short-logo-intro-sound-clean-transition-stinger-385852/). | Dùng nếu có cảnh mở cần nhận diện. Canh nhịp nhấn với frame tên hiện và để câu chủ đề vào sớm. |
| Thân bài, nhạc dưới giọng | `minimal underscore`, `ambient instrumental`, `light corporate`. Tra [Mixkit Stock Music](https://mixkit.co/free-stock-music/) hoặc [Pixabay Music](https://pixabay.com/music/). | Chọn đoạn ít dày ở dải giọng và hạ nền trong câu. Với tour có thể tăng nền ở đoạn ngắm cảnh. |
| Chuyển ý hoặc đổi không gian | `short sweep`, `air whoosh`, `room tone`. Tra [Mixkit Whoosh](https://mixkit.co/free-sound-effects/whoosh/) hoặc Freesound CC0 cho tiếng hiện trường. | Khớp tiếng lướt với hướng và thời điểm máy đổi cảnh. Với cut có lời chạy xuyên, thử giữ nền phòng liền mạch. |
| Dẫn lên cao trào rồi hé lộ | `short riser`, `tension build`, `soft impact`. Thử [Short Resonant Riser, CC0](https://freesound.org/people/D_Yonqui/sounds/863826/) cho đoạn tăng dần ngắn hoặc [Short Riser to Big Hit](https://pixabay.com/sound-effects/film-special-effects-sfx-cinematic-short-riser-to-big-hit-intro-sound-effect-246008/) cho cú hé lộ mạnh. | Cho phần tăng dần vào trước cú hé lộ và canh đỉnh tiếng vào frame mở view, hiện số hoặc kết luận. Với talking head, thử mức nhẹ trước để giữ lời rõ. |
| Outro hoặc CTA | `soft resolve`, `end sting`, `logo outro`. Thử [Soft Cinematic Piano Outro](https://pixabay.com/sound-effects/musical-soft-cinematic-piano-outro-151764/) cho đoạn kết nhẹ hoặc [Kenney Interface Sounds](https://kenney.nl/assets/interface-sounds) cho một tiếng CTA ngắn. | Đặt sau phần lời quan trọng, giữ CTA đủ lâu, fade phần nhạc hoặc đuôi tiếng để điểm kết gọn. |

Khi dự án có từ hai điểm nhấn trở lên, ghi mốc, mục đích và tên âm dự kiến trên timeline Remotion. Chọn 1–2 ứng viên có đường dẫn cụ thể cho quyết định còn mở, chẳng hạn “mở sang nhẹ” và “mở dồn hơn”. Ghép một phiên bản với thoại thật, nghe trên đoạn thử rồi chốt âm, thời điểm và mức volume. Các đường dẫn mẫu ở đây dùng để tìm và nghe thử theo từng brief.

## Ghép tiếng với chuyển động

| Cảnh | Cách làm hình | Từ khóa tìm tiếng và mốc đặt |
|---|---|---|
| Talking head đổi ý | Cắt thẳng hoặc đổi cỡ cảnh nhẹ theo cuối câu. Có thể dùng B-roll để nối hình, giữ lời chạy xuyên qua. | `soft tick`, `subtle tap` cho một mốc chữ hoặc số quan trọng. Canh đỉnh tiếng với frame nhấn. Nghe thử cut sạch nếu lời tự tạo nhịp. |
| Qua cửa, hành lang | Nối cùng hướng máy và cắt lúc khung cửa che phần lớn hình. | `door latch`, `wood floor footsteps`. Canh theo tay chạm chốt hoặc chân chạm sàn. Ưu tiên tiếng quay tại chỗ nếu dùng được. |
| Zoom bản đồ, đến vị trí | Giữ hướng chuyển động, giảm tốc trước khi dừng. Cho ghim và nhãn đủ thời gian đọc. | `short air whoosh`, `soft pin pop`. Tiếng lướt bắt đầu cùng gia tốc, tiếng chạm cùng frame ghim hiện. |
| Mở luận điểm, hiện dữ liệu | Giữ hình ổn định và cho số/biểu đồ hiện từng ý. | `muted click`, `light impact`. Canh theo lớp thông tin xuất hiện, giữ phụ âm và chữ số nghe rõ. |
| Đổi không gian hoặc thời điểm | Dùng cut khớp hướng hoặc hòa hình ngắn nếu cần cảm giác thời gian trôi. | `room tone`, `soft ambience`. Nối nền âm nhẹ quanh điểm đổi hình để tránh tiếng phòng bật tắt đột ngột. |

## Thực hiện trong Remotion

1. Chọn điểm cắt theo hướng nhìn, chuyển động máy hoặc nhịp câu. Xem dạng cut sạch trước, rồi thêm hiệu ứng có mục đích. Với chuyển cảnh nhanh, có thể thử 6–12 frame ở 30 fps làm mốc ban đầu, rồi chỉnh theo footage.
2. Dùng `Sequence` cho lớp tiếng và căn frame đầu theo đoạn dẫn của sample. Nếu phần tiếng mạnh nhất nằm ở giữa sample, bắt đầu phát sớm hơn để đỉnh rơi đúng mốc nhìn. Lưu âm được phép dùng trong `public/` của project nếu phù hợp, gọi qua `staticFile()` và giữ lời, nhạc, SFX thành các lớp có thể chỉnh độc lập.
3. Khi dùng `TransitionSeries.Transition`, các cảnh chồng frame và tổng độ dài giảm theo thời lượng chồng. Cập nhật mốc chữ và tiếng từ timeline sau khi chồng cảnh. Với lời cần chạy xuyên mốc, đặt track giọng theo timeline đã chốt và kiểm đồng bộ khẩu hình ở hai phía. Xem [tài liệu TransitionSeries](https://www.remotion.dev/docs/transitions/transitionseries).
4. Render đoạn thử có lời, nhạc và SFX. Xem tắt tiếng để kiểm hướng chuyển và khung hình, rồi nghe có tiếng để kiểm tiếng lấn phụ âm, nền phòng giật mức hoặc clip chèn phát tiếng ngoài ý. Nghe lại ở mức loa điện thoại nếu có thể. Hạ hoặc bỏ tiếng ở mốc đã rõ bằng hình và lời. Ghi frame, file và lý do cho các tiếng đã chọn để dễ sửa.
5. **Tránh tiếng "phụt", "phù" và "bíp" gây khó chịu trên talking-head:**
   - Không xếp chồng 2 SFX sát nhau (< 5 frame) và tránh đặt SFX nhiều âm trầm `< 250 Hz` (`bass`, `whoosh`/`air` nặng trầm) đè lên thoại trên loa điện thoại, vì dễ nghe thành tiếng "bụp/phụt".
   - Khi lọc `highpass` lên một SFX dạng `pop` có gốc nhiễu hơi, kiểm lại sóng và độ phẳng phổ: nếu chỉ còn dải hơi kéo dài nghe thành "phù", bỏ ngay và thay bằng SFX **thuần âm** (ví dụ click/select hoặc chuông nhẹ có `flatness` thấp) kèm `fade-out` cuối sample để không cắt ngang sóng tạo tiếng click.
   - Với SFX minh họa theo từ khóa (chuông xe, thông báo), cắt gọn lấy **1 nhịp đơn** (`~0,15–0,25s`) nếu file gốc rung nhiều hồi, tránh nghe thành tiếng "bíp bíp" lặp gây rối tai. Dấu hiệu chọn sai là SFX lấn âm tiết đang nói hoặc tạo cảm giác nhiễu lặp ở cuối clip.
