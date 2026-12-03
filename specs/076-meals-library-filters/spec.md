# Feature Specification: Thực đơn — Bộ lọc thư viện Công thức

**Feature Branch**: `076-meals-library-filters`

**Created**: 2026-12-03

**Status**: Draft (mockup đã duyệt, chờ mã phê duyệt)

## Clarifications

### Session 2026-12-03
- Q: Thêm bộ lọc nào? → A: Loại món, Công sức, Bảo quản
- Q: Kết hợp? → A: Chọn nhiều trong nhóm; giữa các nhóm, chữ tìm, thẻ và Của tôi cùng thỏa
- Q: Bố cục? → A: Nút "Bộ lọc" mở bảng lọc
- Q: Phạm vi? → A: Chỉ thư viện /meals
- Q: Dữ liệu, cách áp dụng, kiểm thử, trạng thái, truy cập, chữ, màu? → A: Đồng ý theo qa.md vòng 2 và 3
- Q: Story? → A: 5.14 mới

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lọc công thức theo thuộc tính (P1)
1. **Given** thư viện có công thức, **When** mở Bộ lọc, chọn Canh, Rau và Nhanh rồi Áp dụng, **Then** chỉ hiện món (Canh hoặc Rau) và Nhanh.
2. **Given** đang lọc, **When** bấm một chip đang lọc, **Then** giá trị đó được bỏ ngay.
3. **Given** link có bộ lọc, **When** mở lại hoặc bấm Back, **Then** danh sách khớp địa chỉ.

### Edge Cases
- Giá trị lạ hoặc lặp trên địa chỉ; đóng bảng mà chưa Áp dụng; không có kết quả; đang tải thêm khi đổi lọc; mất mạng.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Nút "Bộ lọc" cạnh ô tìm, hiện số giá trị đang chọn; dưới 640px chỉ còn icon và có nhãn truy cập.
- **FR-002**: Bảng lọc gồm ba nhóm Loại món (6), Công sức (3), Bảo quản (2), chọn nhiều; một nút chính Áp dụng và liên kết Bỏ chọn hết; đóng mà chưa Áp dụng thì không đổi gì.
- **FR-003**: Trong một nhóm là "hoặc"; giữa các nhóm, chữ tìm, thẻ và Của tôi là "và". Lọc ở máy chủ.
- **FR-004**: Lựa chọn nằm trên địa chỉ trang; giá trị lạ hoặc lặp bị bỏ; không lưu theo tài khoản.
- **FR-005**: Chip đang lọc nằm dưới hàng chip hiện có, bấm là bỏ ngay; "Xóa lọc" bỏ ba nhóm mới. "Tất cả" giữ nghĩa hiện nay (bỏ Của tôi và thẻ).
- **FR-006**: Đổi bộ lọc thì về trang đầu; "Xem thêm" giữ bộ lọc.
- **FR-007**: Không có kết quả thì "Xóa bộ lọc" xóa hết, kể cả chữ tìm, thẻ và Của tôi.
- **FR-008**: Giao diện theo `design/mockup-bo-loc-thu-vien.html`, sáng và tối, vùng chạm theo quy ước hiện hành, dùng được bằng bàn phím, Back đóng bảng.

## Success Criteria *(mandatory)*
- **SC-001**: Mọi tổ hợp lọc trả đúng tập công thức chưa xóa.
- **SC-002**: Không cuộn ngang ở 390px.

## Assumptions
- Không lọc theo thời gian, calo, nguyên liệu; không áp dụng cho bộ chọn món của thực đơn tuần.
- Không đổi dữ liệu, không migration.
