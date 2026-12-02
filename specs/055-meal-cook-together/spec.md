# Feature Specification: Nấu cùng nhau (Phòng)

**Feature Branch**: `055-meal-cook-together`

**Created**: 2026-12-02

**Status**: Draft

**Input**: Story 5.12 (FR-48): "đã hoàn thành và commit, task tiếp theo"

## Clarifications

### Session 2026-12-02

- Q: Số Phòng, ai tạo? → A: Mỗi người tối đa một Phòng; người tạo là chủ phòng; tối đa 8 thành viên
- Q: Cách mời? → A: Mã mời 8 ký tự do chủ phòng tạo, hết hạn sau 7 ngày, nhập sau khi đăng nhập
- Q: Quan hệ với bản riêng? → A: Công tắc Riêng tư | Phòng; mỗi tuần một thực đơn mỗi bên; Danh sách đi chợ cũng có hai chế độ
- Q: Rời, bị xóa, quyền chủ phòng? → A: Mất quyền, dữ liệu Phòng ở lại; chủ phòng mời, xóa người, xóa Phòng, chuyển quyền; chủ phòng không rời được khi chưa chuyển quyền hoặc xóa Phòng
- Q: Nhận mua? → A: "Để mình mua" nguyên tử; hiện tên người nhận; chỉ người nhận tick Đã mua hoặc Bỏ nhận (chủ phòng bỏ nhận thay được)
- Q: Calo thành viên? → A: Thẻ từng thành viên: tên + mức khuyến nghị (chỉ con số target_kcal), so với calo ngày
- Q: Số người ăn? → A: Mặc định bằng số thành viên, sửa được
- Q: Bố cục, trạng thái, xác nhận? → A: Công tắc ở đầu hai trang, trang /meals/room, màn hai lối khi chưa có Phòng, xóa Phòng phải gõ tên
- Q: Kiểm thử? → A: Vitest, test:db nhiều tài khoản, trình duyệt

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lập Phòng và mời người (Priority: P1)
1. **Given** chưa có Phòng, **When** bấm "Tạo Phòng" và đặt tên, **Then** thành chủ phòng; tạo được mã mời 7 ngày.
2. **Given** có mã hợp lệ, **When** người khác (chưa có Phòng) nhập mã, **Then** vào Phòng; mã sai hoặc hết hạn chỉ báo "Mã không dùng được".
3. **Given** Phòng đủ 8 người hoặc người nhập đã có Phòng, **Then** báo rõ, không vào.

### User Story 2 - Thực đơn và đi chợ chung (Priority: P1)
1. **When** bật công tắc Phòng ở Thực đơn tuần, **Then** thấy và sửa thực đơn chung của Phòng như Story 5.2/5.11; mọi thành viên làm được như nhau; số người mặc định = số thành viên.
2. **When** bật Phòng ở Đi chợ, **Then** thấy các danh sách chung của Phòng; thêm, sửa, tick như Story 5.3.
3. **When** bấm "Để mình mua" trên một mục, **Then** mục hiện tên mình; hai người bấm cùng lúc chỉ một người nhận được, người kia thấy tên người nhận.
4. **When** người nhận tick Đã mua, **Then** mục xuống nhóm Đã mua; người khác không tick được mục đã có người nhận.

### User Story 3 - Calo thành viên (Priority: P2)
1. **Given** tab Hôm nay/Ngày của thực đơn Phòng, **Then** có thẻ từng thành viên: tên và mức khuyến nghị (hoặc "Chưa đặt") cạnh calo ngày; không lộ số đo, tuổi, dị ứng.

### User Story 4 - Quản lý Phòng (Priority: P1)
1. **When** chủ phòng đổi mã, xóa người, chuyển quyền hoặc xóa Phòng, **Then** hộp xác nhận nêu hậu quả; xóa Phòng phải gõ đúng tên Phòng và xóa thực đơn, danh sách của Phòng.
2. **When** thành viên rời, **Then** mất quyền ngay, không mang theo bản sao; chủ phòng không rời được.

