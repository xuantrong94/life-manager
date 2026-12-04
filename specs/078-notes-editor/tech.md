Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- DB: bảng `notes` (`id`, `user_id` fk cascade not null, `title`, `content_md`, `created_at`, `updated_at`, `deleted_at`), chỉ mục bắt đầu bằng `user_id`; migration bằng `drizzle-kit generate`. Không có `pinned`, `color` (5.5).
- `features/notes/constants.ts`: `NOTE_TITLE_MAX = 200`, `NOTE_CONTENT_MAX = 20000`, `NOTE_AUTOSAVE_MS = 800`.
- `features/notes/schema.ts`: Zod cho lưu ghi chú (tiêu đề cắt khoảng trắng, bắt buộc).
- `features/notes/logic.ts` (thuần, có Vitest): đoạn trích từ markdown, quyết định trạng thái lưu và rời trang.
- `features/notes/queries.ts`: `listNotes` (bỏ xóa mềm, `updated_at` giảm dần), `getNote`.
- `features/notes/actions.ts`: `saveNoteAction` (upsert theo id máy khách, chỉ đụng dòng của chính người dùng, không hồi sinh bản đã xóa), `deleteNoteAction`, `restoreNoteAction`.
- `features/notes/components/`: `NoteList`, `NoteEditor`, `NotePreview` (react-markdown + remark-gfm), `NoteRowMenu` (dựng trên `DropdownMenu`, `notifyUndo`).
- Trang: `app/(site)/notes/page.tsx`, `notes/new/page.tsx`, `notes/[id]/page.tsx`, kèm skeleton, khối lỗi + "Thử lại", không tìm thấy.
- `components/shared/DiscardDialog.tsx` (mới, tách từ `Sheet.tsx`, giữ trả tiêu điểm).
- `QuickAddSheet.tsx`: mục `note` điều hướng tới `/notes/new`.
- Khung: ẩn thanh tab dưới và nút "+" trên trang soạn dưới 768px.
- Dùng lại: `EmptyState`, `Skeleton`, `Card`/`card-pink`, tabs `components/ui/tabs.tsx`, `useRequireOnline`/`useOnline`, `OfflineBanner`, `ActionResult`/`safeAction`, `ownedBy`.
- `features/dashboard/queries.ts` `hasAnyUserData`: tính cả `notes` (gồm xóa mềm).
- Chuỗi ở `src/lib/i18n/vi.ts`.
- Tài liệu: `data-model.md` mục 7 (thêm `deleted_at`, `pinned`/`color` hoãn sang 5.5).
