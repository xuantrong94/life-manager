File sửa: PRD (`prds/prd-life-manager-2026-11-22/prd.md`), `epics.md`, `ARCHITECTURE-SPINE.md`, `DESIGN.md`, `EXPERIENCE.md`, `data-model.md`. `features.md` do script sinh. Không sửa hiến chương.

Đánh số: giữ FR-1…48, story cũ. Thêm FR-49 Ô nhập thông minh (câu → thẻ xem trước), FR-50 Nhập bằng giọng nói, FR-51 Nhiều thao tác trong một câu. Thêm Epic 8 "Ô nhập thông minh có giọng nói" (phụ thuộc Story 6.5): 8.1 Bộ phân tích câu theo luật, 8.2 Phân tích bằng Gemini, 8.3 Ô nhập và thẻ xem trước trong sheet "+", 8.4 Ghi âm và chuyển chữ bằng Gemini, 8.5 Kiểm thử e2e luồng chính. Cập nhật hai bảng phủ.

Quyết định cần ghi:
- Ô nhập + nút mic ở đầu sheet "+" (`QuickAddSheet`), 5 lựa chọn cũ giữ bên dưới; desktop "Thêm nhanh" mở cùng sheet; không thêm nút mới vào khung.
- Giọng nói: ghi âm trên trình duyệt (MediaRecorder), gửi máy chủ, Gemini chuyển thành chữ tiếng Việt, chữ đổ vào ô nhập để xem/sửa; giới hạn độ dài một lần nói (~60 giây); không lưu âm thanh, không ghi log nội dung; trình duyệt không ghi âm được thì ẩn mic, vẫn gõ được.
- Phân tích lai: hàm thuần theo luật trước (tiền k/tr/nghìn, ngày giờ tương đối, từ khóa loại, khớp tên Danh mục/Ví/Thói quen, tách nhiều thao tác), có độ chắc chắn; chỉ câu không chắc mới gọi Gemini với JSON schema; thiếu khóa AI thì dùng kết quả luật.
- Lưu: mỗi thao tác một thẻ xem trước sửa được; "Lưu" mới ghi qua Server Action có sẵn của từng khu vực; thiếu trường bắt buộc thì mở biểu mẫu đầy đủ điền sẵn; ngày mặc định theo trang đang xem như FR-40; mất mạng chặn ghi.
- Phạm vi loại: Giao dịch (chi/thu), Sự kiện, Việc, Ghi nhận thói quen, Ghi chú; nhiều thao tác một câu → nhiều thẻ.
- Dữ liệu gửi AI: âm thanh của lần nói; câu chữ và tên Danh mục/Ví/Thói quen của chính người dùng; không gửi tên, email.
- Kiến trúc: module mới (dự kiến `src/features/assistant/`, tên chốt khi tra registry ở task code), không có bảng DB mới, không truy cập DB trực tiếp ngoài action sẵn có.

Chờ quyết (chốt trước khi làm story): giới hạn lượt AI và chi phí (8.2, 8.4); Gemini nhận được định dạng âm thanh của Safari iOS và Chrome, model dùng cho chuyển chữ (8.4); Server Action hay route handler theo giới hạn body của Next 16 (8.4); ngưỡng độ chắc chắn để gọi AI (8.2).
