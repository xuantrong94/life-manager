# Feature Specification: Thực đơn — Công thức dùng chung

**Feature Branch**: `040-meal-recipes`

**Created**: 2026-11-30

**Status**: Draft

**Input**: Story 5.1 — Công thức (FR-34); yêu cầu thô: "làm 5.1 ngay"

## Clarifications

### Session 2026-11-30

- Q: Ai ẩn công thức rác? → A: Chưa làm ở 5.1
- Q: Trường nào bắt buộc? → A: Năm trường cốt lõi
- Q: Cách tìm? → A: Tên, thẻ và Của tôi
- Q: Link nguồn ở biểu mẫu tay? → A: Có, kèm chống trùng
- Q: Hiện người tạo? → A: Không
- Q: Xóa, Hoàn tác, bản sao, trùng tên và link? → A: Đồng ý cả bộ
- Q: Gợi ý gia vị? → A: Danh sách có sẵn
- Q: Kiểm thử? → A: Unit + DB + trình duyệt
- Q: Mockup và mặc định đi kèm? → A: Đạt cả bộ

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Thêm và xem Công thức (Priority: P1)
1. **Given** thư viện, **When** nhập đủ năm trường cốt lõi và Lưu, **Then** công thức hiện trong thư viện và có trang chi tiết.

### User Story 2 - Tìm trong thư viện chung (Priority: P1)
1. **Given** nhiều công thức, **When** gõ tên không dấu, chọn một thẻ hoặc "Của tôi", **Then** đúng tập kết quả.

### User Story 3 - Sửa, xóa, sao chép (Priority: P2)
1. **Given** công thức của tôi, **When** sửa hoặc xóa, **Then** cập nhật; xóa có Hoàn tác 6 giây.
2. **Given** công thức của người khác, **When** xem, **Then** chỉ có Tạo bản sao.

### Edge Cases
- Link đã có (kể cả khi hai người lưu cùng lúc): từ chối, dẫn tới công thức đã có.
- Hoàn tác khi link đã bị công thức khác dùng: khôi phục, bỏ link và báo.
- Mất mạng: chặn ghi. Đoán id công thức đã xóa: không tìm thấy.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Tạo công thức với tên món, số suất (1–100), ≥ 1 nguyên liệu, cách làm, loại món là bắt buộc; thời gian, thẻ, link tùy chọn; công sức mặc định Vừa; bảo quản mặc định theo loại món (canh, rau: Nên ăn ngay; còn lại: Để dành được).
- **FR-002**: Nguyên liệu có tên, số lượng và đơn vị, hoặc "vừa đủ"; loại chính hoặc gia vị, gợi ý theo danh sách có sẵn, sửa được.
- **FR-003**: Mọi người đã đăng nhập xem được công thức chưa xóa; không hiện người tạo.
- **FR-004**: Chỉ người tạo sửa, xóa, khôi phục.
- **FR-005**: Xóa mềm, Hoàn tác 6 giây.
- **FR-006**: Tạo bản sao mở biểu mẫu điền sẵn, không mang link, chỉ tạo khi Lưu.
- **FR-007**: Link nguồn chỉ nhận http/https, chống trùng sau chuẩn hóa; tên được trùng.
- **FR-008**: Tìm theo tên không phân biệt dấu; lọc một thẻ và "Của tôi", kết hợp được.
- **FR-009**: Trang chi tiết tách nguyên liệu chính và gia vị, hiện cách làm theo từng dòng.
- **FR-010**: Giới hạn: tên 80, 50 nguyên liệu, 10 thẻ.

## Success Criteria *(mandatory)*
- **SC-001**: Mọi trường còn đúng sau khi tải lại và sau Hoàn tác.
- **SC-002**: Tài khoản khác không sửa, xóa, khôi phục được, kể cả khi đoán id.
- **SC-003**: Dùng được ở 375px và chữ 200%, không cuộn ngang cả trang.

## Assumptions
- Ngoài phạm vi: kiểm duyệt/ẩn công thức rác, lấy từ link (5.7), calo (5.8), thực đơn (5.2).
