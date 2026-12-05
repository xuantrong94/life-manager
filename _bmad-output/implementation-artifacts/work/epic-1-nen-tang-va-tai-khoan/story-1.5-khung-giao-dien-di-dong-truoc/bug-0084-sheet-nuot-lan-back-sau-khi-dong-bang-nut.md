---
id: bug-0084
type: bug
epic: "1"
story: "1.5"
title: "Sheet nuốt lần Back sau khi đóng bằng nút"
description: "Sau khi một sheet đóng bằng nút hoặc Lưu, lần Back ở sheet mở tiếp theo phải đóng được sheet."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: c09abc9a
blocked_by: []
blocked_reason: ""
related: [feat-0015:fixes, feat-0083:relates]
fr: []
phu: [UX-DR3]
created: 2026-12-05 21:03
closed: 2026-12-05 21:09
closed_by: agent
speckit_dir: specs/082-bug-sheet-back
---

# bug-0084 — Sheet nuốt lần Back sau khi đóng bằng nút

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Sau khi một sheet đóng bằng nút hoặc Lưu, lần Back ở sheet mở tiếp theo phải đóng được sheet.

## 2. Yêu cầu thô
Do this task here: “Sửa Sheet nuốt lần Back sau khi đóng bằng nút”

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Đóng sheet bằng nút hoặc Lưu, mở lại rồi Back thì sheet vẫn mở; áp dụng cho kích thước nào? | Mọi kích thước |
| 1 | Nguyên nhân | Bộ đếm "bỏ qua" còn lại sau history.back() nuốt lần Back sau; sửa thế nào? | Đánh dấu đúng sự kiện |
| 1 | Phạm vi ảnh hưởng | Phạm vi task bug gồm gì? | Chỉ Sheet, ui: no |
| 1 | Kiểm thử hồi quy | Kiểm thử hồi quy thế nào? | Kiểm trình duyệt |
| 2 | Kiểm thử hồi quy | Back đúng sau đóng bằng nút, Esc, Hủy, Lưu; nhập dở vẫn hỏi; menu + sang Ghi chú mới và lọc Công thức không hỏng. Đủ? | Đủ |
| 2 | Nguyên nhân | Xác minh nguyên nhân trên trình duyệt trước khi sửa; khác giả thuyết thì sửa theo số đo và ghi report? | Đồng ý |

## 4. Phân tích và gợi ý
- Tái hiện ở 390 và 1280px (`evidence/truoc-khi-sua.txt`): sau một lần đóng bằng nút, lần Back kế tiếp làm mất mục lịch sử của sheet mới nhưng sheet vẫn mở.
- Nguyên nhân: cleanup của effect trong `Sheet.tsx` tăng `suppressNextPopState` rồi gọi `history.back()` sau khi trình nghe `popstate` đã gỡ. Không còn sheet nào thì bộ đếm không bị trừ, lần Back của người dùng ở sheet sau bị coi là sự kiện tự tạo. Cờ `sheetHistoryPushed` cũng còn `true` sai.
- Nguồn gốc: xử lý lịch sử của Sheet dùng chung (thành phần từ feat-0015); các task trước chỉ kiểm Back ở lần mở đầu tiên.
- Nơi dựa vào sự kiện `popstate` khi Sheet đóng: `useSheetNavigate`, lọc ở `RecipeLibrary`, `suppressHistoryBack` của `QuickAddSheet`: phải giữ nguyên.
- Rủi ro: sheet đóng rồi sheet khác mở ngay (trước khi popstate tới) không được tự đóng. Trình soạn Ghi chú có xử lý Back riêng, không đổi.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:Sheet | Sửa xử lý nút Back sau khi sheet đóng | Giống: cùng component; khác: chỉ sửa lỗi | Cần | Tái sử dụng | Sửa tại chỗ để mọi biểu mẫu được sửa | Chỉ Sheet, ui: no (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Chỉ sửa `src/components/shared/Sheet.tsx`: bỏ bộ đếm `suppressNextPopState`; khi Sheet tự gọi `history.back()`, gắn một trình nghe `popstate` một lần ở pha capture để đánh dấu đúng sự kiện đó (WeakSet), trình nghe của sheet bỏ qua sự kiện đã đánh dấu.
- Không đổi props, giao diện, hay các nơi dùng Sheet. Không thêm thư viện, hàm dùng chung, route, bảng.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt c09abc9a — nguyên văn người dùng: «duyệt c09abc9a» (2026-12-05 21:03)

## 8. Phạm vi và tiêu chí chấp nhận
- Ở 390 và 1280px: sau khi một sheet đóng bằng nút Đóng, Esc, Hủy hoặc Lưu, sheet mở tiếp theo đóng được ngay bằng một lần Back và trang không đổi.
- Đang nhập dở, Back vẫn hỏi "Bỏ thay đổi?"; chọn tiếp tục thì Back lần nữa vẫn hỏi.
- Đóng sheet không làm rời trang; sheet đóng rồi sheet khác mở ngay không tự đóng.
- Menu + chuyển sang Ghi chú mới và áp dụng bộ lọc Công thức vẫn tới đúng địa chỉ.

## 9. Checklist
- [x] Sửa Sheet.tsx theo nguyên nhân đã đo
- [x] Kiểm trình duyệt 390 và 1280: nút Đóng, Esc, Hủy, Lưu rồi Back
- [x] Kiểm nhập dở, sheet nối tiếp, menu + và lọc Công thức
- [x] vitest, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ sửa hành vi bên trong cmp:Sheet, chữ ký và mô tả không đổi

## 11. Nhật ký task
- 2026-12-05 21:03 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-05 21:03 · started · ready → in-progress
- 2026-12-05 21:09 · review · in-progress → review
- 2026-12-05 21:09 · done · Sửa Sheet nuốt lần Back sau khi đóng bằng nút (bug-0084)

## 12. Kết quả và Report
**Nguyên nhân (đã đo, khớp giả thuyết):** khi một sheet đóng, `Sheet.tsx` tăng bộ đếm `suppressNextPopState` rồi gọi `history.back()` sau khi trình nghe đã gỡ; bộ đếm còn lại và nuốt lần Back thật ở sheet sau.

**Đã sửa:** bỏ bộ đếm; đánh dấu đúng sự kiện `popstate` do Sheet tạo bằng một trình nghe một lần ở pha capture, trình nghe của sheet bỏ qua sự kiện đó. Chỉ đổi `src/components/shared/Sheet.tsx`.

**Kiểm hồi quy (Playwright, Cốc Cốc, localhost, 390 và 1280px, 34/34 đạt):** Back đóng sheet sau khi đóng bằng nút Đóng, Esc, Hủy, Lưu, Bỏ thay đổi, áp dụng bộ lọc; nhập dở vẫn hỏi "Bỏ thay đổi?"; menu + sang Việc và Ghi chú mới đúng; lọc Công thức tới đúng địa chỉ. Kịch bản lưu ở `specs/082-bug-sheet-back/evidence/`. Trước khi sửa, ca "Back sau khi đóng bằng nút" trượt ở cả hai kích thước.

**Tự động:** tsc, eslint, vitest 366/366, build đạt. Không thêm test vào repo theo lựa chọn của người dùng.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff một tệp (không chạy bmad-code-review độc lập).

