# Feature Specification: Danh sách đi chợ

**Feature Branch**: `054-meal-shopping-list`

**Created**: 2026-12-02

**Status**: Draft

**Input**: Story 5.3 (FR-36): "đã hoàn thành và commit, task tiếp theo"

## Clarifications

### Session 2026-12-02

- Q: Gắn với gì, sinh khi nào? → A: Danh sách theo khoảng ngày chọn (tối đa 14 ngày), sinh từ bữa thuộc tuần đã duyệt; bữa của tuần còn Bản nháp bị bỏ qua và báo
- Q: Buổi đi chợ trên Lịch? → A: Không có ngày, chỉ có danh sách; phần "Buổi đi chợ" của FR-11 để sau (lệch epic, sửa epics)
- Q: Đơn vị? → A: Đổi g↔kg, ml↔l rồi gộp; đơn vị đếm giữ nguyên, làm tròn lên số nguyên
- Q: Nguyên liệu có sẵn? → A: Không có kho nhà; chỉ tick Đã mua và xóa dòng
- Q: Tự cập nhật? → A: Không; nút "Cập nhật từ thực đơn", giữ mục thêm tay và đã mua, hiện "còn thiếu" khi lượng tăng, hỏi trước khi xóa dòng không còn trong thực đơn
- Q: Món dùng chung, Công thức đã xóa? → A: Tính một lần cho cặp; món đã xóa bị bỏ và báo
- Q: Bố cục, quản lý, trạng thái, chia sẻ? → A: Danh sách phẳng nhóm Cần mua / Đã mua; trang /meals/shopping liệt kê tối đa 10 danh sách; rỗng có CTA, cảnh báo dạng khung ghi chú; có Sao chép dạng chữ
- Q: Quy tắc tính, tái sử dụng? → A: Theo epic + gộp tên bỏ dấu chữ thường; dùng lại hết, chỉ thêm hàm gộp và bảng
- Q: Icon phân loại? → A: Người dùng tự tạo icon từ prompt agent cung cấp; đã nhận 6 tệp SVG (fill currentColor, 24×24) lưu ở `design/icons/`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tạo danh sách từ thực đơn (Priority: P1)
1. **Given** có Thực đơn tuần đã duyệt, **When** bấm "Tạo danh sách", chọn từ ngày – đến ngày (tối đa 14 ngày) rồi xác nhận, **Then** có danh sách gồm nguyên liệu chính của các bữa trong khoảng, nhân theo số suất, gộp theo tên và đơn vị.
2. **Given** "700 g" và "0,5 kg" thịt ba chỉ, **Then** gộp thành "1,2 kg"; "2 quả" và "1 quả" trứng thành "3 quả"; "vừa đủ" không có số và bị nuốt nếu cùng tên đã có số.
3. **Given** khoảng có bữa thuộc tuần chưa duyệt, **Then** các bữa đó bị bỏ qua và có khung ghi chú nêu số bữa.

### User Story 2 - Đi chợ và sửa tay (Priority: P1)
1. **When** tick một dòng, **Then** dòng chuyển sang nhóm "Đã mua"; bỏ tick trả về "Cần mua".
2. **When** thêm, sửa lượng hoặc xóa một dòng, **Then** thay đổi được lưu; dòng thêm tay có nhãn "Thêm tay".
3. **When** bấm "Sao chép", **Then** các dòng Cần mua được chép thành chữ.

### User Story 3 - Cập nhật khi thực đơn đổi (Priority: P1)
1. **When** bấm "Cập nhật từ thực đơn", **Then** tính lại; mục thêm tay và đã mua giữ nguyên; dòng đã mua mà lượng tăng hiện "Còn thiếu 300 g".
2. **Given** dòng tự sinh không còn trong thực đơn, **Then** hỏi trước khi xóa.

