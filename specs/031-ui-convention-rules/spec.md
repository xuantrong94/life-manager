# Feature Specification: Quy ước giao diện trong rule dự án

**Feature Branch**: `031-ui-convention-rules`

**Created**: 2026-11-26

**Status**: Draft

**Input**: User description: "tôi đã thêm một vài lưu ý ở temp/comments.md hãy tư vấn sắp xếp vào các rule hoặc quy định dự án" · "Nền accent đặc" · "Bắt đầu làm rõ"

## Clarifications

### Session 2026-11-26

- Q: Tab/chip active hiển thị thế nào? → A: Nền accent đặc.
- Q: Bản chính của rule ghi ở đâu? → A: Chia theo loại: shadcn và class gốc vào AD-10 (ARCHITECTURE-SPINE); active, nowrap, skeleton vào DESIGN.md và EXPERIENCE.md; hiến chương (lên 1.3.0) và MASTER.md dẫn lại.
- Q: Quy ước viết cho ai? → A: Người dùng và agent: câu ngắn, kiểm được, có ngoại lệ và ví dụ ngắn.
- Q: Phạm vi ngoài ghi rule? → A: Thêm cấu hình agent (bmad-build.toml, bmad-code-review.toml, checklist MASTER.md); kiểm tự động trong validate.py để task sau.
- Q: Class gốc áp dụng cho component nào? → A: Component mới và khi sửa.
- Q: Rule shadcn chặt tới đâu? → A: Bắt buộc, có ngoại lệ (chi tiết ở FR-008).
- Q: TabBar và SideNav? → A: Chỉ đổi màu: TabBar đổi màu chữ và icon sang accent; SideNav giữ nền nhạt; không đổi font-weight.
- Q: Chấm màu trên chip active? → A: Thêm vòng viền on-accent, không đổi kích thước chiếm chỗ.
- Q: Gắn story nào? → A: Story mới 0.6.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Rule có một nơi chính và không mâu thuẫn (Priority: P1)

Người làm giao diện (người hoặc agent) tra được 5 quy ước: dùng shadcn, class gốc trùng tên component, trạng thái active của tab/chip, chữ tab/chip/nút không xuống dòng, skeleton giống giao diện đã tải xong.

**Why this priority**: không có rule rõ thì lỗi tiếp tục lặp lại ở các màn hình mới.

**Independent Test**: với mỗi quy ước, chỉ ra được đúng một nơi ghi đầy đủ; các nơi khác dẫn tới nơi đó và không nói trái.

**Acceptance Scenarios**:

1. **Given** tài liệu đã cập nhật, **When** tra quy ước tab/chip active, **Then** thấy: nền `accent` đặc, chữ `on-accent`, không ✓, không đổi font-weight.
2. **Given** tài liệu đã cập nhật, **When** tra việc xuống dòng, **Then** tab/chip/nút không xuống dòng và không còn câu nào cho phép ngược lại cho ba thành phần này.

### User Story 2 - Agent được nạp rule khi làm và khi rà soát (Priority: P2)

Agent lập trình và agent rà soát nhận được 5 quy ước mà người dùng không phải nhắc lại.

**Why this priority**: rule không được nạp thì không có tác dụng.

**Independent Test**: kiểm cấu hình nạp ngữ cảnh và danh mục kiểm trước khi bàn giao.

**Acceptance Scenarios**:

1. **Given** cấu hình đã cập nhật, **When** agent bắt đầu một task giao diện, **Then** nguồn chứa 5 quy ước nằm trong ngữ cảnh bắt buộc đọc.

### Edge Cases

- Thành phần không có tương đương trong shadcn, hoặc ô nhập ẩn: cần ngoại lệ ghi rõ.
- Component có gốc là component khác hoặc không render phần tử nào.
- Nhãn quá dài ở màn hình 375px hoặc khi phóng chữ 200%.
- Chấm màu trong chip bị chìm trên nền `accent`.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Tài liệu MUST ghi cả 5 quy ước bằng tiếng Việt, mỗi quy ước có một nơi chính.
- **FR-002**: Tab/chip active MUST dùng nền `accent` đặc, chữ `on-accent`; không thêm ✓, không đổi font-weight.
- **FR-003**: Tài liệu MUST NOT còn câu trái với quy ước mới.
- **FR-004**: Quy ước MUST được nạp cho agent lập trình và có trong danh mục rà soát.
- **FR-005**: Sửa hiến chương MUST có người dùng đồng ý, ghi nhật ký và tăng phiên bản.
- **FR-006**: Task MUST NOT sửa mã nguồn sản phẩm.
- **FR-007**: TabBar MUST chỉ đổi màu chữ và icon, SideNav MUST giữ nền nhạt, cả hai không đổi font-weight; chấm màu trên chip active MUST có viền `on-accent` không chiếm thêm chỗ.
- **FR-008**: shadcn là bắt buộc; ngoại lệ: ô nhập ẩn, bên trong component nền, trường hợp shadcn không đáp ứng (ghi lý do trong task); tab điều hướng bằng URL dùng liên kết với kiểu shadcn.
- **FR-009**: Class gốc trùng tên component MUST áp dụng cho component mới và component được sửa.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 5/5 quy ước tra được ở nơi chính.
- **SC-002**: 0 câu trái nhau giữa các tài liệu nguồn.
- **SC-003**: Kiểm tra quy trình của dự án chạy xanh sau khi sửa.

## Assumptions

- Sửa mã hiện có cho khớp rule là các task riêng về sau.
- `temp/comments.md` là ghi chú nguồn, không phải nơi lưu rule lâu dài.
