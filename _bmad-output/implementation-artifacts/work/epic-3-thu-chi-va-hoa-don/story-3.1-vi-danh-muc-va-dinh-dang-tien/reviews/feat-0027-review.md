# Báo cáo rà soát mã nguồn — `feat-0027` (Story 3.1: Ví, Danh mục và định dạng tiền)

- **Task:** `feat-0027` — Thu chi: Ví, Danh mục và định dạng tiền (`money.ts`, bảng, bộ mặc định, trang quản lý, ẩn/hiện)
- **Story / Epic:** `epic-3-thu-chi-va-hoa-don` / `story-3.1-vi-danh-muc-va-dinh-dang-tien`
- **FR:** `FR-19`, `FR-25`
- **Người rà soát:** `bmad-code-review`
- **Kết luận:** **PASS** (`open_findings = 0`)

## 1. Đã làm gì & Đối chiếu Constitution (AD-1…AD-9)
1. **Định dạng và đọc tiền VND (`src/lib/money.ts`, AD-3, FR-25):**
   - Hiện thực `formatVnd`, `formatVndShort`, `parseVnd` chỉ dùng số học nguyên (`BigInt` + chuỗi, không `Intl`, không nhân/chia số thực dấu phẩy động).
   - Hỗ trợ khứ hồi `parseVnd(formatVnd(n)) === n` từ `0` đến `10^13` (`MAX_VND`), đọc được `"17.600.000"`, `"17600000"`, `"17,6tr"`, `"45k"`, `"1,2 tỷ"`, từ chối số âm, phần lẻ không hậu tố, chuỗi hỏng hoặc vượt `10^13`.
2. **Database & Migration (AD-9):**
   - Tạo bảng `fin_accounts` (Ví: `id`, `user_id` fk cascade, `name`, `kind`, `archived_at`, timestamps + index `user_id`) và `fin_categories` (Danh mục: `id`, `user_id` fk cascade, `name`, `kind`, `icon`, `color`, `archived_at`, timestamps + index `user_id`) trong `src/db/schema.ts`.
   - Sinh và áp dụng migration `src/db/migrations/0008_shiny_ma_gnuci.sql`.
3. **Logic thuần & Schema (`src/features/finance/logic.ts`, `src/features/finance/schema.ts`, AD-6):**
   - Khai báo `DEFAULT_CATEGORIES` (8 chi + 3 thu), `CATEGORY_ICONS` (12 icon Lucide), `CATEGORY_COLORS` (6 màu token `card-*`), `normalizeFinanceName`, `isDuplicateName`, `canArchiveWallet`, cùng các schema Zod `parseFinanceTab`, `walletSchema`, `updateWalletSchema`, `categorySchema`, `updateCategorySchema`, `archiveSchema`.
4. **Truy vấn & Server Actions (`src/features/finance/queries.ts`, `src/features/finance/actions.ts`, AD-1, AD-2):**
   - `ensureFinanceDefaults(userId)` chạy trong một giao dịch DB có khóa tư vấn `pg_advisory_xact_lock(hashtext(userId))` để idempotent ngay cả khi mở nhiều tab cùng lúc, và kiểm tra cả hàng đã ẩn để không gieo lại khi người dùng ẩn hết.
   - `listWallets`, `listActiveWallets`, `listCategories`, `listActiveCategories` lọc theo `ownedBy(..., userId)`.
   - 6 Server Actions (`createWalletAction`, `updateWalletAction`, `setWalletArchivedAction`, `createCategoryAction`, `updateCategoryAction`, `setCategoryArchivedAction`) dùng `safeAction` + `ownedBy`/`ownedById`, kiểm trùng tên không phân biệt hoa thường & khoảng trắng thừa, giới hạn 30 Ví / 100 Danh mục, khóa loại thu/chi khi sửa Danh mục và chặn ẩn Ví đang hoạt động cuối cùng.
5. **Giao diện `/finance` & Chuỗi tiếng Việt (AD-7, AD-8):**
   - Dựng `src/app/(site)/finance/page.tsx` (Suspense + skeleton khớp kích thước) và `FinanceTabs`, `WalletList`, `WalletSheet`, `CategoryList`, `CategorySheet`.
   - Mọi chuỗi đặt trong `src/lib/i18n/vi.ts` (`finance.*`), chỉ dùng token màu (`bg-card-*`, `text-ink-*`, `border-field`, `border-hairline`), không có mã màu hex cứng.

## 2. Kết quả kiểm thử & Ảnh chụp màn hình (`screens/`)
- **Unit tests (`pnpm test` / `vitest run`):** 14 file, 94/94 test PASS (gồm `tests/unit/money.test.ts` và `tests/unit/finance.test.ts`).
- **DB integration tests (`pnpm test:db` / `vitest run -c vitest.db.config.mts`):** 5 file, 45/45 test PASS (gồm `tests/db/finance.test.ts`: gieo mặc định song song idempotent, ẩn hết không gieo lại, thêm/sửa/ẩn Ví & Danh mục, chặn ẩn Ví hoạt động cuối cùng, chặn trùng tên & vượt 30 Ví, loại mục ẩn khỏi `listActiveWallets`/`listActiveCategories`, cách ly dữ liệu giữa người dùng A và B).
- **Lint & Typecheck (`eslint .`, `tsc --noEmit`):** PASS, 0 lỗi.
- **Registry & Task validation (`registry.py check`, `validate.py`):** PASS, 100% khớp mã nguồn.
- **Kiểm tra trình duyệt & Ảnh chụp (`design/feat-0027/screens/`):** Đã xác minh trên `http://localhost:3000/finance` và lưu đủ 6 ảnh chụp màn hình (`390x844`, `768x800`, `1280x800` × `light`/`dark`) trong `design/feat-0027/screens/`.

## 3. Lệch kế hoạch & Việc còn lại
- **Lệch kế hoạch:** Không có.
- **Việc còn lại:** Không có (Story 3.1 đã hoàn thành).
- **Phát hiện còn mở (Open Findings):** `0`.
