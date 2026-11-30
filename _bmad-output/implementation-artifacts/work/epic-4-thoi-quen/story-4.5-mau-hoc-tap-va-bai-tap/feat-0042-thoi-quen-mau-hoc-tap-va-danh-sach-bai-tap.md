---
id: feat-0042
type: feat
epic: "4"
story: "4.5"
title: "Thói quen: mẫu Học tập và danh sách Bài tập"
description: "Chip Mẫu Học tập khi tạo Thói quen; thẻ Bài tập ở trang chi tiết (thêm, đổi trạng thái, sửa, xóa kèm Hoàn tác), lưu vào bảng habit_items mới."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: ed87ac6c
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-30]
phu: []
created: 2026-11-30 07:07
closed: 2026-11-30 07:21
closed_by: agent
speckit_dir: specs/038-habit-study-template
---

# feat-0042 — Thói quen: mẫu Học tập và danh sách Bài tập

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Chip Mẫu Học tập khi tạo Thói quen; thẻ Bài tập ở trang chi tiết (thêm, đổi trạng thái, sửa, xóa kèm Hoàn tác), lưu vào bảng habit_items mới.

## 2. Yêu cầu thô
thực hiện task tiếp theo

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Người dùng tạo Thói quen từ mẫu bằng cách nào? | Chip trong sheet (Recommended) |
| 1 | Bố cục | Danh sách Bài tập đặt ở đâu? | Trang chi tiết (Recommended) |
| 1 | Phạm vi và loại trừ | Có làm thêm sửa và xóa Bài tập không? | Có, xóa Hoàn tác (Recommended) |
| 1 | Lỗi và ca biên | Hạn của Bài tập xử lý thế nào? (Lịch và To-do để Story 4.9.) | Tùy chọn, báo quá hạn (Recommended) |
| 2 | Tái sử dụng registry | Bài tập gần giống Việc; lưu và dựng thế nào? | Bảng habit_items gọn (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Bảng mới chỉ gồm cột cần bây giờ, lọc theo user_id (cùng câu chốt tái sử dụng)? | Bảng habit_items gọn (Recommended) |
| 2 | Lỗi và ca biên | Đã chọn chip mẫu thì sửa được gì trước khi lưu? | Khóa Kiểu, sửa phần khác (Recommended) |
| 2 | Phụ thuộc và rủi ro | Thói quen cũ có thẻ Bài tập không; Bài tập xong có tính vào tiến độ không? | Giữ tách biệt (Recommended) |
| 2 | Kiểm thử | Mức kiểm thử và các ca biên (tên trống hoặc quá dài, hạn đã qua vẫn nhập được, tối đa 200 Bài tập mỗi Thói quen, tên được trùng)? | Unit + DB + trình duyệt (Recommended) |
| 3 | Duyệt thiết kế | Đã xem mockup 10 màn; bố cục và thứ tự sắp xếp đạt chưa? | Đạt, giữ như mockup |
| 3 | Bố cục | Chip đầu sheet Thêm; thẻ Bài tập dưới hai ô chuỗi, trên biểu đồ; chưa xong xếp theo hạn, xong gom dưới? | Đạt, giữ như mockup |
| 3 | Nội dung chữ | Chốt bộ chữ trong mockup, tên Bài tập tối đa 120 ký tự? | Dùng bộ này (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Chốt trạng thái rỗng, tải, lỗi tải, lỗi lưu, mất mạng? | Đồng ý cả bộ (Recommended) |
| 3 | Truy cập | Chốt bàn phím, nhãn đọc màn hình, vùng chạm 44px, Quá hạn không chỉ màu, chữ 200%? | Đồng ý cả bộ (Recommended) |
| 3 | Chế độ sáng tối | Sáng/tối dùng token sẵn có (cùng câu chốt trợ năng)? | Đồng ý cả bộ (Recommended) |
| 3 | Tài nguyên và banner | Không thêm ảnh hay banner (cùng câu chốt trợ năng)? | Đồng ý cả bộ (Recommended) |

## 4. Phân tích và gợi ý
- Phụ thuộc: Story 4.1 (sheet, bảng habits, cột preset đã có) và 4.3 (trang chi tiết), đều done. Story 4.6, 4.7, 4.9 dùng tiếp bảng habit_items.
- AD-1: mọi truy vấn và action lọc user_id; action kiểm Thói quen là của người dùng, mẫu study, chưa lưu trữ. AD-4: quá hạn so với ngày theo múi giờ người dùng, logic nhận today. AD-6: sắp xếp và quá hạn là hàm thuần. AD-9: bảng mới qua drizzle-kit generate.
- Rủi ro: 4.6 phải thêm cột sách vào habit_items bằng migration mới.
- Rủi ro: Thói quen tự tạo trước đây không bật được thẻ Bài tập (người dùng đã chấp nhận).
- Mặc định do thiết kế đặt, ngoài câu hỏi phỏng vấn: bỏ chọn chip thì trả biểu mẫu về giá trị trước đó; hạn là hôm nay chưa tính quá hạn; Bài tập cùng hạn xếp theo thứ tự tạo; Bài tập xong cũng xếp theo hạn; giới hạn 200 tính cả mục đã xong, không tính mục đã xóa; hạn nhận 2000-01-01 đến 2100-12-31 như Hóa đơn.
- Đối chiếu nhất quán (spec ↔ plan ↔ tasks): FR-001 đến FR-010 đều có việc trong tasks.md; không có mục CRITICAL/HIGH.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:todos | Lưu Bài tập | Giống: tên, hạn, xong. Khác: ba trạng thái, thuộc một Thói quen | Cần: Việc không chứa được ba trạng thái | Tạo mới | Tạo habit_items đúng kiến trúc | Bảng habit_items gọn (Recommended) |
| tbl:habit_items | Hiện thực mục giữ chỗ | Giống: đúng bảng đã dự kiến. Khác: chỉ cột cần bây giờ | Cần | Tạo mới | Cột sách để Story 4.6 thêm | Bảng habit_items gọn (Recommended) |
| cmp:HabitSheet | Chip Mẫu Học tập | Giống: đúng biểu mẫu tạo. Khác: thêm chip và khóa Kiểu | Cần | Mở rộng | Một lối tạo duy nhất | Chip trong sheet (Recommended) |
| cmp:HabitDetail | Thẻ Bài tập | Giống: đúng trang. Khác: thêm một thẻ cho mẫu Học tập | Cần | Mở rộng | Mỗi Thói quen có danh sách riêng | Trang chi tiết (Recommended) |
| cmp:Sheet | Biểu mẫu, menu và Hoàn tác của Bài tập | Giống: khung sheet, menu, toast dùng chung | Cần | Tái sử dụng | Không tạo khung mới | Bảng habit_items gọn (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `src/db/schema.ts` + migration mới: bảng `habit_items` (user_id, habit_id, title, status, due_date null, deleted_at null, timestamps; check trạng thái và độ dài tên; chỉ mục (user_id, habit_id, status), (user_id, due_date)). Không đổi bảng `habits` (cột preset đã có).
- `features/habits/logic.ts`: kiểu Bài tập, trạng thái, giá trị mặc định của mẫu Học tập, hàm sắp xếp/chia nhóm, hàm xét quá hạn; `HabitRow` thêm `preset`.
- `features/habits/schema.ts`: Zod cho Bài tập; `habitSchema` nhận `preset` khi tạo và buộc kiểu duration khi là study.
- `features/habits/queries.ts`: `listHabitItems`; trả thêm `preset`.
- `features/habits/actions.ts`: lưu preset khi tạo; action thêm, sửa, đổi trạng thái, xóa mềm, khôi phục Bài tập (khóa tư vấn khi thêm để giữ mốc 200).
- Component mới trong habits: thẻ Bài tập (hàng, menu trạng thái, menu ⋯) và sheet Bài tập; sửa HabitSheet, HabitDetail, trang chi tiết (thẻ có khung chờ riêng).
- Tái sử dụng: Sheet, Chip, FormErrorSummary, EmptyState, Skeleton, dropdown-menu (shadcn), notifyUndo/notifyError, useRequireOnline, ownedBy/ownedById/idSchema, safeAction, addDays/toLocalDate.
- Chuỗi trong `src/lib/i18n/vi.ts`; màu bằng token; class gốc trùng tên component; không thêm thư viện.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0042/](design/feat-0042/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0042/ui-ux-pro-max.md](design/feat-0042/ui-ux-pro-max.md)
- Mã duyệt: `ed87ac6c` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0042/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt ed87ac6c — nguyên văn người dùng: «duyệt ed87ac6c» (2026-11-30 07:07)

## 8. Phạm vi và tiêu chí chấp nhận
- Chọn chip rồi Lưu tạo Thói quen kiểu thời lượng, kỳ tuần, 600 phút, đánh dấu mẫu Học tập (FR-001, FR-002).
- Thẻ Bài tập chỉ có ở mẫu Học tập; thêm, đổi trạng thái, sửa, xóa kèm Hoàn tác đều lưu đúng vào habit_items và còn sau khi tải lại.
- Thứ tự, nhóm "Đã xong" và chữ "Quá hạn" đúng FR-007, FR-008, kể cả biên ngày theo múi giờ.
- Người khác không đọc, không ghi được Bài tập; tiến độ, chuỗi, biểu đồ không đổi vì Bài tập.
- Giao diện khớp mockup ở 390/768/1280, sáng và tối; dùng được bằng bàn phím; không cuộn ngang ở chữ 200%.

## 9. Checklist
- [x] Bảng habit_items và migration sinh bằng drizzle-kit
- [x] Logic thuần (mặc định mẫu, sắp xếp, nhóm, quá hạn) và Zod (tên, hạn, trạng thái, preset) có Vitest
- [x] listHabitItems và 5 action Bài tập lọc user_id; lưu preset khi tạo; test:db cách ly hai người dùng, Thói quen không phải mẫu, đã lưu trữ, mốc 200, xóa và khôi phục
- [x] Chip Mẫu Học tập trong HabitSheet: điền sẵn, khóa Kiểu, bỏ chọn trả về giá trị trước
- [x] Thẻ Bài tập và sheet đúng mockup: menu trạng thái lạc quan, menu ⋯ Sửa và Xóa kèm Hoàn tác, rỗng, khung chờ, lỗi, mất mạng
- [x] Chuỗi trong vi.ts, màu bằng token, class gốc, nowrap, vùng chạm 44px, bàn phím và nhãn đọc màn hình
- [x] Kiểm trình duyệt: luồng chính, 375px và chữ 200%, ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry (kể cả mục 10) và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ feat:FR-30 (planned→active)
~ mod:habits
~ mod:habits-logic
~ tbl:habit_items (planned→active)
~ tbl:habits
~ type:HabitRow
~ cmp:HabitSheet
~ cmp:HabitDetail
~ route:/habits/[id]
~ act:createHabitAction
+ const:HABIT_STUDY_PRESET
+ const:HABIT_ITEM_STATUSES
+ type:HabitItem
+ fn:groupHabitItems
+ fn:isHabitItemOverdue
+ fn:listHabitItems
+ act:createHabitItemAction
+ act:updateHabitItemAction
+ act:setHabitItemStatusAction
+ act:deleteHabitItemAction
+ act:restoreHabitItemAction
+ cmp:HabitItems
+ cmp:HabitItemSheet

## 11. Nhật ký task
- 2026-11-30 07:07 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-30 07:07 · started · ready → in-progress
- 2026-11-30 07:20 · note · Người dùng chọn tự rà soát, không dùng subagent. Nút menu ⋯ của Bài tập giữ thẻ button gốc như TodoRowMenu (ngoại lệ AD-10: Button có cao 48px và đệm ngang, không hợp nút chỉ có biểu tượng). Thêm prop tùy chọn fallbackFocus cho cmp:Sheet để trả tiêu điểm khi nút mở không còn trên trang.
- 2026-11-30 07:21 · review · in-progress → review
- 2026-11-30 07:21 · done · Thói quen: mẫu Học tập khi tạo và danh sách Bài tập ở trang chi tiết (thêm, đổi trạng thái, sửa, xóa kèm Hoàn tác, báo quá hạn); bảng habit_items

## 12. Kết quả và Report
**Đã làm:** chip "Mẫu Học tập" khi thêm Thói quen (điền sẵn 10 giờ mỗi tuần, khóa Kiểu, bỏ chọn trả về giá trị trước); thẻ Bài tập ở trang chi tiết của mẫu này (thêm, đổi trạng thái, sửa, xóa kèm Hoàn tác, nhóm Đã xong, chữ Quá hạn); bảng `habit_items` (migration 0016, đã áp dụng vào database dev trên máy này). Thêm `DropdownMenuRadioItem` và prop tùy chọn `fallbackFocus` cho `Sheet`.

**Lệch kế hoạch:** ngày hạn hiện "Thứ Sáu, 04/12" theo hàm ngày sẵn có, khác "T6, 4/12" trong mockup; hạn khác năm hiện thêm năm. `Sheet` được sửa dù không nằm trong mục 6, để trả tiêu điểm đúng sau khi sửa từ menu và sau khi thêm mục đầu tiên.

**Kiểm thử:** Vitest 211 đạt, test:db 103 đạt (có cách ly hai người dùng, Thói quen không phải mẫu, đã lưu trữ, mốc 200, khôi phục), tsc, eslint, next build đạt. Playwright (Cốc Cốc) trên localhost, tài khoản thử đã xóa: luồng mẫu, thêm, lỗi nhập, đổi trạng thái bằng bàn phím, tải lại, sửa, xóa và Hoàn tác, mất mạng (chặn đổi trạng thái và nút Thêm), không lỗi console; không tràn ngang ở 390, 768, 1280, 375 và chữ 200%; mọi nút trong thẻ đủ 44px. Ảnh chụp ở `design/feat-0042/screens/` (390, 768, 1280 × light, dark), thêm menu, sheet mẫu, lỗi, Hoàn tác, chữ 200%. Chưa kiểm: trình đọc màn hình thật, bản production chạy thật, khung chờ riêng của thẻ.

**Việc còn lại:** xem `deferred-work.md`, mục self review of feat-0042.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát theo lựa chọn của người dùng, không có người rà soát độc lập. Đã sửa: mất tiêu điểm sau khi sửa từ menu và sau khi thêm Bài tập đầu tiên; nút trạng thái chuyển sang Button của shadcn; dòng gợi ý khớp mockup. Còn lại là giới hạn ghi ở deferred-work.md.

