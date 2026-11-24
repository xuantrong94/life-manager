# Báo cáo rà soát mã nguồn — `feat-0025` (Story 2.7: Sự kiện lặp)

- **Task:** `feat-0025` — Sự kiện lặp (hằng ngày, hằng tuần, hằng tháng, hằng năm, đến ngày tùy chọn, mở rộng khi đọc trên lưới và danh sách ngày, sửa và xóa áp dụng cả chuỗi)
- **Story / Epic:** `epic-2-lich-va-to-do` / `story-2.7-su-kien-lap`
- **FR:** `FR-10`
- **Người rà soát:** `bmad-code-review`
- **Kết luận:** **PASS** (`open_findings = 0`)

## 1. Đối chiếu Constitution & Ràng buộc kiến trúc (AD-1…AD-9)
- **AD-1 (Cách ly theo `user_id` & truy cập DB):** `listEventsInRange`, `createEventAction`, `updateEventAction`, `deleteEventAction`, `restoreEventAction` đều lọc qua `ownedBy` / `ownedById` và `isNull(events.deletedAt)`. Không có import `db` ngoài `queries.ts`/`actions.ts` (`tests/unit/eslint-db-rule.test.ts` PASS).
- **AD-2 (Khuôn `ActionResult<T>`):** `createEventAction` và `updateEventAction` kiểm tra `eventSchema` + `validateEventRepeat` và trả `{ ok, data | error }` với thông điệp tiếng Việt từ `vi.ts`.
- **AD-4 (UTC & ngày dương lịch):** Mọi phép tính ngày lặp (`expandEventOccurrences`, `minRepeatGapDays`, `addMonths`, `isoWeekday`) chạy thuần trên chuỗi `YYYY-MM-DD`, độc lập múi giờ máy; kẹp ngày 29–31 hằng tháng và 29/02 hằng năm qua năm thường/năm nhuận hoạt động chính xác.
- **AD-6 (Logic thuần ở `logic.ts`):** `minRepeatGapDays`, `validateEventRepeat`, `describeEventRepeat`, `expandEventOccurrences`, `groupEventsByDate`, `describeEventDay` là hàm thuần không phụ thuộc React hay DB, có đầy đủ unit test Vitest.
- **AD-7 & AD-8 (Token màu & chuỗi tiếng Việt `vi.ts`):** Không có mã màu hex hard-code trong component; toàn bộ nhãn, ghi chú sửa cả chuỗi, menu `"Sửa cả chuỗi"` / `"Xóa cả chuỗi"`, toast `"Đã xóa cả chuỗi sự kiện lặp"` và thông báo lỗi đều đặt trong `src/lib/i18n/vi.ts`.
- **AD-9 (Migration Drizzle):** Đã sinh và áp dụng migration `src/db/migrations/0006_clean_medusa.sql` bổ sung 3 cột `repeat`, `repeat_days`, `repeat_until` vào bảng `events`.

## 2. Kết quả kiểm thử & Cổng chất lượng
- **Unit tests (`vitest run`):** 12 file, 80/80 test PASS.
- **DB integration tests (`vitest run -c vitest.db.config.mts`):** 4 file, 38/38 test PASS (gồm tạo/sửa/xóa mềm/khôi phục chuỗi lặp, truy vấn `listEventsInRange` qua các tháng/năm, kẹp 31 → 28/02, chặn sự kiện dài hơn chu kỳ lặp, cách ly dữ liệu giữa người dùng A và B).
- **Lint & Typecheck (`eslint .`, `tsc --noEmit`):** PASS, 0 lỗi.
- **Registry & Task validation (`registry.py check`, `validate.py`):** PASS, 100% khớp mã nguồn.
- **Kiểm tra giao diện trình duyệt & Accessibility:** Đã xác minh trên `http://localhost:3000/calendar` và chụp đủ 6 ảnh (`390x844`, `768x800`, `1280x800` × Sáng/Tối) tại `design/feat-0025/screens/`.

## 3. Phát hiện còn mở (Open Findings)
- Không có (`0`).
