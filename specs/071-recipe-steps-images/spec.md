# Feature Specification: Thực đơn — Cách làm tách bước, có ảnh

**Feature Branch**: `071-recipe-steps-images`

**Created**: 2026-12-03

**Status**: Draft (mockup đã duyệt, chờ mã phê duyệt)

## Clarifications

### Session 2026-12-03
- Q: Nguồn ảnh? → A: Chỉ từ link; chưa cho tải ảnh từ máy
- Q: Nơi lưu? → A: Postgres
- Q: Công thức cũ? → A: Migration xóa hết, ở mọi môi trường
- Q: Ảnh lỗi khi lưu? → A: Vẫn lưu, báo số ảnh thiếu
- Q: Quyền, giới hạn, "1 ít", tái sử dụng, kiểm thử? → A: Đồng ý theo qa.md
- Q: Bản quyền? → A: Ghi nợ, luôn giữ link nguồn
- Q: Story? → A: 5.13 mới
- Q: Phần mockup còn thiếu? → A: Agent dựng bổ sung (`design/mockup-cach-lam-co-anh.html`)
- Q: Nút "Thêm ảnh" trong mockup biểu mẫu? → A: Bỏ nút
- Q: Đổi thứ tự bước? → A: Nút lên/xuống
- Q: Ảnh xem trước ở bản nháp? → A: Qua máy chủ app
- Q: Bố cục, trạng thái, truy cập, sáng tối, nội dung, tài nguyên, mockup? → A: Đồng ý và đã duyệt (qa.md vòng 5)

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lấy công thức từ link có ảnh (P1)
1. **Given** link khai bước và ảnh, **When** lấy, **Then** bản nháp có ảnh đại diện, từng bước có tên, nội dung, ảnh.
2. **When** bấm Lưu, **Then** ảnh được lưu trong app; công thức xem được không cần trang gốc.

### User Story 2 - Xem và sửa từng bước (P1)
1. **Given** công thức đã lưu, **When** xem, **Then** các bước đánh số một lần, tên bước tách khỏi nội dung, ảnh nằm trong bước.
2. **When** sửa hoặc nhập tay, **Then** thêm, sửa, xóa, đổi thứ tự bước và bỏ bớt ảnh được.

### Edge Cases
- Bước không chữ chỉ có tên và ảnh; trang không khai ảnh; ảnh sai loại, quá lớn, vượt tổng; ảnh trỏ về địa chỉ nội bộ; robots.txt của máy chủ ảnh không cho; đường dẫn ảnh do trình duyệt tự thêm.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Cách làm là danh sách bước có thứ tự; mỗi bước gồm tên (có thể trống), nội dung (có thể trống) và ảnh. Bước phải có ít nhất tên, nội dung hoặc ảnh; công thức có ít nhất một bước.
- **FR-002**: Đọc JSON-LD: giữ tên bước, tách nội dung thành đoạn, lấy ảnh theo bước và ảnh đại diện của công thức; giữ bước chỉ có tên và ảnh.
- **FR-003**: Chỉ lấy ảnh từ link; không có tải ảnh từ máy.
- **FR-004**: Khi lưu, máy chủ tải ảnh và lưu trong Postgres. Chỉ tải đường dẫn máy chủ đã tự đọc từ trang; đường dẫn khác bị từ chối.
- **FR-005**: Tải ảnh an toàn như tải trang: chỉ địa chỉ công khai, kiểm robots.txt, tự xưng đúng tên app, giới hạn thời gian và chuyển hướng.
- **FR-006**: Chỉ nhận JPEG, PNG, WebP (kiểm theo nội dung tệp); mỗi ảnh ≤ 2 MB; mỗi công thức ≤ 40 ảnh và 10 MB.
- **FR-007**: Ảnh lỗi hoặc vượt giới hạn thì bỏ, công thức vẫn lưu, báo số ảnh thiếu.
- **FR-008**: Ảnh đại diện có thêm bản thu nhỏ.
- **FR-009**: Ai đăng nhập xem được ảnh như công thức; chỉ người tạo công thức đổi; tạo bản sao chép cả ảnh; xóa mềm giữ ảnh để Hoàn tác.
- **FR-010**: Nguyên liệu dạng "<tên> 1 ít" đọc thành "vừa đủ".
- **FR-011**: Migration xóa hẳn mọi công thức cũ và các bữa trong thực đơn tuần đang dùng chúng, ở mọi môi trường.
- **FR-012**: Lượt lấy link tính như hiện nay; link nguồn luôn hiển thị.
- **FR-013**: Giao diện theo mockup bổ sung trên nền giao diện Thực đơn đã làm (feat-0073): ảnh đại diện ở thư viện và chi tiết; bước đánh số, tên, nội dung, ảnh; biểu mẫu soạn từng bước.
- **FR-014**: Trong biểu mẫu, đổi thứ tự bước bằng nút lên/xuống (vùng chạm 44px, dùng được bằng bàn phím); xóa bước có Hoàn tác; bỏ bớt ảnh bước và ảnh đại diện được.
- **FR-015**: Ảnh xem trước của bản nháp đi qua máy chủ app, chỉ với đường dẫn máy chủ đã đọc từ trang; trình duyệt không tải thẳng từ trang gốc.

## Success Criteria *(mandatory)*
- **SC-001**: Link xiên nướng dùng nghiệm thu cho đủ 6 bước, 18 ảnh bước, 1 ảnh đại diện.
- **SC-002**: Không đường nào khiến máy chủ tải địa chỉ nội bộ hoặc đường dẫn không lấy từ trang.
- **SC-003**: Người không tạo công thức không đổi được ảnh của nó.

## Assumptions
- Mới thử một trang (Điện máy XANH); trang không khai ảnh theo bước thì chỉ có chữ.
- Công thức không có ảnh giữ ô trống cùng kích thước ở thư viện; trang chi tiết bỏ khối ảnh đại diện.
- Đề xuất, chưa hỏi riêng: tên bước ≤ 120 ký tự, tối đa 50 bước, tổng chữ Cách làm giữ 5000.
- Ngoài phạm vi: tải ảnh từ máy, nhập tệp HTML, video, AI đọc trang.