### Edge Cases
- Người bị xóa khỏi Phòng đang mở trang: lần ghi kế tiếp bị chặn; chuyển về Riêng tư kèm khung ghi chú.
- Mã mời đổi sau khi phát: mã cũ vô hiệu.
- Hai người cùng lập thực đơn tuần của Phòng: một thực đơn mỗi tuần cho Phòng (khóa theo Phòng và tuần).
- Công thức dùng chung đã xóa: giữ chỗ như Story 5.2.
- Người ngoài Phòng đoán id plan, danh sách, mục: không đọc, ghi được.
- Người đã rời, hoặc bị xóa: mất quyền ngay.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Trang `/meals/room`: chưa có Phòng thì hai lối "Tạo Phòng" / "Nhập mã"; đã có thì tên, thành viên, mã mời (chủ phòng), Rời Phòng.
- **FR-002**: Mỗi người tối đa một Phòng; tối đa 8 thành viên; tên Phòng 1–60 ký tự.
- **FR-003**: Mã mời 8 ký tự do chủ phòng tạo, hết hạn sau 7 ngày, đổi được; nhập mã sai, hết hạn, đã đủ người, hoặc người nhập đã có Phòng đều báo lỗi rõ (không lộ mã tồn tại hay không).
- **FR-004**: Chủ phòng: mời, xóa thành viên, chuyển quyền cho thành viên khác, xóa Phòng (gõ tên); không rời được khi chưa chuyển quyền hoặc xóa Phòng; hộp xác nhận nêu hậu quả cho mọi thao tác nguy hiểm.
- **FR-005**: Công tắc Riêng tư | Phòng ở đầu Thực đơn tuần và Đi chợ (`?scope=room`); mỗi bên một thực đơn mỗi tuần; không có Phòng thì đưa tới `/meals/room`.
- **FR-006**: Thực đơn tuần và Danh sách đi chợ của Phòng: mọi thành viên xem và sửa như nhau, dùng lại toàn bộ chức năng Story 5.2, 5.3, 5.11; số người mặc định bằng số thành viên, sửa được.
- **FR-007**: Mục đi chợ của Phòng có "Để mình mua": nhận nguyên tử (một người thắng khi đồng thời), hiện tên người nhận; chỉ người nhận tick Đã mua hoặc Bỏ nhận; chủ phòng bỏ nhận thay được.
- **FR-008**: Thẻ calo thành viên ở tab Hôm nay/Ngày của thực đơn Phòng: tên và mức khuyến nghị (hoặc "Chưa đặt"); chỉ truy vấn trả con số `target_kcal`, không trả dữ liệu hồ sơ sức khỏe khác.
- **FR-009**: Thành viên rời hoặc bị xóa mất quyền ngay; dữ liệu Phòng ở lại; thực đơn, danh sách riêng tư của họ không đổi.
- **FR-010**: Mọi truy vấn và hành động của Phòng kiểm tư cách thành viên hiện tại qua một hàm kiểm quyền duy nhất; người ngoài, người đã rời, người bị xóa không đọc, ghi được.
- **FR-011**: Giao diện khớp mockup ở 390/768/1280 sáng tối, chữ 200% không cuộn ngang, bàn phím đủ, mục tiêu 44px, chuỗi ở `vi.ts`.

### Key Entities
- **Phòng** (`meal_rooms`: tên, chủ phòng, mã mời, hạn mã), **Thành viên Phòng** (`meal_room_members`).
- **Thực đơn tuần** và **Danh sách đi chợ** thêm `room_id` tùy chọn; **Mục đi chợ** thêm người nhận mua.

## Success Criteria
- **SC-001**: 0 trường hợp người ngoài Phòng, đã rời, bị xóa đọc hoặc ghi dữ liệu Phòng (test:db đủ vai trò).
- **SC-002**: Nhận mua đồng thời 10 lần cùng một mục chỉ có đúng một người thắng.
- **SC-003**: Không có dữ liệu hồ sơ sức khỏe nào ngoài `target_kcal` trả cho thành viên khác.

## Assumptions
- Tên hiển thị của thành viên lấy từ hồ sơ người dùng (FR-3).
- Chưa có thông báo đẩy khi mã, thành viên đổi; người dùng tải lại để thấy.
- Ngoài phạm vi: nhiều Phòng mỗi người, mời qua email, chat, phân quyền chi tiết, sao chép thực đơn Phòng về riêng tư khi rời, Dashboard.
