---
id: feat-0009
type: feat
epic: "1"
story: "1.2"
title: "Chuỗi giao diện và ngày giờ nền tảng"
description: "Tạo src/lib/i18n/vi.ts với t(key) an toàn kiểu và src/lib/dates.ts (múi giờ Asia/Ho_Chi_Minh, tuần bắt đầu thứ Hai, định dạng vi-VN) kèm Vitest."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR6, AR10, NFR-5, NFR-6]
created: 2026-11-23 13:30
closed: 2026-11-23 13:32
closed_by: agent
speckit_dir: specs/005-i18n-dates-foundation
---

# feat-0009 — Chuỗi giao diện và ngày giờ nền tảng

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Tạo src/lib/i18n/vi.ts với t(key) an toàn kiểu và src/lib/dates.ts (múi giờ Asia/Ho_Chi_Minh, tuần bắt đầu thứ Hai, định dạng vi-VN) kèm Vitest.

## 2. Yêu cầu thô
Dựa trên epics và story tạo task tiếp theo (Story 1.2 — Chuỗi giao diện và ngày giờ nền tảng, Epic 1).

## 3. Làm rõ (phỏng vấn của Spec Kit)
Phiên 2026-11-23 (Spec Kit làm rõ, người dùng trả lời): trùng registry (const:vi, const:DEFAULT_TIMEZONE, mod:lib-dates, đều planned) → Tái sử dụng; thư viện ngày → date-fns + @date-fns/tz; phạm vi dates.ts → tối thiểu theo story (toLocalDate, startOfWeek, startOfMonth, formatLongDate, DEFAULT_TIMEZONE); dạng vi.ts → object lồng as const + hàm t(key) an toàn kiểu.
Đối chiếu trùng lặp (registry find: chuỗi, i18n, ngày, dates, múi giờ, Intl, tuần, vi.ts): có 3 mục planned nêu trên; không có hàm ngày giờ hay t() nào đã tồn tại.

