Phạm vi: Story 3.1 (FR-19, FR-25): tiền VND, Ví và Danh mục; có migration; không thêm dependency. Vị trí theo docs/project-state/locations.md.
1. `src/lib/money.ts` (thuần, AD-3): `formatVnd`, `formatVndShort`, `parseVnd`, `MAX_VND` (10^13); chỉ số nguyên.
2. `src/db/schema.ts`: bảng `fin_accounts`, `fin_categories`; migration `0008` bằng `pnpm drizzle-kit generate`.
3. `src/features/finance/logic.ts` (thuần, AD-6): `DEFAULT_CATEGORIES`, `DEFAULT_WALLET`, `CATEGORY_ICONS`, `CATEGORY_COLORS`, `WALLET_KINDS`, `normalizeFinanceName`, `isDuplicateName`, `splitArchived`, `canArchiveWallet`.
4. `src/features/finance/schema.ts`: Zod `walletSchema`, `updateWalletSchema`, `categorySchema`, `updateCategorySchema`, `archiveSchema`.
5. `src/features/finance/queries.ts`: `ensureFinanceDefaults(userId)` (giao dịch + advisory lock, idempotent), `listWallets`, `listCategories`, `listActiveWallets`, `listActiveCategories` (mọi truy vấn `ownedBy`, AD-1).
6. `src/features/finance/actions.ts`: 6 Server Action (`safeAction` + `requireUser` + `ownedById`), kiểm tên trùng, giới hạn số lượng, không ẩn Ví cuối cùng, `revalidatePath("/finance")`.
7. Giao diện: `src/app/(site)/finance/page.tsx` (Suspense + `?tab=`), `src/features/finance/components/{FinanceTabs,WalletList,WalletSheet,CategoryList,CategorySheet}.tsx`, tái dùng `Sheet`, `Chip`, `EmptyState`, `DropdownMenu`, `OnlineProvider`.
8. `src/lib/i18n/vi.ts`: khóa `finance.*`; không chuỗi cứng; màu bằng token.
9. Kiểm thử: `tests/unit/money.test.ts`, `tests/unit/finance.test.ts`, `tests/db/finance.test.ts` (gieo idempotent và song song, thêm/sửa/ẩn, cách ly A/B, tên trùng, giới hạn, ẩn Ví cuối); trình duyệt sáng/tối 375/1280, sheet, ẩn/hiện, đo tương phản, chữ 200%; registry check; validate.
10. Tài liệu: `epics.md` Story 3.1 ghi đã làm; registry: đổi các mục `planned` thành `active`, thêm mục mới; ghi trong report.
