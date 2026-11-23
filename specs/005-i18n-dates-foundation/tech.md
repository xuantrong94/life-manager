Phạm vi: nền tảng chuỗi giao diện và ngày giờ; không đổi UI. Vị trí theo docs/project-state/locations.md (`src/lib/i18n/vi.ts`, `src/lib/dates.ts`, `tests/unit`).
1. Cài `date-fns` (4.x) và `@date-fns/tz` bằng pnpm (PATH ưu tiên /opt/homebrew/bin); ghi số phiên bản thật vào mục Stack của ARCHITECTURE-SPINE.md.
2. `src/lib/i18n/vi.ts`: `export const vi = { common: {…}, … } as const`; `t(key: Path<typeof vi>): string` kiểu an toàn (kiểu `Path` suy từ `vi`, không thêm thư viện). Vài khóa chung (ví dụ app.name, common.save/cancel) đủ để chứng minh.
3. `src/lib/dates.ts` (hàm thuần, nhận now/múi giờ, ngày dạng `YYYY-MM-DD`): `DEFAULT_TIMEZONE = 'Asia/Ho_Chi_Minh'`; `toLocalDate(now: Date, tz = DEFAULT_TIMEZONE): string`; `startOfWeek(date: string): string` (thứ Hai); `startOfMonth(date: string): string`; `formatLongDate(date: string): string` qua `Intl` vi-VN, dạng "Chủ nhật, 22 tháng 11, 2026".
4. Test `tests/unit/dates.test.ts` và `tests/unit/i18n.test.ts`: biên nửa đêm (16:59Z/17:00Z), đổi tuần (CN→T2), đổi tháng, chuyển múi giờ (cùng `now`, tz khác → ngày khác), `t()` trả đúng chuỗi.
5. Registry (khi in-progress, bằng registry.py): `update/add` để `const:vi`, `const:DEFAULT_TIMEZONE`, `mod:lib-dates` planned → active; `add` fn:t, fn:toLocalDate, fn:startOfWeek, fn:startOfMonth, fn:formatLongDate.
6. Kiểm: `pnpm test`, `pnpm lint`, `pnpm build`, `registry.py check`, `validate.py`.
Không tạo: money.ts, aggregate-types.ts, hàm ngoài danh sách, thư mục utils/helpers.
