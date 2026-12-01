---
id: feat-0048
type: feat
epic: "5"
story: "5.9"
title: "Thực đơn: hồ sơ sức khỏe và mức calo khuyến nghị"
description: "Trang riêng tư để người lớn tự nhập mức calo một ngày hoặc để app tính theo Mifflin–St Jeor; không gợi ý cho nhóm loại trừ; xóa hẳn được."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: f8adee89
blocked_by: []
blocked_reason: ""
related: [feat-0044:follows, feat-0047:relates]
fr: [FR-45]
phu: []
created: 2026-11-30 22:15
closed: 2026-11-30 22:45
closed_by: agent
speckit_dir: specs/049-health-profile
---

# feat-0048 — Thực đơn: hồ sơ sức khỏe và mức calo khuyến nghị

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang riêng tư để người lớn tự nhập mức calo một ngày hoặc để app tính theo Mifflin–St Jeor; không gợi ý cho nhóm loại trừ; xóa hẳn được.

## 2. Yêu cầu thô
"task tiếp theo" (theo thứ tự đã định là hồ sơ sức khỏe, story 5.9)

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Mô hình dữ liệu có dị ứng, kiêng ăn; FR-45 chỉ nói mức calo. Làm đến đâu? | Chỉ mức calo (Recommended) |
| 1 | Bố cục | Người dùng mở hồ sơ sức khỏe ở đâu? | Trang riêng ở Thực đơn (Recommended) |
| 1 | Lỗi và ca biên | Với trẻ em, phụ nữ mang thai, người có bệnh nền thì xử lý thế nào? | Chỉ cho nhập tay (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Khi app tính, app lưu những gì? | Lưu cả, xóa được (Recommended) |
| 2 | Lỗi và ca biên | App lưu tuổi thế nào? | Năm sinh (Recommended) |
| 2 | Phạm vi và loại trừ | Cho chọn mấy mức vận động? | 5 mức (Recommended) |
| 2 | Phụ thuộc và rủi ro | Task tới đâu với phần so sánh thực đơn ngày và phòng Nấu cùng nhau chưa có? | Chỉ hồ sơ (Recommended) |
| 2 | Kiểm thử | Bạn tự test; task ghi yêu cầu kiểm thử nào? | Đủ bộ (Recommended) |
| 3 | Duyệt thiết kế | Mockup 8 trạng thái, gồm chữ trên giao diện, đạt chưa? | Đạt cả bộ |
| 3 | Nội dung chữ | Chữ theo mockup đạt chưa? (hỏi chung với duyệt mockup) | Đạt cả bộ |
| 3 | Dữ liệu và cách ly người dùng | Không lưu câu trả lời loại trừ; "Có" không tự xóa mức đã lưu; Tự nhập thì xóa số đo; Xóa hồ sơ là xóa hẳn có xác nhận. Đạt? | Đạt cả bộ |
| 3 | Trạng thái lỗi, rỗng, tải | Quy ước: giới hạn nhập, làm tròn, khung chờ và báo lỗi tải như trang khác, mất mạng thì chặn Lưu. Đạt? | Đạt cả bộ |
| 3 | Truy cập | Quy ước: bàn phím dùng được, vùng chạm 44px, chữ 200% không cuộn ngang. Đạt? | Đạt cả bộ |
| 3 | Chế độ sáng tối | Quy ước: token màu sẵn có, sáng và tối. Đạt? | Đạt cả bộ |
| 3 | Tài nguyên và banner | Quy ước: không thêm ảnh hay thư viện. Đạt? | Đạt cả bộ |
| 3 | Tái sử dụng registry | Dùng lại tabs, dropdown, tóm tắt lỗi, hàm đọc số, kiểm quyền; phần mới trong features/meals, bảng meal_health_profiles, route /meals/health, không chung với Hồ sơ ở Cài đặt. Đồng ý? | Đồng ý (Recommended) |

## 4. Phân tích và gợi ý
- Phụ thuộc: feat-0044 (trang Thực đơn). `compareDayCalories` (feat-0047) chưa dùng ở task này. Nơi dùng mức calo: 5.2, 5.11, 5.12.
- Rủi ro sức khỏe: số chỉ để tham khảo; câu loại trừ là tự khai, app không kiểm được. Máy chủ vẫn phải kiểm câu trả lời và tuổi, không chỉ ẩn ở giao diện.
- Rủi ro tuổi: tính từ năm sinh có thể lệch 1 so với tuổi thật, nên người 17 tuổi có thể lọt giới hạn 18; câu loại trừ "Dưới 18 tuổi" là lớp chặn thứ hai.
- Rủi ro công thức: hệ số vận động không thuộc công thức gốc; kết quả của mỗi người có thể lệch đáng kể.
- Rủi ro riêng tư: số đo là dữ liệu nhạy cảm; không ghi vào log, URL hay thông báo lỗi; không trả userId ra client. Chưa mã hóa riêng ở tầng ứng dụng.
- Mô hình dữ liệu đang ghi `age`, `allergies`, `diet_restrictions`: task sửa data-model.md thành `birth_year` và ghi hai cột kia để sau. PRD FR-45 và story 5.9 thêm "cho con bú" và việc nhóm loại trừ vẫn tự nhập được.
- FR-42 (tải dữ liệu) sau này phải gồm hồ sơ này.
- Đối chiếu nhất quán FR-001…010 với tasks.md: đều có việc; không có mục CRITICAL. AD-1: bảng thuộc loại riêng tư.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| route:/settings | Trang hồ sơ sức khỏe | Khác: Cài đặt là hồ sơ tài khoản và giao diện | Cần trang riêng | Tạo mới | Dữ liệu sức khỏe thuộc Thực đơn | Đồng ý (Recommended) |
| cmp:ProfileForm | Biểu mẫu hồ sơ sức khỏe | Khác: ProfileForm đổi tên hiển thị | Cần | Tạo mới | Khác dữ liệu và luồng | Đồng ý (Recommended) |
| fn:parseQuantity | Đọc chiều cao, cân nặng có dấu phẩy | Giống: đọc số | Cần | Tái sử dụng | Một cách đọc số | Đồng ý (Recommended) |
| cmp:RecipeLibrary | Thêm liên kết vào trang hồ sơ | Giống: trang Thực đơn | Cần | Mở rộng | Lối vào nằm trên trang sẵn có | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên file, hàm, component mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- DB: bảng `meal_health_profiles` trong `src/db/schema.ts` và migration mới (sau 0018): `user_id` khóa chính, FK users xóa theo (cascade); `birth_year`, `sex`, `height_cm`, `weight_kg`, `activity_level` cho phép null; `target_kcal` int not null; `target_source` `manual|computed`; `created_at`, `updated_at`. Nên có check: nguồn computed thì năm số đo không null, manual thì null.
- `features/meals/health.ts` (thuần, AD-6): `ACTIVITY_LEVELS` (khóa và hệ số), `HEALTH_LIMITS`, `computeTargetKcal`.
- Zod trong `features/meals/schema.ts`: hợp nhất phân biệt theo cách đặt (`computed` gồm eligible="no" và số đo; `manual` gồm targetKcal). `computed` không nhận targetKcal.
- `queries.ts`: `getHealthProfile(userId)` cho trang; `getTargetKcal(userId)` chỉ trả số hoặc null. Không trả userId.
- `actions.ts`: `saveHealthProfileAction` (upsert theo user), `deleteHealthProfileAction` (xóa theo user); dùng safeAction, ownedBy; không nhận id hồ sơ hay userId từ client.
- Giao diện: `src/app/(site)/meals/health/page.tsx` (kèm khung chờ, lỗi), component `HealthProfileForm`; liên kết trong `RecipeLibrary` hoặc trang /meals. Tabs 2 mục và dropdown 5 mục theo DESIGN.md "Nhóm chọn một"; `FormErrorSummary`; nút Lưu `requiresOnline`; hộp xác nhận dùng Dialog sẵn có.
- Chuỗi ở `vi.ts`; thẻ kết quả dùng token `card-orange`.
- Tài liệu: PRD FR-45, epics.md story 5.9, data-model.md, deferred-work.
- Kiểm thử: Vitest (công thức, giới hạn, schema); test:db (lưu, đổi cách đặt, xóa, cách ly hai tài khoản, từ chối khi eligible không phải "no"); trình duyệt theo mockup.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0048/](design/feat-0048/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0048/ui-ux-pro-max.md](design/feat-0048/ui-ux-pro-max.md)
- Mã duyệt: `f8adee89` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0048/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt f8adee89 — nguyên văn người dùng: «duyệt f8adee89» (2026-11-30 22:15)

