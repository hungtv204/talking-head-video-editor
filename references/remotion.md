# Chuẩn bị và dựng bằng Remotion

## Thư mục làm việc

Khi workspace có quy ước `work/`, tạo `work/<ten-du-an>/` cho dự án mới. Giữ project Remotion, dữ liệu phân tích, tư liệu làm việc, file tạm và bản xuất ở đó. Dùng lại thư mục đã có khi chỉnh cùng dự án. Tách bản đã duyệt khỏi bản thử bằng thư mục `ban-thu/`. Giữ thư mục skill và ZIP riêng để dễ mang sang máy khác.

## Kiểm tra trước khi dựng

1. Tìm project Remotion hiện có trong workspace. Kiểm tra Node.js, trình quản lý gói, `package.json` và lockfile. Dùng lại project phù hợp và trình quản lý gói của nó. Giữ cùng phiên bản chính xác cho `remotion` và các gói `@remotion/*` khi bổ sung phụ thuộc.
2. Nếu đã có lockfile và thiếu dependencies, cài từ lockfile, ví dụ `npm ci` cho npm. Nếu chưa có project, tạo thư mục riêng cho video và khởi tạo project Remotion. Có thể dùng `npx create-video@latest --yes --blank --no-tailwind <thu-muc-moi>` từ thư mục cha, rồi cài dependencies theo cấu hình project. Trên Windows PowerShell có thể gọi `npm.cmd` và `npx.cmd`. Cài trong project để có thể dựng lại trên máy khác.
3. Chạy CLI từ project đã cài. Dùng `npx --no-install remotion compositions <entry>` để kiểm tra composition và kiểm đường dẫn footage, trình duyệt, font tiếng Việt và các công cụ âm thanh cần dùng. Sau khi khách duyệt đề xuất, render đoạn thử để kiểm hình và tiếng. Có package trong manifest chỉ là bước đầu; render thử xác nhận môi trường chạy được. Khi lỗi, xử lý theo thông báo thực tế, rồi tiếp tục các phần khả thi như đọc nguồn và timeline trong lúc khắc phục. Nếu môi trường vẫn chưa chạy được Remotion, báo lỗi cụ thể và phần đã làm. Yêu cầu dựng chỉ hoàn thành khi có bản xuất từ Remotion.

<a id="hai-package-cho-sfx-va-chuyen-canh"></a>
## Hai package cho SFX và chuyển cảnh

Cài `@remotion/sfx` và `@remotion/transitions` theo đúng phiên bản Remotion của project khi cần dùng. Ví dụ nếu project đang ở 4.0.546:

```sh
npm install --save-exact @remotion/sfx@4.0.546 @remotion/transitions@4.0.546
```

