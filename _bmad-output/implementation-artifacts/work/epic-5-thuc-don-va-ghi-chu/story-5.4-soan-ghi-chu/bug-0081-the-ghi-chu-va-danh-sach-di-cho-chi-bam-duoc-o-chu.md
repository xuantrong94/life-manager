---
id: bug-0081
type: bug
epic: "5"
story: "5.4"
title: "Thẻ ghi chú và danh sách đi chợ chỉ bấm được ở chữ"
description: "Cho cả thẻ ở /notes và danh sách đi chợ mở được chi tiết; nút menu giữ nguyên hành vi."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: 6713f45c
blocked_by: []
blocked_reason: ""
related: [feat-0080:fixes, feat-0075:fixes]
fr: [FR-37]
phu: []
created: 2026-12-04 19:47
closed: 2026-12-04 19:56
closed_by: user
speckit_dir: specs/079-bug-card-click
---

# bug-0081 — Thẻ ghi chú và danh sách đi chợ chỉ bấm được ở chữ

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Cho cả thẻ ở /notes và danh sách đi chợ mở được chi tiết; nút menu giữ nguyên hành vi.

## 2. Yêu cầu thô
kiểm tra lỗi của 0080, ở /notes, không thể click để di chuyển đến chi tiết notes, chỉ có 2 phạm vi có thể click là title và content, padding hoặc các vị trí khác trong card đều không thể (đã kiểm tra bao gồm hover không chuyển cursor và click không chuyển trang)
Tạo task bug

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Lỗi bấm thẻ ở /notes xảy ra ở đâu? | Mọi kích thước |
| 1 | Nguyên nhân | Chỉ tiêu đề và đoạn trích có Link; sửa cách nào? | Liên kết phủ thẻ |
| 1 | Phạm vi ảnh hưởng | Phạm vi task bug gồm gì? | Rà cả nơi khác |
| 1 | Phạm vi ảnh hưởng | Task không đổi hình thức, khai thế nào? | ui: no |
| 2 | Phạm vi ảnh hưởng | Sửa thẻ ghi chú, thẻ đi chợ, ô món Thực đơn tuần: sửa những gì? | Ghi chú + đi chợ |
| 2 | Kiểm thử hồi quy | Kiểm thử hồi quy thế nào? | Kiểm tay |

