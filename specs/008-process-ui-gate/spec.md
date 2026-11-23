# Đặc tả: Story 0.5 — Cổng thiết kế UI, phỏng vấn đủ sâu và xác nhận kiểm chứng được

**Thư mục spec**: `specs/008-process-ui-gate`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Nháp, chờ người dùng gõ xác nhận trong chat
**Đầu vào**: người dùng báo lỗi quy trình sau feat-0010: không được phỏng vấn đủ sâu, mockup không được duyệt và không nằm rõ trong task, task vẫn được tạo; yêu cầu tạo task sửa quy trình trước.

## Clarifications

### Session 2026-11-23 (vòng 1)
- Q: Vá những lỗ hổng nào? → A: cổng thiết kế UI (mockup được duyệt), độ sâu phỏng vấn tối thiểu theo loại task, xác nhận kiểm chứng được, bắt buộc chạy skill chuyên môn khi task có UI (chọn cả bốn).
- Q: Nhận diện task giao diện? → A: cờ `--ui yes|no` bắt buộc khai báo; `validate.py` báo lệch.
- Q: Lưu mockup? → A: thư mục `design/<task-id>/` cạnh task + mục "Thiết kế giao diện" trong task.
- Q: Loại task? → A: `feat`, Story 0.5 mới trong Epic 0.

### Session 2026-11-23 (vòng 2)
- Q: Cơ chế xác nhận kiểm chứng được? → A: hook `UserPromptSubmit` ghi lại tin nhắn "duyệt <mã>" của người dùng; mã = hash nội dung nháp spec + mockup; đổi nội dung thì phải duyệt lại.
- Q: Độ sâu phỏng vấn? → A: `feat` ≥ 2 vòng, task có UI ≥ 3 vòng; mỗi loại task có danh sách chủ đề bắt buộc; qa.md ghi bảng chủ đề → câu hỏi → trả lời; thiếu chủ đề thì script chặn.
- Q: Cổng đóng task UI? → A: chỉ cần ảnh chụp thật (390/768/1280, sáng + tối) ghi vào report, không cần duyệt lại.
- Q: Quan hệ với feat-0010 và task refactor? → A: task refactor giao diện `blocked_by` task quy trình này; feat-0010 giữ `done`; không rà lại feat-0008/0009.

## Yêu cầu chức năng
- **FR-001**: `new_task.py` MUST có `--ui yes|no` bắt buộc; `ui: yes` MUST kèm thư mục thiết kế (mockup, bằng chứng chạy `ui-ux-pro-max`, prompt/asset nếu có) được sao vào `design/<task-id>/` và liên kết trong mục "Thiết kế giao diện" của task.
- **FR-002**: `new_task.py` MUST chỉ tạo task khi có bản ghi phê duyệt do hook ghi, khớp mã hash nội dung nháp; bỏ cờ `--confirmed-by-user` và đoạn xác nhận tự khai.
- **FR-003**: hook `UserPromptSubmit` MUST ghi tin nhắn "duyệt <mã>" nguyên văn vào file phê duyệt mà agent không được sửa (guard chặn Edit/Write/Bash chạm file đó).
- **FR-004**: `qa.md` MUST có bảng vòng → chủ đề → câu hỏi → trả lời; `new_task.py` MUST chặn khi thiếu số vòng (feat ≥ 2, UI ≥ 3) hoặc thiếu chủ đề bắt buộc (danh sách nằm trong docs, mỗi loại task riêng).
- **FR-005**: `close_task.py` MUST yêu cầu task `ui: yes` có ảnh chụp 390/768/1280 × sáng/tối trong `design/<task-id>/screens/` và nhắc tới trong report.
- **FR-006**: `validate.py` MUST cảnh báo khi task `ui: no` nhưng registry của task có route/component giao diện; task cũ thiếu trường `ui` được coi là legacy.
- **FR-007**: cập nhật hiến chương (thêm nguyên tắc, tăng phiên bản), `docs/quy-trinh-task.md`, mẫu task, skill `bmad-task`, agent `speckit-clarifier` và `bmad-task-orchestrator`; thêm Story 0.5 vào `epics.md`.

## Giả định và rủi ro
- Hook chỉ chặn được Edit/Write/Bash qua harness; người dùng tự sửa file thì không bị chặn (chấp nhận).
- Hook cần chạy được trong ứng dụng Claude desktop: kiểm bằng stdin mô phỏng và thử một tin nhắn thật.
- Không đổi mã `src/` nên registry không đổi.
