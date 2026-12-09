Đã làm: PRD (thuật ngữ, FR-49…51, mục 6 thêm phạm vi và loại trừ phiên bản 3, NFR-3, câu hỏi mở); epics.md (Epic 8 với Story 8.1…8.5, chờ quyết, hai bảng phủ); ARCHITECTURE-SPINE (AD-11 thêm FR-49/50 và luồng ô nhập, cây thư mục, bản đồ năng lực); data-model (không có bảng mới); EXPERIENCE và DESIGN (ô nhập, micro, thẻ xem trước, trạng thái); features.md sinh lại 51 FR.

Kiểm thử: validate.py và registry.py check đạt (cảnh báo bug-0086 có từ trước); không đổi mã nguồn, mockup, hiến chương.

Bổ sung ngoài mục 6 (cần người dùng biết): loại trừ của v3 (không sửa/xóa bằng câu lệnh, không hỏi đáp, không hội thoại, không nghe liên tục); ẩn micro khi chưa cấu hình AI; điện thoại không tự bật bàn phím khi mở menu +; nút lưu tất cả; AD-11 nới từ "lớp riêng trong features/meals" sang mỗi feature dùng AI.

Lệch kế hoạch: rà soát do agent tự làm, không dùng bmad-code-review nhiều reviewer.

Việc còn lại: lập task code Story 8.1…8.5; các điểm chờ quyết ở Epic 8.
