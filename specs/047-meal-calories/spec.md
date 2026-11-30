# Feature Specification: Thực đơn — Ước tính calo

**Feature Branch**: `047-meal-calories`

**Created**: 2026-11-30

**Status**: Draft

**Input**: Story 5.8 (FR-44): "làm 5.8"

## Clarifications

### Session 2026-11-30

- Q: Nguồn số calo? → A: Bảng thành phần thực phẩm Việt Nam (Viện Dinh dưỡng, 2007)
- Q: Calo ghi ở trang nguồn? → A: Chỉ tự tính
- Q: Nguyên liệu không nhận ra? → A: Người tạo chọn mục tương đương, không chọn thì không tính
- Q: Đơn vị đếm? → A: Bảng ước lượng gam sẵn, người tạo sửa được
- Q: Dữ liệu đưa vào app? → A: Nguyên liệu hay gặp, chỉ tên, kcal/100 g, tỷ lệ thải bỏ
- Q: Thải bỏ? → A: Có trừ
- Q: Thiếu dữ liệu? → A: Hiện số gần đúng; gia vị không tính, trừ dầu, mỡ, đường
- Q: Lưu gì? → A: Lựa chọn và gam nhập tay; calo tính khi xem
- Q: Hiện ở đâu? → A: Trang chi tiết và biểu mẫu
- Q: Kiểm thử? → A: Đối chiếu dữ liệu và test
- Q: Registry, mockup, quy ước đi kèm, bảng gam? → A: Đồng ý, đạt cả bộ, dùng bảng này

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Xem calo ước tính (Priority: P1)
1. **Given** công thức có nguyên liệu tính được, **When** mở trang chi tiết, **Then** thấy calo cả món, mỗi suất và cách tính từng dòng.

### User Story 2 - Biết phần còn thiếu (Priority: P1)
1. **Given** có nguyên liệu chưa tính được, **When** xem, **Then** thấy số gần đúng kèm tên và lý do; không dòng nào tính được thì không hiện số.

### User Story 3 - Người tạo chỉnh cách tính (Priority: P2)
1. **Given** biểu mẫu công thức, **When** chọn mục trong bảng, chọn không tính hoặc nhập số gam, **Then** lưu lại và trang chi tiết tính theo lựa chọn đó.

### Edge Cases
- Lượng "vừa đủ"; đơn vị chưa biết gam; tên chưa có trong bảng; gia vị; số gam sai.
- Đổi tên, số lượng, đơn vị sau khi nhập gam; công thức cũ chưa có lựa chọn; bản sao.
- Mục đã lưu không còn trong dữ liệu.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Calo một dòng = gam lúc mua × (1 − tỷ lệ thải bỏ) × kcal/100 g ÷ 100; mục không ghi thải bỏ thì không trừ. Không dùng calo của trang nguồn.
- **FR-002**: Đổi lượng ra gam: gam nhập tay; nếu không có thì g, kg (và cách viết khác của hai đơn vị này); ml, lít, muỗng canh (15 ml), muỗng cà phê (5 ml) theo khối lượng 1 ml của mục (mặc định 1); đơn vị đếm theo bảng ước lượng của mục.
- **FR-003**: Nguyên liệu được nhận theo tên đã chuẩn hóa, khớp đúng một tên trong danh sách của mục; ghép gần đúng được ghi "(gần đúng)". Lựa chọn của người tạo thắng tự nhận.
- **FR-004**: Gia vị chỉ được tính khi mục là dầu, mỡ, bơ, đường hoặc mật ong; gia vị khác bỏ qua và không bị liệt kê là thiếu. "Dầu, mỡ, bơ, đường, mật ong" ghi "vừa đủ" thì được liệt kê là chưa tính.
- **FR-005**: Dòng chưa tính được nêu lý do: "vừa đủ", chưa có trong bảng, chưa biết gam của đơn vị. Dòng người tạo chọn không tính cũng được liệt kê.
- **FR-006**: Trang chi tiết hiện thẻ "Calo ước tính" theo mockup: cả món và mỗi suất làm tròn đến 10 kcal, "Xem cách tính" hiện từng dòng làm tròn 1 kcal, ghi nguồn và ghi gam đơn vị đếm là ước lượng.
- **FR-007**: Biểu mẫu hiện trạng thái calo dưới mỗi dòng; "Đổi" cho chọn tự nhận, không tính hoặc một mục trong bảng, và nhập gam lúc mua của cả dòng (lớn hơn 0, không quá 100.000, được để trống). Đổi tên, số lượng, đơn vị hoặc "vừa đủ" thì xóa gam đã nhập.
- **FR-008**: Chỉ lưu mục người tạo chọn (hoặc không tính) và gam nhập tay, trong nguyên liệu của công thức; máy chủ từ chối mục không có trong bảng. Chỉ người tạo sửa được; bản sao giữ lựa chọn.
- **FR-009**: Hàm so tổng calo một ngày với mức khuyến nghị: mục tiêu 80%, đạt khi trong 90–110% mục tiêu; thiếu dữ liệu hoặc không có mức khuyến nghị thì không kết luận. Chưa có phần hiển thị.
- **FR-010**: Dữ liệu trong app gồm 181 mục theo review-table.md; kcal và thải bỏ khớp bản gốc; file gốc không vào repo.

## Success Criteria *(mandatory)*
- **SC-001**: Không mục nào lệch kcal hoặc thải bỏ so với bản gốc khi đối chiếu tự động.
- **SC-002**: Không công thức nào hiện số calo mà giấu việc còn dòng chưa tính (trừ gia vị được bỏ qua).
- **SC-003**: Công thức đã lưu trước đây mở được và được tính, không cần sửa dữ liệu.

## Assumptions
- Ngoài phạm vi: calo trong Thực đơn (5.2), hồ sơ sức khỏe (5.9), chất đạm, béo, bột đường, thêm nguyên liệu vào bảng từ giao diện.
- Chưa tìm thấy dòng cho phép hay cấm sao chép trong bản PDF; chỉ đưa vào app số liệu của 181 mục, có ghi nguồn.