## 8. Phạm vi và tiêu chí chấp nhận
- Hai ca mẫu ra 1.660 và 1.890 (SC-001); biên tuổi 18 và 100, cao, nặng, tự nhập đúng giới hạn (FR-003…005).
- Trả lời "Có" hoặc chưa trả lời: không hiện số gợi ý; gửi thẳng lên máy chủ cũng bị từ chối (FR-002, FR-006, SC-002).
- Client gửi kèm số calo khi App tính thì máy chủ không dùng số đó (FR-006).
- Lưu Tự nhập xóa số đo; xóa hồ sơ không còn dòng dữ liệu; xóa tài khoản xóa theo (FR-007, FR-008).
- Tài khoản B không đọc, sửa, xóa được hồ sơ của A (FR-009, SC-003).
- Khớp mockup ở 390/768/1280 sáng và tối, 375px và chữ 200%, dùng được bằng bàn phím (FR-001, FR-010).

## 9. Checklist
- [x] health.ts: hệ số, giới hạn, computeTargetKcal, có Vitest
- [x] Bảng meal_health_profiles và migration
- [x] Schema, queries, actions; máy chủ tự tính và kiểm câu loại trừ
- [x] test:db: lưu, đổi cách đặt, xóa, từ chối, cách ly hai tài khoản
- [x] Trang /meals/health, HealthProfileForm, liên kết từ trang Thực đơn, khung chờ và lỗi
- [x] Sửa PRD FR-45, epics.md story 5.9, data-model.md; ghi deferred-work
- [x] Kiểm trình duyệt, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ tbl:meal_health_profiles
+ route:/meals/health
+ mod:meals-health
+ const:ACTIVITY_LEVELS
+ const:HEALTH_LIMITS
+ fn:computeTargetKcal
+ fn:getHealthProfile
+ fn:getTargetKcal
+ act:saveHealthProfileAction
+ act:deleteHealthProfileAction
+ cmp:HealthProfileForm
~ cmp:RecipeLibrary
~ mod:meals

