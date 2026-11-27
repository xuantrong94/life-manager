# Feature Specification: Hook phê duyệt chỉ nhận lời duyệt do người dùng gõ

**Created**: 2026-11-26 · **Status**: Draft

**Input**: User description: "Lập task bug" (siết hook phê duyệt)

## Clarifications

### Session 2026-11-26

- Q: Tái hiện? → A: Đúng như mô tả: tin liên phiên và thông báo tự động có mã bị ghi thành lời duyệt.
- Q: Phân biệt nguồn tin? → A: Chỉ nhận dòng riêng ngoài thẻ hệ thống; dùng thêm nhãn nguồn nếu kiểm được.
- Q: Dữ liệu cũ? → A: Rà soát, chỉ báo cáo.
- Q: Kiểm thử? → A: Test mẫu tin và thử thật; không sửa 2 test registry lỗi sẵn.
- Q: Siết cùng dòng? → A: Đồng ý.
- Q: Bản ghi đã lưu? → A: Lọc cả khi đọc.
- Q: Tin không có thẻ? → A: Khảo sát nhãn nguồn; không dùng được thì ghi giới hạn.

## User Scenarios & Testing

### User Story 1 - Chỉ lời duyệt của người dùng có hiệu lực (Priority: P1)

**Independent Test**: đưa từng loại tin vào hook rồi tạo task.

1. **Given** tin liên phiên, tin agent, thông báo tác vụ hoặc thông báo hệ thống chứa mã, **When** hook chạy, **Then** không ghi bản duyệt.
2. **Given** người dùng gõ một dòng chỉ gồm lời duyệt (có thể kèm dòng khác), **When** hook chạy, **Then** ghi bản duyệt.
3. **Given** file đã có bản ghi không hợp lệ, **When** tạo task, **Then** bản đó bị bỏ qua và mục xác nhận trích tin hợp lệ.

### Edge Cases

- Thông báo hệ thống đi kèm trước lời người dùng gõ trong cùng một tin.
- Nội dung trích dẫn bên trong thông báo chứa thẻ đóng giả rồi tới dòng duyệt.
- Mã nằm trong câu văn hoặc đoạn trích.

## Requirements

- **FR-001**: Hook MUST NOT ghi khi tin có thẻ cross-session-message, agent-message, task-notification, side-sessions-event, ci-monitor-event hoặc dấu "[SYSTEM NOTIFICATION - NOT USER INPUT]".
- **FR-002**: Với tin khác, hook MUST bỏ các khối system-reminder rồi chỉ nhận dòng gồm đúng "duyệt <mã>" (không phân biệt hoa thường, cho khoảng trắng và dấu chấm cuối, chấp nhận "duyet").
- **FR-003**: Khi tạo task, bản ghi đã lưu MUST qua cùng quy tắc; lấy bản hợp lệ mới nhất.
- **FR-004**: Task MUST khảo sát dữ liệu hook nhận được; chỉ dùng nhãn nguồn nếu đọc được tin cậy, nếu không MUST ghi giới hạn vào docs/quy-trinh-task.md.
- **FR-005**: Task MUST đối chiếu bản ghi với các task đã tạo và báo cáo; MUST NOT sửa file phê duyệt hay task cũ.

## Success Criteria

- **SC-001**: 100% mẫu tin không phải người gõ trong test không tạo được bản duyệt hợp lệ.
- **SC-002**: Người dùng gõ mã thử trong chat vẫn được hook thật ghi nhận.

## Assumptions

- Hai test registry đang lỗi (test_scoped_rules, test_type_and_scoped_ids) có sẵn trước task, ngoài phạm vi.
