# Feature Specification: Thực đơn — nhận đúng cách viết đơn vị thìa, muỗng

**Feature Branch**: `048-spoon-unit-spelling`

**Created**: 2026-11-30

**Status**: Draft

**Input**: "thìa canh và thìa cafe là 2 đơn vị khác nhau."

## Clarifications

### Session 2026-11-30

- Q: Lỗi cần sửa? → A: "cafe" bị đọc sai; thìa/muỗng cà phê (5 ml) khác thìa/muỗng canh (15 ml)
- Q: Cách viết cần nhận thêm? → A: cafe, café, cà fê, cafê, ca phe, cf, cfe; thìa súp, muỗng súp
- Q: Lấy từ link ghi đơn vị thế nào? → A: Dạng chuẩn; "súp" đổi thành "canh"; giữ chữ thìa hoặc muỗng
- Q: Người dùng gõ tay? → A: Giữ chữ đã gõ, tính calo vẫn hiểu
- Q: Dữ liệu đã lưu sai? → A: Không sửa dữ liệu
- Q: Cách sửa? → A: Một bảng cách viết dùng chung trong logic.ts
- Q: Kiểm thử? → A: Vitest

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lấy từ link đọc đúng đơn vị (Priority: P1)
1. **Given** dòng "2 thìa cafe đường", **When** app tách dòng, **Then** số 2, đơn vị "thìa cà phê", tên "đường".

### User Story 2 - Tính calo hiểu cách viết khác (Priority: P1)
1. **Given** dầu ăn ghi 1 "muỗng cafe", **When** tính calo, **Then** đổi theo 5 ml; "muỗng súp" đổi theo 15 ml.

### Edge Cases
- "muỗng" hoặc "thìa" đứng một mình vẫn chưa biết dung tích.
- Chữ chỉ giống đầu một cách viết (ví dụ "thìa cfx") không được nhận thành thìa cà phê.
- Chữ hoa, khoảng trắng thừa, Unicode tổ hợp.
- Dòng tên đứng trước ("Đường 2 muỗng cf").

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Sau "thìa" hoặc "muỗng", các chữ "cà phê", "cafe", "café", "cà fê", "cafê", "ca phe", "cf", "cfe" là thìa/muỗng cà phê (5 ml); "canh", "súp" là thìa/muỗng canh (15 ml). Không phân biệt hoa thường.
- **FR-002**: Khi tách dòng lấy từ link, đơn vị được ghi dạng chuẩn: "thìa cà phê", "muỗng cà phê", "thìa canh", "muỗng canh"; giữ chữ thìa hoặc muỗng của nguồn; phần tên không còn dính chữ chỉ cỡ thìa.
- **FR-003**: Tính calo nhận mọi cách viết ở FR-001 mà không đổi chữ đã lưu.
- **FR-004**: Tách dòng và tính calo dùng chung một bảng cách viết.
- **FR-005**: Không đổi cách đọc "muỗng", "thìa" đứng một mình và các đơn vị khác; không sửa dữ liệu đã lưu.

## Success Criteria *(mandatory)*
- **SC-001**: Cả 8 cách viết cỡ cà phê và 2 cách viết cỡ canh cho kết quả đúng với cả thìa lẫn muỗng, ở tách dòng và đổi ra gam.
- **SC-002**: Test hiện có vẫn đạt.

## Assumptions
- Ngoài phạm vi: cách viết không dấu của chữ thìa, muỗng; dung tích cho "thìa", "muỗng" đứng một mình; đổi chữ người dùng gõ tay; danh sách gợi ý đơn vị trong biểu mẫu.
