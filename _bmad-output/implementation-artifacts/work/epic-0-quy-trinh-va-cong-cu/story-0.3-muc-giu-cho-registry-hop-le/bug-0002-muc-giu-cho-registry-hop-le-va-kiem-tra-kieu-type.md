---
id: bug-0002
type: bug
epic: "0"
story: "0.3"
title: "Mục giữ chỗ registry hợp lệ và kiểm tra kiểu type"
description: "Sửa mục giữ chỗ sai (id gạch ngang, kiểu type, đường dẫn mẫu) và cho registry.py hỗ trợ loại type: và hậu tố @feature."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: [docs-0001]
blocked_reason: ""
related: [docs-0001:follows]
created: 2026-11-23 10:55
closed: 2026-11-23 11:00
closed_by: agent
speckit_dir: specs/001-cleanup-process-task-lookup
---

# bug-0002 — Mục giữ chỗ registry hợp lệ và kiểm tra kiểu type

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Sửa mục giữ chỗ sai (id gạch ngang, kiểu type, đường dẫn mẫu) và cho registry.py hỗ trợ loại type: và hậu tố @feature.

## 2. Yêu cầu thô
Làm P1+P2 qua task (P2: sửa các id giữ chỗ lỗi trong registry — id có dấu gạch ngang, const:aggregate-types, listCalendarItems/listTodoItems/getSummary trỏ đường dẫn mẫu — và registry.py check xử lý đúng mục kiểu type).

## 3. Làm rõ (phỏng vấn của Spec Kit)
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

