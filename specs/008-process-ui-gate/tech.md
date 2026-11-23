Phạm vi: scripts/work, .claude/settings.json, docs, mẫu task, skill, agent, hiến chương, epics.md; không đổi src/.
1. Thêm Story 0.5 vào epics.md (Epic 0).
2. Hiến chương: nguyên tắc VII "Không duyệt thiết kế thì không có task UI" và nguyên tắc "xác nhận chỉ hợp lệ khi do hook ghi"; version 1.2.0.
3. docs/phong-van-chu-de.md: chủ đề bắt buộc theo loại (feat, bug, docs; UI thêm: bố cục, trạng thái lỗi/rỗng/tải, truy cập, dark mode, asset/banner, nội dung chữ, phạm vi loại trừ), kèm khối JSON cho script.
4. scripts/work/approve_hook.py (UserPromptSubmit) ghi _bmad-output/implementation-artifacts/approvals/YYYY-MM.jsonl khi tin nhắn có "duyệt <mã 8 hex>"; .claude/settings.json thêm hook UserPromptSubmit và matcher Bash cho guard.
5. guard.py: chặn Edit/Write/MultiEdit và Bash chạm thư mục approvals.
6. new_task.py: bắt buộc --ui yes|no; --prepare in mã hash + tóm tắt thiếu gì; kiểm số vòng + chủ đề trong qa.md; với ui yes: kiểm design dir (mockup, ui-ux-pro-max.md không rỗng), sao vào design/<id>/; kiểm bản ghi phê duyệt khớp mã; bỏ --confirmed-by-user và --confirmation tự khai (đọc từ bản ghi).
7. Mẫu task: mục "Thiết kế giao diện" (ui, đường dẫn, mã duyệt, nguyên văn duyệt) và trường frontmatter ui.
8. close_task.py: task ui yes cần screens/ đủ 390/768/1280 × sáng/tối và nhắc trong report.
9. validate.py: cảnh báo ui no nhưng có route/component giao diện; legacy khi thiếu trường ui.
10. Cập nhật docs/quy-trinh-task.md, skill bmad-task, agents/speckit-clarifier.md, agents/bmad-task-orchestrator.md.
11. test_workflow.py: ca tạo thiếu duyệt/thiếu chủ đề/thiếu thiết kế/UI thiếu ảnh chụp; chạy xanh; kiểm hook bằng stdin mô phỏng.
Không làm: duyệt lại feat-0008/0009/0010; cổng duyệt lại sau khi code; thay đổi src/.