## 4. Phân tích và gợi ý
- Nguyên nhân: thẻ là `article`/`li` đổi viền khi rê nhưng chỉ vài khối con là `Link`; padding, khoảng trống và dòng phụ nằm ngoài liên kết. Ở `NoteList` là tiêu đề và đoạn trích; ở `ShoppingListsView` là khối tên và khối tiến độ (số đã mua cạnh menu cũng không bấm được).
- Trái `DESIGN.md` (toàn thẻ là vùng chạm) và `EXPERIENCE.md` (chạm vào hàng để mở chi tiết).
- Không bọc cả thẻ trong `Link` vì nút menu không được lồng trong liên kết.
- Đánh đổi đã chấp nhận: lớp phủ khiến khó bôi đen chữ trong thẻ.
- Rà soát: `HabitToday`, `TodoAggregateRow` không đổi viền cả hàng; `EventList` dòng hóa đơn đã bấm trọn. Ô món `PlanWeekGrid` đổi viền nhưng có tay kéo và menu, người dùng chọn giữ nguyên.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:NoteList | Cả thẻ mở chi tiết | Giống: cùng thẻ; khác: vùng bấm | Cần | Mở rộng | Sửa lỗi tại chỗ | Liên kết phủ thẻ (Recommended) |
| cmp:ShoppingListsView | Cả thẻ mở danh sách | Giống: cùng mẫu lỗi | Cần | Mở rộng | Sửa lỗi tại chỗ | Ghi chú + đi chợ (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `features/notes/components/NoteList.tsx`: `article` thêm `relative`; `Link` tiêu đề thêm lớp phủ `after:absolute after:inset-0 after:rounded-card` (không đặt `relative` trên chính liên kết); đoạn trích đổi từ `Link` thành `p`; nút menu thêm `relative z-10`.
- `features/meals/components/ShoppingListsView.tsx`: cùng cách cho `li` thẻ danh sách; khối tiến độ đổi từ `Link` thành khối thường, giữ chữ tiến độ cho trình đọc màn hình; nút menu `relative z-10`; số đã mua nằm dưới lớp phủ.
- Không thêm hàm, hằng, route, bảng hay chuỗi mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt 6713f45c — nguyên văn người dùng: «duyệt 6713f45c» (2026-12-04 19:47)

## 8. Phạm vi và tiêu chí chấp nhận
- Ở `/notes` và danh sách đi chợ, rê vào padding, khoảng trống, dòng phụ của thẻ thì con trỏ thành bàn tay; bấm thì mở đúng chi tiết (FR-001).
- Bấm nút menu, chọn Xóa hoặc Đổi tên không chuyển trang; Hoàn tác vẫn chạy; trạng thái vô hiệu khi mất mạng giữ nguyên (FR-002).
- Mỗi thẻ chỉ có một điểm dừng Tab cho liên kết, rồi tới nút menu; vòng focus thấy rõ.
- Cmd/Ctrl+click hoặc chuột giữa ở vùng trống mở tab mới.
- Giao diện không đổi ở 390 và 1280px.

## 9. Checklist
- [x] Sửa vùng bấm thẻ ghi chú trong NoteList
- [x] Sửa vùng bấm thẻ Danh sách đi chợ trong ShoppingListsView
- [x] Kiểm tay: padding, khoảng trống, dòng phụ, menu, Xóa, Hoàn tác, Tab, Cmd+click ở 390 và 1280px
- [x] vitest, tsc, eslint, build đạt; validate.py đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ đổi lớp CSS và phần tử trong hai component sẵn có

## 11. Nhật ký task
- 2026-12-04 19:47 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-04 19:51 · started · ready → in-progress
- 2026-12-04 19:52 · note · Đã sửa hai thẻ; vitest 352/352, tsc, eslint, build, validate đạt. Thử elementFromPoint trên bản dựng thử: padding bốn cạnh là liên kết, nút menu vẫn bấm được. Chờ kiểm tay trên trang thật (cần đăng nhập) và rà soát mã.
- 2026-12-04 19:54 · note · Người dùng báo đã kiểm xong (2026-12-04). Rà soát mã mới là tự đọc lại diff, chưa chạy bmad-code-review.
- 2026-12-04 19:54 · review · in-progress → review
- 2026-12-04 19:56 · done · Sửa lỗi thẻ ghi chú và thẻ danh sách đi chợ chỉ bấm được ở chữ: giờ bấm cả thẻ mở chi tiết

## 12. Kết quả và Report
- **Đã làm:** liên kết tiêu đề phủ cả thẻ ở `NoteList` (`/notes`) và `ShoppingListsView` (danh sách đi chợ); nút menu nằm trên lớp phủ; đoạn trích và khối tiến độ không còn là liên kết riêng.
- **Kiểm thử:** vitest 352/352, tsc, eslint, build, validate.py đạt; thử `elementFromPoint` trên bản dựng thử cùng lớp CSS (bốn cạnh padding là liên kết, nút menu vẫn bấm được); người dùng báo đã tự kiểm xong ngày 2026-12-04.
- **Lệch kế hoạch:** không.
- **Hạn chế:** khó bôi đen chữ trong thẻ (đã chấp nhận); chưa chạy rà soát độc lập `bmad-code-review`.
- **Việc còn lại:** không.

### Kết quả code-review
Xanh (0 phát hiện mở). Agent tự đọc lại diff, không thấy lỗi; KHÔNG chạy bmad-code-review độc lập, người dùng chọn đóng task.

