Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- DB: bảng `quotes` (`id`, `user_id` fk cascade, `text`, `source` null, `favorite` bool mặc định false, `deleted_at` null, `created_at`, `updated_at`), chỉ mục `(user_id, created_at)`; migration bằng `drizzle-kit generate`.
- `features/notes/constants.ts`: `QUOTE_TEXT_MAX = 500`, `QUOTE_SOURCE_MAX = 100`.
- `features/notes/logic.ts`: `pickRandomQuote` (chọn đều, loại câu đang hiện, nhận hàm ngẫu nhiên để test).
- `features/notes/schema.ts`: `saveQuoteSchema`, `setQuoteFavoriteSchema`, `parseNotesTab`.
- `features/notes/queries.ts`: `listQuotes` (chưa xóa, mới thêm trước).
- `features/notes/actions.ts`: `saveQuoteAction`, `setQuoteFavoriteAction`, `deleteQuoteAction`, `restoreQuoteAction`.
- `features/notes/components/`: `NotesTabs`, `RandomQuoteCard`, `QuoteList`, `QuoteSheet` (mới); mở rộng `NoteList`.
- `app/(site)/notes/page.tsx` đọc `?tab=`; cập nhật `loading.tsx`.
- Dùng lại `SegmentedNav`, `Sheet`, `DiscardDialog`, `EmptyState`, `OfflineBanner` hoặc banner Ghi chú, `notifyUndo`, `notifyError`, `useRequireOnline`, `ownedBy`.
- Chuỗi ở `src/lib/i18n/vi.ts`; `data-model.md` mục 7 (`quotes`).
