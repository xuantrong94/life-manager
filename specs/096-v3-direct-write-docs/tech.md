File sửa: PRD, `epics.md`, `ARCHITECTURE-SPINE.md`, `data-model.md`, `DESIGN.md`, `EXPERIENCE.md`; `features.md` do script sinh. Không sửa mã nguồn, hiến chương.

Quyết định cần ghi:
- Nói: trình duyệt chuyển chữ bằng Web Speech API (`vi-VN`), chữ hiện trong ô khi đang nói; không hỗ trợ thì ẩn micro. App không nhận, không lưu âm thanh; trình duyệt có thể gửi âm thanh cho nhà cung cấp của nó.
- Gõ hoặc sửa chữ rồi người dùng tự bấm gửi; chỉ chữ được gửi lên máy chủ.
- Máy chủ gọi Gemini phân tích mọi câu thành danh sách thao tác (Giao dịch, Sự kiện, Việc, Bản ghi thói quen, Ghi chú), kiểm Zod, chỉ nhận id thuộc người dùng, số tiền phải có trong câu; không có bộ luật.
- Ghi ngay, không hỏi lại, không xác nhận; chỉ tạo mới. Trả tóm tắt từng mục đã ghi kèm liên kết tới khu vực để sửa, và nút Hoàn tác.
- Mục thiếu thông tin bắt buộc: không ghi, báo lý do, giữ đoạn đó trong ô; mục còn lại vẫn ghi.
- Không nêu ví: ví dùng gần nhất; danh mục: Gemini chọn trong danh sách của người dùng; ngày: hôm nay hoặc ngày đang xem theo FR-40; tóm tắt ghi rõ các giá trị này. Thói quen chỉ ghi cho hôm nay.
- AI không dùng được (thiếu khóa, mất mạng, lỗi, hết lượt): không ghi gì, giữ câu. Giới hạn 50 lượt mỗi 24 giờ, bảng `assistant_ai_attempts` (chỉ thời điểm).
- Không hiện thông báo gửi dữ liệu cho AI. Chỉ gửi câu, ngày, múi giờ, tên Danh mục/Ví/Thói quen.
- AD-11: ghi ngoại lệ cho ô nhập so với yêu cầu xác nhận trước khi ghi.
- Epic 8 còn bốn story: 8.1 Gemini phân tích và ghi dữ liệu; 8.2 Ô nhập và tóm tắt kết quả trong menu "+"; 8.3 Micro bằng trình duyệt; 8.4 Kiểm thử e2e. Bỏ Story 8.5. Cập nhật hai bảng phủ.