## 4. Phân tích và gợi ý
Phân tích và gợi ý (Spec Kit làm rõ; phân tích viết trực tiếp, chưa chạy speckit-plan/tasks/analyze riêng):
1. Thứ tự: docs → bug → feat. Task docs tạo Epic 0 trong epics.md nên phải dùng --allow-unknown-story đúng một lần; hai task sau tạo sau khi story 0.2, 0.3 đã có.
2. Rủi ro không có git: gỡ docs/trinh-bay/ không khôi phục được. Giảm thiểu: chuyển (mv) sang thư mục tạm của phiên thay vì xóa hẳn, báo rõ đường dẫn; người dùng đã chủ động yêu cầu gỡ.
3. AGENTS.md là file duy nhất agent tự nạp: khi rút gọn phải giữ mỗi luật một dòng cộng link, không để agent mất luật.
4. Tách theo loại giữ đúng "mỗi task một loại"; bug và feat cùng sửa registry.py nên không chạy song song (luật 1 task in-progress đã bảo đảm).
5. features.md 42 dòng do script sinh, không ghi tay; kiểm lệch so với PRD, epics.md và task. Trạng thái in-progress/partial là trạng thái mới của riêng loại feat, cần mở rộng tập trạng thái hợp lệ.
6. Dòng registry suy ra từ task (loại feat) không phải khai báo trong mục 10 của từng task, nếu không mọi task có fr sẽ bị bắt lỗi "chưa khai báo".
7. Task cũ không có trường fr (hiện chưa có task nào): coi là fr rỗng; chỉ epic 1–6 bị bắt buộc.
8. Hậu tố @feature: tên trước @ là tên export; cho phép cùng tên ở file khác nhưng không cho trùng (tên, file); mục gần giống vẫn cần --distinct-reason.
9. AD liên quan: AD-5 (hàm tổng hợp theo feature), AD-6 (logic thuần) — không đổi; không đụng src/ vì chưa tồn tại.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| const:aggregate-types | type:CalendarItem, type:TodoItem | giống: cùng mô tả kiểu mục gộp ở src/lib/aggregate-types.ts; khác: kiểu không phải hằng | cao | Mở rộng | thêm loại type: rồi gỡ mục sai loại | Thêm loại type:, mod: cho file, hậu tố @feature (Recommended) |
| fn:dates-module, fn:calendar-logic, fn:finance-logic, fn:habits-logic, fn:meals-logic | mod:lib-dates, mod:calendar-logic, mod:finance-logic, mod:habits-logic, mod:meals-logic | giống: giữ chỗ tên file logic; khác: mô tả cả file, không phải hàm | cao | Mở rộng | chuyển sang loại mod: cho khớp bản chất, hàm cụ thể đăng ký sau khi có code | Thêm loại type:, mod: cho file, hậu tố @feature (Recommended) |
| const:default-timezone | const:DEFAULT_TIMEZONE | giống: cùng giữ chỗ múi giờ mặc định; khác: id phải là tên export hợp lệ | trung bình | Mở rộng | đổi id gạch ngang thành tên hợp lệ | Thêm loại type:, mod: cho file, hậu tố @feature (Recommended) |
| fn:listCalendarItems, fn:listTodoItems, fn:getSummary | 9 mục theo feature nguồn (listCalendarItems@finance/habits/meals, listTodoItems@finance/habits, getSummary@finance/habits/meals/notes) | giống: cùng hàm theo AD-5; khác: mỗi feature một file, một mục | cao | Mở rộng | AD-5 yêu cầu mỗi feature nguồn tự xuất hàm; một mục với đường dẫn mẫu không bao giờ qua kiểm tra | Thêm loại type:, mod: cho file, hậu tố @feature (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Vị trí chuẩn: scripts/work/registry.py (công cụ quy trình); dữ liệu: docs/project-state/*.md chỉ qua registry.py.
Tái sử dụng: registry.py (FILES, STATUS, add/remove, scan_src, check), test_workflow.py (lớp Registry).
Thay đổi:
1. Thêm loại `type:` (ghi ở constants.md; nhãn "Kiểu dùng chung"); check xác minh mục active `type:` còn export `type|interface <Tên>`; không bắt buộc đăng ký mọi type được export.
2. Id có hậu tố `@<feature>`: tên trước @ là tên export; khi kiểm tra, khớp theo (tên, file); `add` cho phép cùng tên ở file khác nếu id có @; trùng (tên, file) vẫn bị từ chối; mục gần giống vẫn cần --distinct-reason.
3. Mục planned không bị check đòi export; mục planned có id không hợp lệ cho loại fn/const/cmp/act bị `check` cảnh báo (để không chuyển nhầm).
4. Dữ liệu registry: gỡ (remove) 10 mục sai, thêm 17 mục đúng (liệt kê ở mục 10), dùng registry.py add --status planned / remove.
5. Bổ sung test cho: type active, hậu tố @, promote planned → active với id mới, check xanh với mã giả.
Không đụng src/ (chưa có). Không đổi định dạng các loại hiện có.

## 7. Xác nhận của người dùng
Xác nhận, tạo 3 task (Recommended) — người dùng, 2026-11-23, sau khi Spec Kit hỏi 5 câu làm rõ và 4 điểm trùng lặp

## 8. Phạm vi và tiêu chí chấp nhận
- Mọi mục planned có id hợp lệ cho loại của nó; không còn mục nào có id gạch ngang ở loại fn/const, hay đường dẫn chứa <khu-vực>.
- Với mã giả có đủ export, chuyển từng mục planned mới sang active và registry.py check xanh.
- Mục type: active được kiểm tra đúng (có export type/interface; mất export thì báo lỗi).
- Cùng tên hàm ở hai feature khác nhau đăng ký được nhờ hậu tố @feature; trùng (tên, file) bị từ chối.
- test_workflow.py và validate.py xanh.

## 9. Checklist
- [x] Thêm loại type: vào registry.py (FILES, add/update/remove, check)
- [x] Hỗ trợ id có hậu tố @feature trong add và check (khớp theo tên + file)
- [x] Check: mục type active kiểm export type/interface; planned không bị đòi export
- [x] Gỡ 10 mục giữ chỗ sai bằng registry.py remove
- [x] Thêm 17 mục giữ chỗ đúng bằng registry.py add --status planned
- [x] Cập nhật tiêu đề constants.md và INDEX/locations nếu cần (qua script hoặc task docs)
- [x] Thêm test: type active, hậu tố @, promote planned, trùng (tên, file)
- [x] Chạy registry.py check, validate.py, test_workflow.py: xanh
- [x] Mục 10 khớp registry

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

- const:aggregate-types
- const:default-timezone
- fn:dates-module
- fn:calendar-logic
- fn:finance-logic
- fn:habits-logic
- fn:meals-logic
- fn:listCalendarItems
- fn:listTodoItems
- fn:getSummary
+ type:CalendarItem
+ type:TodoItem
+ const:DEFAULT_TIMEZONE
+ mod:lib-dates
+ mod:calendar-logic
+ mod:finance-logic
+ mod:habits-logic
+ mod:meals-logic
+ fn:listCalendarItems@finance
+ fn:listCalendarItems@habits
+ fn:listCalendarItems@meals
+ fn:listTodoItems@finance
+ fn:listTodoItems@habits
+ fn:getSummary@finance
+ fn:getSummary@habits
+ fn:getSummary@meals
+ fn:getSummary@notes

## 11. Nhật ký task
- 2026-11-23 10:55 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 10:55 · started · ready → in-progress
- 2026-11-23 10:57 · review · in-progress → review
- 2026-11-23 10:58 · note · Reviewer độc lập: 5 phát hiện logic (trộn @/không @, file thiếu, thăng cấp planned không kiểm trùng, mã chết, cảnh báo ồn), 1 thiếu tài liệu, test chưa phủ nhánh @ mới. Quay lại sửa.
- 2026-11-23 10:58 · started · Sửa phát hiện review (registry.py add/check, test, INDEX.md)
- 2026-11-23 11:00 · review · in-progress → review
- 2026-11-23 11:00 · done · Mục giữ chỗ registry hợp lệ: loại type:, hậu tố @feature, kiểm tra kiểu type

## 12. Kết quả và Report
Đã làm: registry.py thêm loại type: và id có hậu tố @feature (tên export là phần trước @; khớp theo tên + file); check kiểm mục type active còn export type/interface; cảnh báo mục planned có tên không phải tên export hợp lệ; gỡ 10 mục giữ chỗ sai và thêm 17 mục đúng bằng chính registry.py; cập nhật constants.md và INDEX.md.
Kiểm thử: test_workflow.py 11/11 (thêm test_type_and_scoped_ids, test_scoped_rules, test_planned_invalid_id_warns; sửa setUp để thay mã task thật bằng mã giả); validate.py và registry.py check xanh. Reviewer độc lập vòng 1 có 6 phát hiện (đã sửa hết), vòng 2 xác nhận đủ.
Lệch kế hoạch: chưa chạy bmad-code-review đầy đủ (dự án chưa có git nên không có diff), dùng reviewer độc lập; kiểm tra mutation chưa chạy.
Việc còn lại: nhánh thăng cấp planned có file "-" chỉ bị check bắt sau; vài chỗ còn dùng split(":") thay hàm chung (thẩm mỹ).

### Kết quả code-review
Xanh (0 phát hiện mở). Reviewer độc lập hai vòng: 6 phát hiện đã sửa, vòng 2 xác nhận đủ, không còn phát hiện mở.

