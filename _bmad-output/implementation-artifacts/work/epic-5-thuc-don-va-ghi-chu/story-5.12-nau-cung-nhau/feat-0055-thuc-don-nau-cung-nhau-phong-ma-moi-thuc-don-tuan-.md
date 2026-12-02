---
id: feat-0055
type: feat
epic: "5"
story: "5.12"
title: "Thực đơn: Nấu cùng nhau — Phòng, mã mời, Thực đơn tuần và Đi chợ chung, nhận mua, thẻ calo thành viên"
description: "Phòng tối đa 8 người (mỗi người một Phòng), mã mời 7 ngày, công tắc Riêng tư/Phòng cho Thực đơn tuần và Đi chợ, Để mình mua nguyên tử, thẻ calo target_kcal, quyền chủ phòng."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: cacbf691
blocked_by: []
blocked_reason: ""
related: [feat-0051:follows, feat-0054:follows]
fr: [FR-48]
phu: []
created: 2026-12-02 16:31
closed: 2026-12-02 17:02
closed_by: agent
speckit_dir: specs/055-meal-cook-together
---

# feat-0055 — Thực đơn: Nấu cùng nhau — Phòng, mã mời, Thực đơn tuần và Đi chợ chung, nhận mua, thẻ calo thành viên

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Phòng tối đa 8 người (mỗi người một Phòng), mã mời 7 ngày, công tắc Riêng tư/Phòng cho Thực đơn tuần và Đi chợ, Để mình mua nguyên tử, thẻ calo target_kcal, quyền chủ phòng.