### Edge Cases
- Khoảng không có bữa của tuần đã duyệt: báo rõ, không tạo danh sách rỗng.
- Công thức đã xóa: bỏ qua và báo "N món đã xóa, chưa tính".
- Đã có 10 danh sách: không tạo thêm, nhắc xóa bớt.
- Món dùng chung hai bữa chỉ tính một lần.
- Đơn vị khác nhóm (g với quả) không gộp, thành dòng riêng.
- Hai thiết bị cùng sửa: ghi theo `user_id`, khóa theo danh sách khi cập nhật.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Trang `/meals/shopping` liệt kê tối đa 10 danh sách (tên, khoảng ngày, tiến độ "x/y đã mua"); mở, đổi tên, xóa (Hoàn tác 6 giây); lối vào từ Thực đơn tuần và trang Thực đơn.
- **FR-002**: Tạo danh sách chọn từ ngày – đến ngày, tối đa 14 ngày; chỉ lấy bữa thuộc tuần đã duyệt; nêu số bữa bị bỏ qua do tuần chưa duyệt.
- **FR-003**: Chỉ nguyên liệu chính, không gia vị; nhân lượng = số suất cần nấu ÷ số suất Công thức; món dùng chung (cùng công thức và cook_group) tính một lần; Công thức đã xóa bị bỏ và báo.
- **FR-004**: Gộp theo (tên chuẩn hóa bỏ dấu chữ thường, đơn vị); g↔kg, ml↔l quy về gốc rồi hiển thị đẹp; đơn vị đếm làm tròn lên số nguyên; "vừa đủ" không có số và bị nuốt nếu cùng tên đã có số; đơn vị khác nhóm không gộp.
- **FR-005**: Hàm gộp, nhân, đổi đơn vị, làm tròn, phân nhóm là hàm thuần có Vitest (AD-6).
- **FR-006**: Mỗi dòng thuộc một nhóm (Rau củ, Thịt, Cá và hải sản, Trứng và sữa, Gạo bột đậu, Khác) suy từ bảng từ khóa; danh sách Cần mua sắp theo nhóm, mỗi nhóm có icon kèm chữ; dòng thêm tay chọn được nhóm.
- **FR-007**: Tick Đã mua, thêm, sửa lượng và đơn vị, xóa dòng; dòng thêm tay có nhãn.
- **FR-008**: "Cập nhật từ thực đơn" tính lại; giữ mục thêm tay và đã mua; dòng đã mua mà lượng tăng hiện "Còn thiếu"; dòng tự sinh không còn trong thực đơn hỏi trước khi xóa.
- **FR-009**: "Sao chép" các dòng Cần mua thành văn bản.
- **FR-010**: Trạng thái: rỗng (chưa có tuần duyệt) mời duyệt Thực đơn tuần; skeleton khi tải; lỗi có Thử lại; cảnh báo (bữa bị bỏ, món đã xóa) dạng khung ghi chú ở đầu danh sách.
- **FR-011**: Mọi truy vấn theo `user_id`; A không xem, sửa được danh sách của B.
- **FR-012**: Khớp mockup ở 390/768/1280 sáng tối, chữ 200% không cuộn ngang, bàn phím đủ, mục tiêu 44px, đã mua có chữ không chỉ màu, chuỗi ở `vi.ts`.

### Key Entities
- **Danh sách đi chợ** (`meal_shopping_lists`: tên, từ ngày, đến ngày).
- **Mục đi chợ** (`meal_shopping_items`: tên, tên chuẩn hóa, lượng, đơn vị, nhóm, nguồn tự sinh/thêm tay, đã mua, lượng lúc đã mua).

## Success Criteria
- **SC-001**: Tạo danh sách cho 14 ngày dưới 3 giây.
- **SC-002**: Cập nhật từ thực đơn không làm mất mục thêm tay hay trạng thái đã mua.
- **SC-003**: Người dùng A không đọc, ghi được danh sách của B.

## Assumptions
- Phân nhóm bằng bảng từ khóa trong code; chưa khớp thì nhóm Khác.
- Icon do người dùng cung cấp (xem `design/icon-prompts.md`), 6 tệp SVG đã có ở `design/icons/`; task chép vào `public/icons/shopping/<nhóm>.svg`.
- Ngoài phạm vi: Buổi đi chợ trên Lịch (FR-11), kho nhà, chia sẻ qua Phòng (5.12), giá tiền.
