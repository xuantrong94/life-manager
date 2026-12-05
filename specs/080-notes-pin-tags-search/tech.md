Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- DB: `notes.pinned boolean not null default false`; bảng `note_tags` (`id`, `user_id`, `note_id` fk cascade, `tag`, `created_at`), unique `(user_id, note_id, lower(tag))`; migration bằng `drizzle-kit generate`.
- `src/lib/search-key.ts`: `toSearchKey` (chuyển từ `toRecipeSearchKey`, giữ hành vi); Công thức dùng lại.
- `features/notes/constants.ts`: `NOTE_TAGS_MAX = 10`, `NOTE_TAG_MAX = 30`.
- `features/notes/logic.ts`: `normalizeNoteTags`, `filterNotes`, `groupPinnedNotes`, `listNoteTags` (thuần, Vitest).
- `features/notes/schema.ts`: thêm `tags`, `pinned` vào lưu; `parseNoteView`, `noteListHref` cho `?q=&tag=`.
- `features/notes/queries.ts`: `listNotes(view)` trả ghi chú kèm thẻ và danh sách thẻ đang dùng; `getNote` kèm thẻ.
- `features/notes/actions.ts`: `saveNoteAction` ghi thẻ trong giao dịch, `pinned` chỉ nhận lúc tạo; `setNotePinnedAction` không đổi `updated_at`.
- `features/notes/components/`: `NoteFilters` (ô tìm + chip), `NoteTagEditor` (mới); mở rộng `NoteList`, `NoteEditor`, `NoteRowMenu`.
- `app/(site)/notes/page.tsx` đọc `searchParams`; cập nhật `loading.tsx`.
- Dùng lại `Chip`, `ChipRow`, `EmptyState`, `notifyError`, `useRequireOnline`, `ownedBy`.
- Chuỗi ở `src/lib/i18n/vi.ts`; `data-model.md` mục 7 (bỏ `color`, `note_tags` thêm `user_id`).