## 4. Phân tích và gợi ý
Phân tích: (1) AD-4: hàm thuần nhận `now` và múi giờ, không `new Date()` trong hàm; test truyền `now` cố định; (2) AD-8: chuỗi đi qua `t(key)` kiểu an toàn (đường dẫn khóa suy từ kiểu của `vi`); (3) `Intl` vi-VN có thể trả "Chủ Nhật" (hoa N) tùy ICU của Node → test ghim kết quả thực tế và chuẩn hóa theo mẫu story "Chủ nhật" nếu lệch; (4) biên nửa đêm: 2026-11-22T16:59Z là 23:59 ngày 22 ở Asia/Ho_Chi_Minh, 17:00Z là 00:00 ngày 23 — test cả hai; (5) tuần bắt đầu thứ Hai, Chủ nhật thuộc tuần trước (test 2026-11-22 → 2026-11-16); (6) thêm date-fns 4 và @date-fns/tz là phụ thuộc mới đúng Stack; (7) không thêm hàm ngoài phạm vi tối thiểu (addDays, greeting… để story sau); (8) không số/tiền ở đây (money.ts thuộc Story 3.1); (9) test chạy môi trường node, đặt tại tests/unit.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| const:vi (planned, src/lib/i18n/vi.ts) | hiện thực vi.ts + hàm t(key) | giống: cùng file và mục đích AD-8; khác: thêm hàm t kiểu an toàn | cao | Tái sử dụng | chuyển const:vi planned → active bằng chính file này; t đăng ký mới fn:t | Tái sử dụng (Recommended) |
| const:DEFAULT_TIMEZONE (planned, src/lib/dates.ts) | hằng 'Asia/Ho_Chi_Minh' | giống hoàn toàn | cao | Tái sử dụng | chuyển planned → active | Tái sử dụng (Recommended) |
| mod:lib-dates (planned, src/lib/dates.ts) | hiện thực các hàm ngày giờ | giống: cùng file; khác: có danh sách hàm cụ thể | cao | Tái sử dụng | chuyển planned → active, hàm đăng ký fn:* riêng | Tái sử dụng (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: nền tảng chuỗi giao diện và ngày giờ; không đổi UI. Vị trí theo docs/project-state/locations.md (`src/lib/i18n/vi.ts`, `src/lib/dates.ts`, `tests/unit`).
1. Cài `date-fns` (4.x) và `@date-fns/tz` bằng pnpm (PATH ưu tiên /opt/homebrew/bin); ghi số phiên bản thật vào mục Stack của ARCHITECTURE-SPINE.md.
2. `src/lib/i18n/vi.ts`: `export const vi = { common: {…}, … } as const`; `t(key: Path<typeof vi>): string` kiểu an toàn (kiểu `Path` suy từ `vi`, không thêm thư viện). Vài khóa chung (ví dụ app.name, common.save/cancel) đủ để chứng minh.
3. `src/lib/dates.ts` (hàm thuần, nhận now/múi giờ, ngày dạng `YYYY-MM-DD`): `DEFAULT_TIMEZONE = 'Asia/Ho_Chi_Minh'`; `toLocalDate(now: Date, tz = DEFAULT_TIMEZONE): string`; `startOfWeek(date: string): string` (thứ Hai); `startOfMonth(date: string): string`; `formatLongDate(date: string): string` qua `Intl` vi-VN, dạng "Chủ nhật, 22 tháng 11, 2026".
4. Test `tests/unit/dates.test.ts` và `tests/unit/i18n.test.ts`: biên nửa đêm (16:59Z/17:00Z), đổi tuần (CN→T2), đổi tháng, chuyển múi giờ (cùng `now`, tz khác → ngày khác), `t()` trả đúng chuỗi.
5. Registry (khi in-progress, bằng registry.py): `update/add` để `const:vi`, `const:DEFAULT_TIMEZONE`, `mod:lib-dates` planned → active; `add` fn:t, fn:toLocalDate, fn:startOfWeek, fn:startOfMonth, fn:formatLongDate.
6. Kiểm: `pnpm test`, `pnpm lint`, `pnpm build`, `registry.py check`, `validate.py`.
Không tạo: money.ts, aggregate-types.ts, hàm ngoài danh sách, thư mục utils/helpers.

## 7. Xác nhận của người dùng
Xác nhận, tạo task (Recommended) — người dùng, 2026-11-23, sau khi Spec Kit hỏi 4 câu làm rõ (trùng registry, thư viện ngày, phạm vi dates, dạng i18n) và tra registry

## 8. Phạm vi và tiêu chí chấp nhận
- Cho `src/lib/i18n/vi.ts`, khi một component cần chữ, thì lấy theo khóa qua `t(key)`, khóa sai lỗi lúc biên dịch; ngày định dạng bằng `Intl` locale `vi-VN` ("Chủ nhật, 22 tháng 11, 2026").
- Cho `src/lib/dates.ts` nhận `now` và múi giờ, khi quy ngày theo `Asia/Ho_Chi_Minh`, thì đúng ở biên nửa đêm; tuần bắt đầu thứ Hai.
- Cho các hàm thuần trên, khi chạy Vitest, thì có test cho biên đổi ngày, đổi tuần, đổi tháng và chuyển múi giờ.
- `pnpm test`, `pnpm lint`, `pnpm build`, `registry.py check`, `validate.py` xanh; `const:vi`, `const:DEFAULT_TIMEZONE`, `mod:lib-dates` ở trạng thái active.

## 9. Checklist
- [x] Cài date-fns và @date-fns/tz; ghi phiên bản thật vào mục Stack của ARCHITECTURE-SPINE.md
- [x] src/lib/i18n/vi.ts với vi (as const) và t(key) an toàn kiểu; test Vitest
- [x] src/lib/dates.ts: DEFAULT_TIMEZONE, toLocalDate, startOfWeek, startOfMonth, formatLongDate
- [x] Test dates: biên nửa đêm, đổi tuần (Chủ nhật → thứ Hai), đổi tháng, chuyển múi giờ, định dạng vi-VN
- [x] Không gọi new Date() trong hàm nghiệp vụ; không thêm hàm ngoài phạm vi
- [x] Registry: const:vi, const:DEFAULT_TIMEZONE, mod:lib-dates planned → active; add fn:t, toLocalDate, startOfWeek, startOfMonth, formatLongDate
- [x] Kiểm: pnpm test, pnpm lint, pnpm build, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ const:vi
~ const:DEFAULT_TIMEZONE
~ mod:lib-dates
+ fn:t
+ fn:toLocalDate
+ fn:startOfWeek
+ fn:startOfMonth
+ fn:formatLongDate

## 11. Nhật ký task
- 2026-11-23 13:30 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-11-23 13:31 · started · ready → in-progress
- 2026-11-23 13:32 · review · in-progress → review
- 2026-11-23 13:32 · done · Chuỗi giao diện t(key) và hàm ngày giờ nền tảng (múi giờ VN, tuần thứ Hai, định dạng vi-VN)

## 12. Kết quả và Report
Đã làm: cài date-fns 4.4.0 và @date-fns/tz 1.5.0; src/lib/i18n/vi.ts (vi as const + t(key) an toàn kiểu); src/lib/dates.ts (DEFAULT_TIMEZONE, toLocalDate, startOfWeek thứ Hai, startOfMonth, formatLongDate vi-VN, chuẩn hóa "Chủ Nhật" → "Chủ nhật"); 2 file Vitest (11 test: biên nửa đêm, đổi tuần/tháng/năm, chuyển múi giờ, khóa sai lỗi biên dịch). Registry: const:vi, DEFAULT_TIMEZONE, mod:lib-dates → active; thêm 5 fn:*; Stack ghi phiên bản thật. Kiểm thử: pnpm test, lint, tsc, build, registry check, validate đều xanh. Lệch kế hoạch: không. Việc còn lại: chưa dùng t() trong trang (Story sau); vitest.config.ts báo cảnh báo ESM của Vite (không ảnh hưởng).

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát: không phát hiện

