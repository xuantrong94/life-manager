# Báo cáo rà soát mã nguồn — `feat-0029`

- **Task:** `feat-0029` — Story 3.3: Thu chi — Tổng quan tháng và lọc Giao dịch (FR-21, UX-DR6)
- **Người rà soát:** `bmad-code-review`
- **Ngày rà soát:** 2026-11-24
- **Kết luận:** **ĐẠT (APPROVED)** — sẵn sàng đóng task (`done`).

## 1. Đối chiếu Tiêu chí nghiệm thu (AC) & Ràng buộc kiến trúc (AD-1..9)

1. **Tab Tổng quan mặc định & 4 tab chuyển đổi giữ bộ lọc (`FinanceTabs`, `parseFinanceTab`, `parseFinanceMonthView`)**:
   - `/finance` mặc định mở tab `"Tổng quan"` (`overview`), chuyển đổi mượt giữa 4 tab `Tổng quan` / `Giao dịch` / `Ví` / `Danh mục` (chip cao 44px, `aria-current="page"`).
   - Khi chuyển qua lại giữa `Tổng quan` và `Giao dịch`, các tham số URL `?month=YYYY-MM&category=<uuid>&wallet=<uuid>` được bảo toàn qua `buildFinanceHref`.
2. **3 thẻ Tổng thu / Tổng chi / Còn lại & Phân rã Chi theo danh mục (`FinanceOverview`, UX-DR6, AD-3, AD-7)**:
   - 3 thẻ chỉ số dùng đúng token màu pastel (`bg-card-green`, `bg-card-pink`, `bg-card-blue`) với chữ `text-ink-primary` tương phản cao.
   - Hiển thị rút gọn `formatVndShort` trên màn hình hẹp (`md:hidden`) và đầy đủ `formatVnd` từ `md:` trở lên, kèm `.sr-only` luôn đọc số tiền đầy đủ cho trình đọc màn hình.
   - Khi `balanceVnd < 0`, thẻ Còn lại hiển thị số âm màu `text-danger` kèm nhãn chữ `"Vượt thu"` (`border-danger text-danger`), không chỉ dựa vào màu sắc.
   - Khối `"Chi theo danh mục"` hiển thị từng Danh mục chi có phát sinh trong tháng kèm `ProgressBar` (`role="progressbar"`, nhãn chữ `{formatVnd} · {percent}%`) và liên kết điều hướng trực tiếp sang `/finance?tab=transactions&month=...&category=<id>`.
3. **Điều hướng tháng & Bộ lọc Danh mục / Ví (`FinanceMonthNav`, `FinanceFilters`)**:
   - `FinanceMonthNav` có nút `‹` (`Tháng trước`), nhãn tháng `formatMonthYear` (`aria-live="polite"`), `›` (`Tháng sau`) và `"Hôm nay"` đều cao ≥ 44px; vô hiệu hóa ở biên `2000-01` và `2100-12`.
   - `FinanceFilters` có 2 `<select>` gắn `<label>` rõ ràng cho Danh mục và Ví (hiển thị cả mục đã ẩn với hậu tố `" (đã ẩn)"` để lọc lịch sử) cùng liên kết `"Xóa lọc"` khi có bộ lọc đang bật.
4. **Cách ly dữ liệu người dùng & Truy vấn tổng hợp (`queries.ts`, AD-1)**:
   - `getMonthSummary`, `getExpenseByCategory`, `listTransactionsInMonth` đều kiểm tra `ownedBy` trên `fin_transactions`, `fin_accounts`, `fin_categories`, loại trừ giao dịch xóa mềm (`deleted_at IS NULL`) và tự bỏ qua `categoryId`/`walletId` không thuộc người dùng hiện tại.

## 2. Kết quả kiểm định chất lượng

- `eslint .`: Pass (0 lỗi, 0 cảnh báo)
- `tsc --noEmit`: Pass
- `vitest run` (Unit tests): 14/14 file pass (102/102 tests pass)
- `vitest run -c vitest.db.config.mts tests/db/finance.test.ts` (DB tests): 10/10 tests pass
- `registry.py check` & `validate.py`: Pass (`OK: registry khớp mã nguồn`, `OK: 29 task hợp lệ`)
- Kiểm tra trực tiếp trên trình duyệt (`http://localhost:3000/finance`): Đã xác minh đầy đủ luồng tương tác và lưu 6 ảnh chụp màn hình vào `design/feat-0029/screens/` (`390-light.png`, `768-light.png`, `1280-light.png`, `390-dark.png`, `768-dark.png`, `1280-dark.png`).
