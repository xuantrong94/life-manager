Phiên 2026-11-23 (Spec Kit làm rõ, người dùng trả lời):
- Trạng thái FR trong features.md? → 4 trạng thái tính theo story: planned (chưa có task) · in-progress (có task mở, chưa task nào done) · partial (có task done nhưng còn task mở hoặc có story của FR chưa có task done) · active (mọi story của FR có task done và không còn task mở).
- Task quy trình/công cụ gắn vào đâu? → Thêm "Epic 0 — Quy trình và công cụ" vào epics.md.
- Tách mấy task? → 3 task: docs (P1), feat (P2), bug (P2).
- Số liệu cứng trong thuyết trình/hướng dẫn? → Bỏ thư mục docs/trinh-bay/ (người dùng sẽ yêu cầu dựng lại sau).
- Trường fr bắt buộc? → Bắt buộc với epic 1–6, được rỗng ở epic 0.
Đối chiếu trùng lặp (người dùng chốt):
- features.md 9 nhóm vs 42 FR → Mở rộng: đổi thành 42 dòng FR.
- Mục giữ chỗ registry sai → thêm loại type:, chuyển mục cấp file sang mod:, tách hàm tổng hợp theo feature với hậu tố @feature.
- Hàm tra cứu/đánh chỉ mục có sẵn → tái sử dụng và mở rộng, chỉ thêm parser mới.
- Nguồn luật duy nhất → constitution = luật, quy-trinh-task = quy trình.
