# Feature Specification: Chọn một — tabs, lưới có icon, dropdown

**Feature Branch**: `043-segmented-tabs`

**Created**: 2026-11-30

**Status**: Draft

**Input**: dùng Tabs của shadcn cho các nhóm chọn một, toàn app

## Clarifications

### Session 2026-11-30

- Q: Áp cho đâu? → A: Toàn bộ app, chỉ nhóm chọn một có danh sách cố định
- Q: Màu active? → A: Khung shadcn, active xanh
- Q: Bàn phím? → A: Đúng ngữ nghĩa
- Q: Màn nhỏ? → A: 2-3 mục không tràn: tabs; 3-4 mục tràn: grid tabs có icon; từ 5 mục: dropdown có nhãn (thay cho trả lời "Tab cuộn, form xuống dòng" trước đó)
- Q: Kiểm thử? → A: Toàn bộ + trình duyệt
- Q: Mockup, cách hiểu thêm và ngoại lệ khoảng cách 4px? → A: Đạt cả bộ

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Chọn một nhìn thấy đủ trên điện thoại (Priority: P1)
1. **Given** màn 375px, **When** mở nhóm chọn một, **Then** không phải cuộn ngang: nhóm hiện dạng tabs, lưới hoặc dropdown theo quy tắc.

### User Story 2 - Thao tác cũ vẫn chạy (Priority: P1)
1. **Given** biểu mẫu hoặc thanh chuyển trang đã đổi, **When** chọn, **Then** kết quả lưu và URL như trước.

### Edge Cases
- Chữ 200% hoặc khung rất hẹp: nhóm 2-4 mục thành lưới, hẹp quá thì một cột; nhãn trong lưới được xuống dòng.
- Nhóm bị khóa, mất mạng, có lỗi, chưa chọn gì.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Bố cục: dưới 768px, từ 5 mục là dropdown; 2-4 mục là tabs nếu vừa một hàng, ngược lại là lưới có icon. Từ 768px, vừa một hàng thì tabs với mọi số mục, không vừa thì theo quy tắc trên.
- **FR-002**: Mục chọn nền accent đặc, chữ on-accent; không ✓ trong tabs và lưới, không đổi độ đậm. Dropdown đóng hiện giá trị đang chọn và có nhãn; mục đang chọn trong danh sách có dấu chọn.
- **FR-003**: Nhóm chuyển trang là link có aria-current; lựa chọn trong biểu mẫu là radio (Tab vào một lần, phím mũi tên đổi); dropdown dùng được bằng bàn phím.
- **FR-004**: Giữ khóa, chặn khi mất mạng, lỗi dưới nhóm và liên kết từ khối tóm tắt lỗi.
- **FR-005**: Dữ liệu lưu, giá trị mặc định và URL không đổi.
- **FR-006**: Nhóm từ danh sách người dùng tự thêm, chọn nhiều, bật/tắt, gợi ý, chọn màu và biểu tượng giữ nguyên.
- **FR-007**: DESIGN.md, EXPERIENCE.md và khung chờ khớp giao diện mới.

## Success Criteria *(mandatory)*
- **SC-001**: Ở 375px và chữ 200%, không nhóm nào làm trang cuộn ngang.
- **SC-002**: Mọi test hiện có đạt; mỗi nhóm đã đổi chọn được bằng chuột và bàn phím trên trình duyệt.

## Assumptions
- Màn "Nhập tay | Lấy từ link" thuộc Story 5.7.
