# Cài và kiểm tra theo nền tảng

Giải nén ZIP và giữ nguyên thư mục `video-director-bds/` cùng `SKILL.md` và `references/`. Dùng project đang chứa tư liệu hoặc thư mục làm việc của khách.

| Nền tảng | Cách cài, gọi skill và công cụ tương ứng |
|---|---|
| Codex | Đặt trong `.agents/skills/` của project hoặc `~/.agents/skills/` (hoặc `~/.codex/skills/`). Gọi `$video-director-bds` hoặc nêu nhu cầu dựng video BĐS. Dùng công cụ lựa chọn (`request_user_input`) khi hỏi brief và mở ảnh kiểm tra trực tiếp (`view_image`). |
| Google Antigravity | Đặt trong `.agents/skills/` của workspace hoặc `~/.gemini/config/skills/` toàn máy (trên Windows có thể tạo `Junction` trỏ về thư mục gốc để sửa skill trực tiếp). Nhắc `video-director-bds` hoặc nêu nhu cầu trong chat; mở phiên mới sau lần cài đầu để nạp danh sách skill. Dùng `ask_question` cho vòng hỏi brief và `read_file` để soi ảnh lưới kiểm tra. [Tài liệu Antigravity](https://antigravity.google/docs/skills) |
| Claude Code | Đặt trong `.claude/skills/` của project hoặc `~/.claude/skills/` cá nhân. Gọi `/video-director-bds` hoặc nhắc tự nhiên trong câu lệnh. Dùng `AskUserQuestion` cho vòng hỏi lựa chọn và `Read` để xem ảnh khung hình/lưới review trực tiếp. [Tài liệu Claude](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/overview) |
| Claude.ai | Nén thư mục `video-director-bds/` và tải ZIP lên **Customize / Settings → Skills**. Phù hợp để phân tích transcript, rà brief và lên storyboard; khi cần đọc footage nặng trên máy và render MP4 bằng Remotion, chuyển sang Claude Code, Antigravity hoặc Codex. [Hướng dẫn tải skill](https://support.claude.com/en/articles/12512198-how-to-create-custom-skills) |
| Muse | Xác nhận tên hoặc link của bản Muse đang dùng trước khi chỉ cách cài. Nếu Muse chỉ nhận nội dung chat, có thể dán lời nhắc dưới đây để lấy brief và đề xuất. Khả năng nạp thư mục skill và render phụ thuộc phiên bản Muse. |

## Kiểm tra lần đầu

1. Đưa footage, logo và tài liệu vào thư mục agent có quyền đọc. Dùng đường dẫn người dùng cung cấp trên máy hiện tại. Với mẫu video, hỏi vị trí nếu cần mở file thật.
2. Khi cần xuất video, kiểm tra terminal, quyền ghi vào project, Node.js, trình quản lý gói và [Remotion](remotion.md). Nếu cần đo file, giảm ồn hoặc xử lý âm thanh, kiểm thêm FFmpeg và ffprobe. Ghi rõ hạng mục nào thiếu và tiếp tục phần đọc tư liệu, hỏi brief hoặc lên storyboard khả thi.
3. Thử gọi skill bằng một folder nguồn. Kết quả đầu tiên phải có kiểm kê tư liệu, câu hỏi về phần còn thiếu và đề xuất để duyệt khi brief đã đủ. Dựng đoạn thử và xuất MP4 sau khi khách đã duyệt đề xuất. Khi bàn giao project để sửa ở máy khác, kèm mã dựng, lockfile và danh sách các asset cần chép qua. ZIP skill chứa hướng dẫn, các clip nguồn và project Remotion được bàn giao riêng theo từng job.

## Lời nhắc dùng trong phiên chỉ có chat

> Hãy làm đạo diễn video bất động sản. Xem tư liệu mình gửi và hỏi 2–3 câu mỗi lượt về người xem, kênh đăng, thời lượng, phong cách, phụ đề, giọng, nhạc và SFX còn thiếu. Khi đủ ý, gửi một đề xuất cụ thể với câu mở, từng cảnh và timecode, chữ, màu, chuyển cảnh, âm thanh và bản giao. Hỏi mình muốn duyệt hay sửa gì. Nếu mình yêu cầu sửa, gửi lại đề xuất rồi chờ mình duyệt trước khi dựng. Khi cần xuất MP4, dùng Remotion trong môi trường có thể đọc footage và chạy lệnh.