## 11. Nhật ký task
- 2026-11-30 22:15 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-30 22:16 · started · ready → in-progress
- 2026-11-30 22:45 · review · in-progress → review
- 2026-11-30 22:45 · done · Thực đơn: thêm trang hồ sơ sức khỏe riêng tư /meals/health để tính mức calo khuyến nghị theo Mifflin–St Jeor hoặc tự nhập, không gợi ý cho nhóm loại trừ, xóa hẳn được.

## 12. Kết quả và Report
Đã hoàn thành tính năng Hồ sơ sức khỏe và mức calo khuyến nghị một ngày cho khu vực Thực đơn:

- **Đã làm:**
  - Tạo module thuần `src/features/meals/health.ts` (`ACTIVITY_LEVELS`, `HEALTH_LIMITS`, `computeTargetKcal`) theo công thức Mifflin–St Jeor nhân 5 hệ số vận động, làm tròn đến 10 kcal, tính tuổi theo năm giờ Việt Nam; kèm 8 unit test Vitest trong `src/features/meals/health.test.ts` (gồm hai ca mẫu 1.660 và 1.890 kcal/ngày).
  - Thêm bảng riêng tư `meal_health_profiles` trong `src/db/schema.ts` (khóa chính `user_id` cascade theo `users`, các CHECK biên số đo và ràng buộc `computed` vs `manual`) cùng migration `src/db/migrations/0019_meal_health_profiles.sql`.
  - Thêm schema Zod phân biệt theo `mode` (`healthProfileSchema`), truy vấn `getHealthProfile`, `getTargetKcal` (không trả `userId`), Server Actions `saveHealthProfileAction` (máy chủ tự tính lại và kiểm câu loại trừ, bỏ qua `targetKcal` gửi thừa; chế độ Tự nhập xóa sạch 5 số đo) và `deleteHealthProfileAction` (xóa hẳn theo `user_id`).
  - Xây dựng trang `/meals/health` (kèm `HealthSkeleton`, `error.tsx`), `HealthProfileForm` theo đúng 8 trạng thái mockup, và lối vào "Hồ sơ sức khỏe" trên `RecipeLibrary` (`/meals`); toàn bộ chuỗi nằm ở `src/lib/i18n/vi.ts`.
  - Cập nhật PRD FR-45, `epics.md` story 5.9, `data-model.md`, `deferred-work.md` và đăng ký đầy đủ 13 mục vào `docs/project-state/`.
- **Kiểm thử:**
  - Vitest: 28/28 file, 266/266 test đạt (gồm 8/8 test mới của `health.test.ts`).
  - `test:db` (Postgres thật): 12/12 file, 129/129 test đạt (gồm 5/5 test mới trong `tests/db/meal-health.test.ts` cho lưu, đổi cách đặt, xóa, cascade, từ chối câu loại trừ và cách ly hai tài khoản).
  - `tsc --noEmit`: 0 lỗi; `eslint`: 0 lỗi; `next build --webpack`: thành công (Turbopack gặp lỗi nội bộ khi spawn worker trong phiên dev đang chạy nên xác minh production build bằng `--webpack`).
  - Trình duyệt (Playwright): kiểm tra đủ luồng, bàn phím, 375px chữ 200% (0px cuộn ngang, 0 lỗi console/page) và chụp 7 ảnh màn hình trong `design/feat-0048/screens/` (`ho-so-390-light.png`, `ho-so-390-dark.png`, `ho-so-768-light.png`, `ho-so-768-dark.png`, `ho-so-1280-light.png`, `ho-so-1280-dark.png`, `ho-so-375-light-chu-200.png`).
  - `registry.py check` và `validate.py`: xanh.
- **Lệch kế hoạch:** Không có lệch về yêu cầu hay giao diện; production build chạy cờ `--webpack` do Turbopack gặp lỗi nội bộ khi chạy song song với server dev.
- **Việc còn lại:** Đã ghi vào `deferred-work.md` (dị ứng/kiêng ăn, nối `getTargetKcal` vào Story 5.2/5.11/5.12, bổ sung vào FR-42 xuất dữ liệu cá nhân).

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát đủ AD-1..AD-10, kiểm quyền user_id, tự tính ở máy chủ, kiểm câu loại trừ, xóa hẳn + cascade, giao diện khớp mockup sáng/tối ở 390/768/1280 và chữ 200%, 0 phát hiện mở.