## 2. Yêu cầu thô
Story 5.12 — Nấu cùng nhau (FR-48): người nấu chung lập Phòng, cùng xem và sửa Thực đơn tuần và Danh sách đi chợ, nhận mua từng mục, thấy mức calo khuyến nghị của nhau. Yêu cầu thô: "đã hoàn thành và commit, task tiếp theo" (sau feat-0054; story cuối của chuỗi Thực đơn).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Một người thuộc bao nhiêu Phòng, và ai tạo Phòng? | Mỗi người tối đa một Phòng (Recommended) |
| 1 | Phạm vi và loại trừ | Mời thành viên vào Phòng bằng cách nào (app chưa có gửi email)? | Mã mời do chủ phòng tạo, hết hạn sau 7 ngày (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Thực đơn tuần và Danh sách đi chợ của Phòng liên hệ thế nào với bản riêng đã có? | Chuyển sang chế độ: Riêng tư hoặc Phòng, mỗi tuần một thực đơn mỗi bên (Recommended) |
| 1 | Lỗi và ca biên | Khi thành viên rời Phòng hoặc bị xóa, họ còn giữ gì? Chủ phòng làm được gì? | Không còn quyền; dữ liệu Phòng ở lại; chủ phòng mời, xóa người, xóa Phòng, chuyển quyền (Recommended) |
| 2 | Phạm vi và loại trừ | "Để mình mua" hoạt động thế nào? | Người nhận mới tick Đã mua; bỏ nhận được (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Hiển thị mức calo khuyến nghị của thành viên trong thực đơn Phòng thế nào? | Thẻ từng thành viên: tên + mức khuyến nghị, so với calo ngày (Recommended) |
| 2 | Phạm vi và loại trừ | Số người ăn của thực đơn Phòng đặt thế nào? | Mặc định bằng số thành viên, sửa được (Recommended) |
| 2 | Kiểm thử | Kiểm thử 5.12 theo cách nào? | Vitest + test:db nhiều tài khoản + trình duyệt (Recommended) |
| 3 | Bố cục | Chuyển giữa Riêng tư và Phòng và quản lý Phòng đặt ở đâu? | Công tắc Riêng tư / Phòng ở đầu Thực đơn tuần và Đi chợ; trang /meals/room quản lý (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Người chưa có Phòng, nhập mã sai/hết hạn, bị xóa khỏi Phòng hiển thị thế nào? | Màn 2 lối: Tạo Phòng / Nhập mã; lỗi rõ; bị xóa thì về Riêng tư kèm khung ghi chú (Recommended) |
| 3 | Nội dung chữ | Hiển thị ai đang nhận mua một mục và thẻ calo thành viên? | Chip tên người nhận trên dòng; thẻ calo trong tab Hôm nay/Ngày (Recommended) |
| 3 | Phạm vi và loại trừ | Xác nhận các thao tác nguy hiểm (xóa Phòng, xóa người, rời, đổi mã) thế nào? | Hộp xác nhận nêu hậu quả; xóa Phòng phải gõ tên Phòng (Recommended) |
| 4 | Tái sử dụng registry | Tái sử dụng? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: dùng lại toàn bộ plan/shopping, thêm tầng quyền theo Phòng, không viết lại logic xếp món và gộp |
| 4 | Truy cập | Truy cập? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: theo quy ước có sẵn, mục tiêu 44px, bàn phím đủ, chữ 200% |
| 4 | Chế độ sáng tối | Sáng tối? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: token sẵn có |
| 4 | Tài nguyên và banner | Ảnh và banner? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: không thêm ảnh; khung ghi chú cho bị xóa khỏi Phòng và chia sẻ calo |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Agent đề xuất (chưa hỏi riêng), duyệt cùng mockup: đổi tầng quyền của bảng plan/shopping là thay đổi rộng; cần test:db đủ vai trò (chủ, thành viên, ngoài, đã rời) |
| 5 | Duyệt thiết kế | Mockup Nấu cùng nhau (8 màn) đã gửi. Bạn duyệt thiết kế chưa (kể cả các mục Agent đề xuất)? | Đạt, duyệt thiết kế |

## 4. Phân tích và gợi ý
- Thay đổi rộng: bảng plan và shopping hiện lọc `user_id` ở khoảng 320 vị trí trong `actions.ts` và `queries.ts`; cần tầng quyền theo phạm vi (riêng tư hoặc Phòng) để không lộ dữ liệu. Đây là rủi ro chính; bù bằng test:db đủ vai trò.
- Đối chiếu AD-1: dữ liệu theo Phòng là ngoại lệ đã khai ở ARCHITECTURE-SPINE (`meal_rooms`, `meal_room_members`); kiểm quyền bằng tư cách thành viên hiện tại qua một hàm duy nhất trong `features/meals`; thao tác quản lý chỉ chủ phòng; chỉ `target_kcal` chia sẻ.
- Quyết định mới cần ghi: mỗi người tối đa một Phòng; mã mời 7 ngày; tối đa 8 thành viên; rời Phòng mất quyền, không bản sao (PRD FR-48 chờ quyết đã chốt).
- Riêng tư: mã mời không lộ tồn tại; tên hiển thị của thành viên là dữ liệu hiển thị trong Phòng.
- Đồng thời: nhận mua và lập thực đơn tuần chung phải nguyên tử (khóa advisory hoặc cập nhật có điều kiện).
- Không đụng: hồ sơ sức khỏe (chỉ target_kcal), Công thức dùng chung.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:meal_plans, tbl:meal_plan_items | Thực đơn tuần của Phòng | Giống: cùng cấu trúc; khác: thuộc Phòng thay vì một người | Cần | Mở rộng | Thêm room_id, đổi ràng buộc duy nhất | Chuyển sang chế độ: Riêng tư hoặc Phòng, mỗi tuần một thực đơn mỗi bên (Recommended) |
| tbl:meal_shopping_lists, tbl:meal_shopping_items | Danh sách đi chợ của Phòng, nhận mua | Giống; khác: room_id và người nhận | Cần | Mở rộng | Thêm room_id; cột claimed_by | Người nhận mới tick Đã mua; bỏ nhận được (Recommended) |
| fn:getTargetKcal, tbl:meal_health_profiles | Mức calo khuyến nghị của thành viên | Giống: chỉ trả con số | Cần | Mở rộng | Thêm truy vấn theo thành viên Phòng, vẫn chỉ trả target_kcal | Thẻ từng thành viên: tên + mức khuyến nghị, so với calo ngày (Recommended) |
| fn:ownedBy, fn:ownedById (ownership.ts) | Kiểm quyền theo Phòng | Giống mục đích; khác: tư cách thành viên | Cần | Mở rộng | Thêm hàm kiểm quyền Phòng một chỗ trong features/meals | Công tắc Riêng tư / Phòng ở đầu Thực đơn tuần và Đi chợ (Recommended) |
| cmp:MealPlanView, cmp:ShoppingListView, cmp:ShoppingListsView, route:/meals/plan, route:/meals/shopping | Công tắc Phòng | Giống | Cần | Mở rộng | Thêm SegmentedNav phạm vi | Công tắc Riêng tư / Phòng ở đầu Thực đơn tuần và Đi chợ (Recommended) |
| fn:notifyUndo, cmp:SegmentedNav | Toast, công tắc | Giống | Cần | Tái sử dụng | Dùng nguyên | Công tắc Riêng tư / Phòng ở đầu Thực đơn tuần và Đi chợ (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên file, hàm, hằng, component mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- **Phần thuần (AD-6)** `src/features/meals/room.ts`: `ROOM_MAX_MEMBERS = 8`, `ROOM_NAME_MAX = 60`, `ROOM_INVITE_DAYS = 7`, `ROOM_INVITE_LENGTH = 8`; `normalizeInviteCode(text)` (bỏ khoảng trắng, chữ hoa, bỏ ký tự dễ nhầm), `generateInviteCode(rng)` (bảng chữ không có 0/O/1/I), `isInviteValid(expiresAt, now)`, `canClaimItem(claimedBy)`, `canToggleBought(claimedBy, userId, isOwner)`, `roomKcalCards(members, dayKcal)` (thẻ tên + mức, "Chưa đặt" khi thiếu). Không DB, không giờ hệ thống.
- **DB** (AD-1, AD-9): `meal_rooms` (`id`, `owner_id` FK users, `name`, `invite_code` text null unique, `invite_expires_at` null, `created_at`, `updated_at`), `meal_room_members` (`id`, `room_id` FK cascade, `user_id` FK users cascade **unique** (một Phòng mỗi người), `joined_at`); `meal_plans` thêm `room_id` FK cascade null, đổi ràng buộc duy nhất thành hai chỉ mục một phần: `(user_id, week_start) WHERE room_id IS NULL` và `(room_id, week_start) WHERE room_id IS NOT NULL`; `meal_shopping_lists` thêm `room_id` FK cascade null; `meal_shopping_items` thêm `claimed_by` FK users set null, `claimed_at`. Dòng của Phòng giữ `user_id` = người tạo. Migration 0024. Chuyển `tbl:meal_rooms`, `tbl:meal_room_members` từ ghi chú kiến trúc sang registry.
- **Kiểm quyền duy nhất** `src/features/meals/access.ts` (gọi DB; chỉ queries/actions import): `getMyRoom(userId)`, `requireRoomMember(userId, roomId)`, `requireRoomOwner(userId, roomId)`, `planScope(userId, scope)` trả điều kiện `where` cho `meal_plans`, `meal_plan_items`, `meal_shopping_*` (riêng tư: `user_id = me AND room_id IS NULL`; Phòng: `room_id = phòng hiện tại của tôi`). Thay các `ownedBy(...)` ở plan và shopping bằng hàm này; test chống rò quyền.
- **Queries/Action**: `getRoomOverview`, `listRoomMemberKcal` (chỉ `display name` và `target_kcal`), `createRoomAction`, `joinRoomAction`, `createInviteAction` (đổi mã), `leaveRoomAction`, `removeMemberAction`, `transferOwnerAction`, `deleteRoomAction` (xác nhận tên), `claimShoppingItemAction` (cập nhật có điều kiện `claimed_by IS NULL`, nguyên tử), `releaseShoppingItemAction`; các action plan và shopping nhận `scope`. Giới hạn thử mã: đếm lần nhập sai theo người dùng.
- **Giao diện**: `src/app/(site)/meals/room/page.tsx` (+ `error.tsx`, khung chờ), `RoomView` (hai lối, thành viên, mã mời, nút), `RoomJoinSheet`, `ConfirmDangerDialog` (gõ tên Phòng), công tắc `ScopeSwitch` (SegmentedNav) ở `MealPlanView`, `ShoppingListsView`, `ShoppingListView`; chip người nhận và nút Để mình mua trên dòng; thẻ calo thành viên ở tab Hôm nay/Ngày. Chuỗi ở `vi.ts` khối `meals.room`.
- Tài liệu: PRD FR-48 (ghi quyết định), epics 5.12, ARCHITECTURE-SPINE AD-1 mục Phòng, `data-model.md`, `deferred-work.md`.
- Kiểm thử: Vitest hàm thuần; test:db (chủ, thành viên, người ngoài, người đã rời, bị xóa; giới hạn một Phòng và 8 người; mã sai, hết hạn, đã đủ; chuyển quyền; xóa Phòng xóa dữ liệu; nhận mua đồng thời; chỉ target_kcal bị lộ; cách ly plan/shopping riêng tư không đổi); trình duyệt 390/768/1280 sáng tối.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0055/](design/feat-0055/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0055/ui-ux-pro-max.md](design/feat-0055/ui-ux-pro-max.md)
- Mã duyệt: `cacbf691` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0055/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt cacbf691 — nguyên văn người dùng: «duyệt cacbf691» (2026-12-02 16:31)

## 8. Phạm vi và tiêu chí chấp nhận
- Một người tối đa một Phòng; tối đa 8 thành viên; chủ phòng tạo mã 7 ngày, đổi được; mã sai, hết hạn, đã đủ, đã có Phòng đều báo lỗi mà không lộ mã tồn tại (FR-002, FR-003).
- Chủ phòng mời, xóa người, chuyển quyền, xóa Phòng (gõ tên); không rời được khi chưa chuyển quyền; hộp xác nhận nêu hậu quả (FR-004).
- Công tắc Riêng tư | Phòng ở Thực đơn tuần và Đi chợ; mỗi bên một thực đơn mỗi tuần (FR-005).
- Mọi thành viên xem, sửa thực đơn và danh sách của Phòng như nhau; số người mặc định bằng số thành viên (FR-006).
- Để mình mua nguyên tử; hiện tên người nhận; chỉ người nhận tick Đã mua hoặc Bỏ nhận; chủ phòng bỏ nhận thay (FR-007, SC-002).
- Thẻ calo thành viên chỉ có tên và target_kcal (FR-008, SC-003).
- Rời, bị xóa mất quyền ngay, dữ liệu Phòng ở lại (FR-009).
- Người ngoài, đã rời, bị xóa không đọc, ghi được (FR-010, SC-001).
- Khớp mockup ở 390/768/1280 sáng tối, chữ 200%, bàn phím (FR-011).

## 9. Checklist
- [x] Phần thuần room.ts và Vitest
- [x] Bảng meal_rooms, meal_room_members, cột room_id và claimed_by, migration 0024
- [x] access.ts: kiểm quyền duy nhất; chuyển plan và shopping sang hàm này; test:db chống rò quyền
- [x] createRoom, joinRoom, mã mời, rời, xóa người, chuyển quyền, xóa Phòng; test:db đủ vai trò
- [x] claim/release mua nguyên tử; test:db đồng thời
- [x] Trang /meals/room, công tắc phạm vi ở Thực đơn tuần và Đi chợ, chip người nhận
- [x] Thẻ calo thành viên (chỉ target_kcal); chuỗi vi.ts
- [x] Sửa PRD FR-48, epics 5.12, ARCHITECTURE-SPINE, data-model, deferred-work
- [x] Kiểm trình duyệt, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ tbl:meal_rooms
+ tbl:meal_room_members
~ tbl:meal_plans
~ tbl:meal_shopping_lists
~ tbl:meal_shopping_items
+ route:/meals/room
+ mod:meals-room
+ const:ROOM_MAX_MEMBERS
+ const:ROOM_NAME_MAX
+ const:ROOM_INVITE_DAYS
+ fn:normalizeInviteCode
+ fn:generateInviteCode
+ fn:isInviteValid
+ fn:canClaimItem
+ fn:canToggleBought
+ fn:roomKcalCards
+ fn:getMyRoom
+ fn:requireRoomMember
+ fn:planScope
+ fn:getRoomOverview
+ fn:listRoomMemberKcal
+ act:createRoomAction
+ act:joinRoomAction
+ act:createInviteAction
+ act:leaveRoomAction
+ act:removeMemberAction
+ act:transferOwnerAction
+ act:deleteRoomAction
+ act:claimShoppingItemAction
+ act:releaseShoppingItemAction
+ cmp:RoomView
+ cmp:RoomJoinSheet
+ cmp:ConfirmDangerDialog
+ cmp:ScopeSwitch
~ cmp:MealPlanView
~ cmp:ShoppingListView
~ cmp:ShoppingListsView
~ mod:meals

## 11. Nhật ký task
- 2026-12-02 16:31 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 16:32 · started · ready → in-progress
- 2026-12-02 17:02 · review · in-progress → review
- 2026-12-02 17:02 · done · Hoàn thành Story 5.12 Nấu cùng nhau: Phòng tối đa 8 người, mã mời 7 ngày, công tắc Riêng tư/Phòng, Để mình mua nguyên tử, thẻ calo thành viên và phân quyền access.ts.

## 12. Kết quả và Report
## Đã hoàn thành
- **Phần thuần (AD-6)**: `src/features/meals/room.ts` + `src/features/meals/room.test.ts` (5/5 test đạt): hằng `ROOM_MAX_MEMBERS = 8`, `ROOM_NAME_MAX = 60`, `ROOM_INVITE_DAYS = 7`, `ROOM_INVITE_LENGTH = 8`; chuẩn hóa/sinh/định dạng/kiểm hạn mã mời (không có `0/O/1/I`); kiểm quyền nhận mua/tick Đã mua/bỏ nhận; tạo thẻ calo thành viên `roomKcalCards`.
- **Cơ sở dữ liệu & Migration 0024**: `src/db/schema.ts` + `src/db/migrations/0024_meal_rooms.sql` (đã áp dụng lên DB): bảng `meal_rooms`, `meal_room_members` (`user_id` unique — tối đa 1 Phòng/người); thêm `room_id` + 2 partial unique index trên `meal_plans`; thêm `room_id` trên `meal_shopping_lists`; thêm `claimed_by`, `claimed_at` trên `meal_shopping_items`.
- **Phân quyền duy nhất (AD-1)**: `src/features/meals/access.ts` (`getMyRoom`, `requireRoomMember`, `requireRoomOwner`, `planScope`, `accessPlanById`, `accessPlanItemById`, `accessShoppingListById`, `accessShoppingItemById`), chuyển toàn bộ truy vấn và Server Actions của Thực đơn tuần và Danh sách đi chợ sang kiểm quyền theo phạm vi Riêng tư/Phòng.
- **Queries & Server Actions**: `getRoomOverview`, `listRoomMemberKcal` (chỉ trả tên hiển thị và `target_kcal`), `createRoomAction`, `joinRoomAction` (giới hạn thử sai theo người dùng, lỗi chung không lộ tồn tại), `createInviteAction`, `leaveRoomAction`, `removeMemberAction`, `transferOwnerAction`, `deleteRoomAction` (xác nhận tên Phòng), `claimShoppingItemAction` (cập nhật có điều kiện `WHERE claimed_by IS NULL` nguyên tử), `releaseShoppingItemAction`.
- **Giao diện**: `/meals/room` (`page.tsx`, `error.tsx`, `RoomView`, `RoomJoinSheet`, `ConfirmDangerDialog`), `ScopeSwitch` (`Riêng tư | Phòng`) trên `/meals/plan` và `/meals/shopping`, khung ghi chú khi không còn ở Phòng, thẻ calo thành viên trong tab Hôm nay của Thực đơn tuần Phòng, nút `Để mình mua` / `Bỏ nhận` / `Bỏ nhận thay` và chip người nhận trên từng mục đi chợ Phòng, lối vào từ `/meals`, và khối chuỗi `meals.room` trong `src/lib/i18n/vi.ts`.
- **Tài liệu**: đã cập nhật PRD FR-48, `epics.md` Story 5.12, `ARCHITECTURE-SPINE.md` AD-1 Phòng, `data-model.md` và `deferred-work.md`.

## Kiểm thử
- **Vitest**: 33/33 file, 314/314 test đạt (gồm 5/5 test mới trong `src/features/meals/room.test.ts`).
- **DB integration (`test:db`)**: 14/14 test đạt (`tests/db/meal-room.test.ts` 5/5, `meal-plan.test.ts` 6/6, `meal-shopping.test.ts` 3/3) — phủ đủ vai trò chủ phòng, thành viên, người ngoài, đã rời, bị xóa; giới hạn 1 Phòng & 8 người; nhận mua đồng thời nguyên tử; chỉ chia sẻ `target_kcal`.
- **Trình duyệt**: kiểm thử luồng tạo Phòng trên `/meals/room`, kiểm tra `/meals/plan?scope=room` và `/meals/shopping?scope=room`, chụp 6 ảnh màn hình `390/768/1280 × light/dark` tại `design/feat-0055/screens/`.
- **Kiểm tra tĩnh & build**: `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi, `next build --webpack` thành công (24/24 route), `registry.py check` và `validate.py` đạt.

## Việc để sau
- Đã ghi nhận trong `_bmad-output/implementation-artifacts/deferred-work.md`: bộ đếm giới hạn thử sai mã mời đang lưu bộ nhớ tiến trình; đồng bộ thời gian thực (SSE/WebSocket) giữa các thành viên chưa nằm trong v1.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự review đủ AD-1..10, Vitest 314/314, test:db 14/14, tsc/eslint/build 0 lỗi, 6 ảnh màn hình khớp hệ thống thiết kế.