- [@remotion/sfx](https://www.remotion.dev/docs/sfx/) xuất URL, ví dụ `whoosh` cho chuyển động nhanh hoặc `pageTurn` cho biểu đồ dạng tài liệu. Mở trang của từng âm để đối chiếu giấy phép. Đặt âm trong `Sequence` với `Audio` và volume riêng. Tải bản sao vào `public/` nếu cần render ổn định khi mạng chậm, rồi dùng `staticFile()`. Ghi tên export và URL nguồn trong dự án.
- [@remotion/transitions](https://www.remotion.dev/docs/transitions/transitionseries) dùng `TransitionSeries`, `linearTiming()` hoặc `springTiming()` với các presentation như `wipe()`, `fade()` và `slide()`. Hai cảnh chồng lên nhau sẽ rút ngắn timeline bằng số frame chuyển. Tính lại mốc lời, chữ và SFX trên timeline đầu ra. Với talking head, có thể cho đồ họa vào rồi ra trên một lớp riêng và để giọng gốc chạy xuyên qua.
- Dùng `TransitionSeries.Overlay` khi cần hiệu ứng phủ ở điểm cắt mà thời lượng hai cảnh phải giữ nguyên. Chọn cut thẳng ở phần đối thoại nếu nó giữ nhịp tốt hơn. Ưu tiên một họ chuyển cảnh cho mỗi chức năng, ví dụ wipe để vào minh họa và fade để trở về người dẫn.
- Render đoạn thử có cả phần trước, trong và sau cú chuyển. Căn đỉnh của SFX với frame chuyển động mạnh hoặc lúc thông tin mới hiện rõ. Nghe trên thoại thật và kiểm tra dư đỉnh âm của file xuất.

## Dựng và kiểm tra

Đọc [Kho SFX và cách dựng chuyển cảnh](sfx-va-chuyen-canh.md) khi cần đồng bộ chuyển động, điểm cắt và tiếng theo frame.

- Đặt cỡ khung, fps và thời lượng trong composition. Lưu asset cục bộ trong `public/` khi phù hợp và gọi bằng `staticFile()`. Căn shot, điểm cắt và lời theo frame, tách lớp cho footage, chữ, đồ họa, lời và SFX. Dùng chuyển động theo frame, nhất là ở các mốc chuyển ý và chuyển cảnh.
- Dựng theo từng shot hoặc đoạn bằng `Sequence`. Lưu ý `useCurrentFrame()` luôn trả về frame tương đối tính từ `Sequence` cha gần nhất — khi lồng `Sequence` con (như cửa sổ người nói trong khung chia đôi), tính `from` theo mốc cục bộ của `Sequence` cha để không bị khung đen. Giữ điểm cắt, thời lượng và các lớp sáng tạo chỉnh được trong project. Dùng `useCurrentFrame()` kết hợp `interpolate()` hoặc `spring()` cho chuyển động có chủ đích, ví dụ chữ vào theo lời, ảnh hoặc biểu đồ mở theo ý, chuyển cảnh ăn với hành động. Chọn hiệu ứng theo footage và brief. Tour ít chữ có thể tập trung vào nhịp cắt, bố cục và thời gian ngắm cảnh.
- Khi cần tải tài nguyên âm thanh/tham chiếu bằng lệnh trên Windows PowerShell, ưu tiên `curl.exe -sL --max-time` hoặc Python có timeout thay vì `Invoke-WebRequest` mặc định dễ treo parser HTML.
- Đưa clip nguồn, tiếng đã làm sạch, mask hoặc cảnh 3D dựng riêng vào composition dưới dạng tư liệu để ghép. Khi tiếp nhận video có sẵn để chỉnh, thực hiện các thay đổi khách yêu cầu trên timeline Remotion. Bản preview cần thể hiện nhịp, hình và tiếng thực tế của đoạn đã dựng.
- Dùng Remotion Studio để xem bố cục và nhịp. Với TikTok, thử đúng khung dọc và xem chữ ở cỡ điện thoại. Các đoạn tour có thể dành toàn khung cho hình. Khi có chữ sau người, đưa mask đã kiểm tra vào composition và xem lại cả đoạn chuyển động. Các bước xử lý nguồn như giảm ồn, đổi codec hoặc tạo mask có thể dùng công cụ phụ trợ.
- Render preview và bản bàn giao từ cùng composition. Ví dụ trong cú pháp dưới, thay đường dẫn và ID bằng giá trị thật của project. Preview dùng một dải frame đại diện, bản bàn giao dùng toàn bộ composition.

```sh
npx --no-install remotion render src/index.ts VideoBDS out/preview.mp4 --frames=0-149
npx --no-install remotion render src/index.ts VideoBDS out/final.mp4
```

- Kiểm tra file xuất và ghi rõ composition, file xem thử hoặc file bàn giao. Giữ mã project và lockfile để có thể sửa và render lại. Có thể dùng ffprobe để xác nhận độ phân giải, thời lượng, fps và stream tiếng.

Tham khảo tài liệu Remotion cho [liệt kê composition](https://www.remotion.dev/docs/cli/compositions) và [render](https://www.remotion.dev/docs/cli/render).
