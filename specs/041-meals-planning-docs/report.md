Đã làm: sửa PRD (FR-2, FR-34…36 viết lại, thêm FR-43…48, UJ-4, thuật ngữ, phi mục tiêu, NFR-3, FR-5/41/42), epics.md (Story 0.7, Epic 5, 5.7…5.12, thứ tự làm, chờ quyết, bảng phủ), ARCHITECTURE-SPINE (AD-1 ba loại dữ liệu, AD-11), hiến chương 1.4.0, data-model, EXPERIENCE; features.md sinh lại (48 FR).

Kiểm thử: validate.py và registry.py check đạt; git status không có thay đổi ở src, drizzle, package.json. test_workflow.py lỗi 2/34 (test_scoped_rules, test_type_and_scoped_ids, vướng fn:getMonthSummary trong registry thật), tái hiện y hệt trên bản HEAD tách riêng. Đối chiếu từ khóa các quyết định trong mục 6 với PRD/epics.

Bổ sung ngoài mục 6 (cần người dùng biết): quy tắc quyền đọc công thức đã ẩn khi còn trong Thực đơn, giữ công thức khi xóa tài khoản (AD-1); chặn SSRF, coi nội dung ngoài là không tin cậy (AD-11); các cột dự kiến trong data-model; phạm vi xuất dữ liệu phần Thực đơn (FR-42) theo đề xuất ở mục 4.

Lệch kế hoạch: Story 0.7 được thêm trước khi tạo task vì script cần story có sẵn. Rà soát do agent tự làm, không dùng bmad-code-review nhiều reviewer.

Việc còn lại: AGENTS.md và docs/project-state/locations.md còn ghi "AD-1…10" (ngoài danh sách file được duyệt); brief và DESIGN.md không đổi; các điểm chờ quyết ở Epic 5.
