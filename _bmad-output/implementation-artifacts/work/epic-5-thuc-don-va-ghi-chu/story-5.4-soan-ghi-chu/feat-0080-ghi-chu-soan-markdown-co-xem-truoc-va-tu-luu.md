---
id: feat-0080
type: feat
epic: "5"
story: "5.4"
title: "Ghi chú: soạn markdown có xem trước và tự lưu"
description: "Trang Ghi chú: danh sách, tạo, sửa, xóa ghi chú markdown, xem trước, tự lưu sau 800ms và mục Ghi chú ở menu thêm nhanh."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 631c6802
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-37]
phu: []
created: 2026-12-04 10:16
closed: 2026-12-04 10:44
closed_by: agent
speckit_dir: specs/078-notes-editor
---

# feat-0080 — Ghi chú: soạn markdown có xem trước và tự lưu

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang Ghi chú: danh sách, tạo, sửa, xóa ghi chú markdown, xem trước, tự lưu sau 800ms và mục Ghi chú ở menu thêm nhanh.

## 2. Yêu cầu thô
tạo task cho story 5.4 Soạn Ghi chú
tạo task cho Ghi chú 5.4

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Story 5.4 làm tới đâu (loại trừ 5.5, 5.6)? | Kèm nút + (CRUD, xem trước, tự lưu, mục "Ghi chú" ở menu + mở thẳng trình soạn) |
| 1 | Phụ thuộc và rủi ro | Xem trước markdown dựng bằng gì? | react-markdown + GFM |
| 1 | Dữ liệu và cách ly người dùng | Migration 5.4 tạo cột nào của bảng notes? | Chỉ title, content |
| 1 | Lỗi và ca biên | Ghi chú mới đóng khi cả tiêu đề và nội dung trống? | Bắt buộc tiêu đề |
| 2 | Bố cục | Trình soạn ghi chú mở ở đâu? | Trang riêng |
| 2 | Bố cục | Xem trước markdown trên điện thoại hiển thị thế nào? | tạo một spec cung cấp cho desgin, tôi sẽ cung cấp mockup |
| 2 | Lỗi và ca biên | Tự lưu thất bại hoặc mất mạng khi đang gõ? | Giữ chữ, tự thử lại |
| 2 | Lỗi và ca biên | Rời trình soạn khi đã gõ nội dung nhưng chưa có tiêu đề? | Hỏi Bỏ thay đổi? |
| 3 | Bố cục | Mockup lệch DESIGN.md (màu, icon, tab), theo bên nào? | Bố cục mockup, token DESIGN |
| 3 | Dữ liệu và cách ly người dùng | Giới hạn 200 / 20.000, sửa gần nhất đứng đầu, xóa bằng Hoàn tác 6 giây? | Đồng ý cả |
| 3 | Kiểm thử | Kiểm thử gồm gì? | Unit + kiểm tay |
| 3 | Trạng thái lỗi, rỗng, tải | Dùng nguyên trạng thái trong mockup? | Dùng nguyên |
| 3 | Nội dung chữ | Dùng nguyên chữ tiếng Việt trong mockup? | Dùng nguyên |
| 4 | Tái sử dụng registry | Kích hoạt mục planned, dùng lại thành phần sẵn có, tách hộp "Bỏ thay đổi?" khỏi Sheet? | Đồng ý |
| 4 | Truy cập | Vùng chạm, bàn phím, nhãn, role=status, chữ 200%? | Đủ |
| 4 | Chế độ sáng tối | Sáng/tối làm thế nào? | Token sẵn có |
| 4 | Tài nguyên và banner | Có ảnh, banner, tài nguyên mới? | Không |
| 5 | Phụ thuộc và rủi ro | Menu "+" chọn Ghi chú thì sao (FR-40 ghi không rời trang)? | Chuyển tới /notes/new |
| 5 | Bố cục | Từ độ rộng nào soạn và xem trước đặt cạnh nhau? | Từ 1024px |
| 5 | Duyệt thiết kế | Duyệt bố cục theo mockup, token theo DESIGN.md, điện thoại ẩn tab bar khi soạn? | Duyệt |

## 4. Phân tích và gợi ý
- Phạm vi: FR-37 và UX-DR11 (tự lưu). Loại trừ ghim, thẻ, tìm kiếm (5.5), Câu nói hay và thanh chuyển tab khu vực (5.6), màu riêng, rich-text, `getSummary@notes`, e2e (6.10).
- Ngoại lệ FR-40: chọn "Ghi chú" ở menu "+" chuyển tới `/notes/new` (người dùng chọn); story 6.5 không phải làm lại mục này.
- Rủi ro tự lưu: hai lần tạo chồng nhau sinh ghi chú trùng; giải bằng id do máy khách sinh, lưu kiểu upsert, mỗi lúc một yêu cầu, xong thì gửi bản mới nhất.
- Rủi ro đổi địa chỉ: lần lưu đầu ở `/notes/new` đổi sang `/notes/[id]` không được dựng lại trình soạn (mất tiêu điểm, mất chữ đang gõ).
- Rủi ro rời trang: App Router không có hàm chặn điều hướng; phải xử lý nút Quay lại, Back của trình duyệt, liên kết trên thanh bên và `beforeunload`. Đọc tài liệu trong `node_modules/next/dist/docs/` trước khi làm.
- Hai tab cùng sửa: lần lưu sau thắng (chấp nhận).
- Markdown: `react-markdown` + `remark-gfm` (hai phụ thuộc mới); không bật HTML thô; bảng và khối mã cuộn ngang trong khung, trang không cuộn ngang; kiểm cỡ bundle và `pnpm-lock` (xem bug-0079).
- AD: mọi truy vấn và action lọc `user_id` qua `ownedBy`/`ownedById`; thời điểm `timestamptz`; chuỗi ở `vi.ts`; chỉ token màu; migration qua `drizzle-kit generate`.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:notes, mod:notes (planned) | Tạo bảng và module Ghi chú | Giống: đúng mục đã dự kiến | Cần | Mở rộng | Kích hoạt mục planned | Đồng ý (Recommended) |
| route:/notes | Danh sách Ghi chú thay trạng thái "sắp ra mắt" | Giống: cùng đường dẫn; khác: nội dung thật | Cần | Mở rộng | Một trang | Đồng ý (Recommended) |
| cmp:Sheet (hộp "Bỏ thay đổi?") | Hỏi bỏ thay đổi ở trang soạn | Giống: cùng hộp hỏi; khác: dùng ngoài sheet | Cần | Mở rộng | Tách thành thành phần chung, Sheet giữ hành vi | Đồng ý (Recommended) |
| cmp:QuickAddSheet | Mục "Ghi chú" mở trình soạn | Giống: menu "+" hiện có | Cần | Mở rộng | Một menu | Kèm nút + (Recommended) |
| cmp:HabitLogSheet | Soạn Ghi chú markdown | Khác: ghi chú của Bản ghi thói quen | Cần | Tạo mới | Khác miền dữ liệu | Đồng ý (Recommended) |
| fn:getSummary@notes (planned) | Số liệu thẻ Dashboard | Khác: thuộc FR-5 | Chưa cần | Tái sử dụng | Để nguyên planned, ngoài phạm vi | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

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

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0080/](design/feat-0080/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0080/ui-ux-pro-max.md](design/feat-0080/ui-ux-pro-max.md)
- Mã duyệt: `631c6802` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0080/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 631c6802 — nguyên văn người dùng: «duyệt 631c6802» (2026-12-04 10:16)

## 8. Phạm vi và tiêu chí chấp nhận
- `/notes` chỉ liệt kê ghi chú chưa xóa của người đang đăng nhập, sửa gần nhất đứng đầu; có đủ đang tải, rỗng, lỗi tải + "Thử lại" (FR-001, FR-007).
- Gõ ghi chú mới có tiêu đề, ngừng 800ms: hiện "Đang lưu…" rồi "Đã lưu"; đúng một dòng trong `notes`; địa chỉ thành `/notes/[id]` mà không mất tiêu điểm hay chữ (FR-002, FR-004).
- Thiếu tiêu đề thì không lưu và hiện "Thêm tiêu đề để lưu ghi chú"; rời trang khi đã gõ nội dung thì hỏi "Bỏ thay đổi?"; trống cả hai thì rời im lặng.
- Còn chữ chưa lưu mà đủ tiêu đề: rời trang thì lưu nốt; lưu lỗi hoặc mất mạng thì giữ chữ, hiện "Chưa lưu · Thử lại", tự lưu khi có mạng, cảnh báo khi rời hoặc đóng tab (FR-005).
- Xóa ở thẻ và ở trình soạn không hỏi xác nhận, toast Hoàn tác 6 giây; xóa ở trình soạn thì về `/notes`.
- Xem trước đúng tiêu đề 1–3, đậm, nghiêng, danh sách, ô đánh dấu, bảng, trích dẫn, mã, liên kết; HTML thô và liên kết `javascript:` không chạy; xem trước trống có thông báo (FR-003).
- Tiêu đề tối đa 200, nội dung 20.000 ký tự, có bộ đếm; máy chủ từ chối khi vượt.
- Người khác không đọc, sửa, xóa được ghi chú; id lạ, id của người khác hoặc bản đã xóa hiện "Không tìm thấy ghi chú".
- Menu "+" → "Ghi chú" mở `/notes/new`, ô tiêu đề có tiêu điểm; Quay lại về trang trước (FR-006).
- Khớp thiết kế đã duyệt ở 390/768/1280, sáng và tối; dưới 1024px dùng tab, từ 1024px hai cột; không cuộn ngang cả trang; chữ 200% không vỡ; đi hết bằng bàn phím; trạng thái lưu có icon, chữ, `role=status`.

## 9. Checklist
- [x] Bảng `notes` và migration (drizzle-kit generate); sửa data-model mục 7
- [x] Hằng, schema Zod, logic thuần kèm Vitest
- [x] Queries và actions (lưu upsert, xóa mềm, khôi phục) kèm test:db cách ly người dùng
- [x] Trang danh sách với thẻ, menu ⋯, Hoàn tác, skeleton, rỗng, lỗi tải
- [x] Trình soạn: tự lưu, bộ đếm, thiếu tiêu đề, lỗi lưu, mất mạng, không tìm thấy
- [x] Chặn rời trang và tách DiscardDialog; kiểm lại hành vi Sheet
- [x] Xem trước markdown (react-markdown + remark-gfm), kiểm an toàn và pnpm-lock
- [x] Mục "Ghi chú" ở menu "+"; ẩn tab bar và nút "+" ở trang soạn trên điện thoại
- [x] hasAnyUserData tính cả notes
- [x] Chuỗi ở vi.ts; chỉ dùng token màu
- [x] Kiểm tay trình duyệt, bàn phím, chữ 200%; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:notes
~ mod:notes
~ route:/notes
+ route:/notes/new
+ route:/notes/[id]
+ const:NOTE_TITLE_MAX
+ const:NOTE_CONTENT_MAX
+ const:NOTE_AUTOSAVE_MS
+ fn:extractNoteExcerpt
+ fn:formatNoteUpdatedAt
+ fn:evaluateNoteDraft
+ fn:decideNoteLeave
+ fn:shouldWarnBeforeUnload
+ fn:noteCounterState
+ fn:listNotes
+ fn:getNote
+ act:saveNoteAction
+ act:deleteNoteAction
+ act:restoreNoteAction
+ cmp:NoteList
+ cmp:NoteEditor
+ cmp:NotePreview
+ cmp:NoteRowMenu
+ cmp:DiscardDialog
~ cmp:Sheet
~ cmp:QuickAddSheet
~ fn:hasAnyUserData

## 11. Nhật ký task
- 2026-12-04 10:16 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-04 10:18 · started · ready → in-progress
- 2026-12-04 10:43 · review · in-progress → review
- 2026-12-04 10:44 · done · Ghi chú: trang danh sách, trình soạn markdown có xem trước an toàn, tự lưu 800ms, Hoàn tác 6 giây và mục Ghi chú ở menu thêm nhanh

## 12. Kết quả và Report
Đã hoàn thành trang Ghi chú (FR-37) đầy đủ theo thiết kế duyệt:
- **CSDL & Migration:** Thêm bảng `notes` (`id`, `user_id`, `title`, `content_md`, `deleted_at`, `created_at`, `updated_at`, chỉ mục `(user_id, updated_at)`, CHECK 1–200 và ≤ 20.000) qua `0027_notes.sql`; cập nhật `data-model.md` mục 7; mở rộng `hasAnyUserData` tính cả `notes` (gồm xóa mềm).
- **Logic, Queries & Actions:** Hằng `NOTE_TITLE_MAX`/`NOTE_CONTENT_MAX`/`NOTE_AUTOSAVE_MS`, Zod `saveNoteSchema`, hàm thuần trong `features/notes/logic.ts` (`extractNoteExcerpt`, `formatNoteUpdatedAt`, `evaluateNoteDraft`, `decideNoteLeave`, `shouldWarnBeforeUnload`, `noteCounterState`), `listNotes`/`getNote`, và Server Actions `saveNoteAction` (upsert theo id máy khách, không đè người khác, không hồi sinh bản đã xóa), `deleteNoteAction`, `restoreNoteAction`.
- **Giao diện & Luồng:** Trang `/notes` (danh sách, skeleton, rỗng, lỗi tải + Thử lại, menu ⋯ Xóa kèm Hoàn tác 6s), `/notes/new`, `/notes/[id]` (không tìm thấy, trình soạn markdown tự lưu sau 800ms, `replaceState` không dựng lại trình soạn, xem trước `react-markdown` + `remark-gfm` chặn HTML thô và `javascript:`/`//`, tab dưới 1024px và 2 cột từ 1024px, bộ đếm ký tự, lỗi/mất mạng tự thử lại khi có mạng, chặn rời trang qua Quay lại/Back/liên kết/`beforeunload`). Tách `DiscardDialog` khỏi `Sheet`, nối mục Ghi chú trong `QuickAddSheet` tới `/notes/new`, ẩn thanh đầu di động/tab bar/FAB dưới 768px trên trang soạn.
- **Kiểm thử & Ảnh chụp:** `vitest` 38/38 file (352/352 test đạt, gồm 14 test mới ở `logic.test.ts` và `lockfile.test.ts`), `test:db` 4/4 test cách ly hai người dùng đạt trên Postgres thật, `tsc --noEmit` 0 lỗi, `eslint` 0 lỗi, `pnpm build` đạt (27/27 trang), Playwright kiểm đủ luồng và chữ 200% không tràn ngang, chụp 12 ảnh thật 390/768/1280 × light/dark trong `design/feat-0080/screens/`.
- **Lệch so với kế hoạch:** Không có lệch phạm vi; bổ sung đăng ký 6 hàm thuần ở `features/notes/logic.ts` vào mục 10 để khớp `registry.py check`.
- **Việc còn lại:** Không (ghim, thẻ, tìm kiếm thuộc Story 5.5; Câu nói hay thuộc Story 5.6; `getSummary@notes` giữ `planned`).

### Kết quả code-review
Xanh (0 phát hiện mở). Rà soát độc lập bmad-code-review 2 vòng: vòng 1 phát hiện 7 mục (xung đột lịch sử Sheet/QuickAddSheet, trùng DOM #note-body, dọn popstate guard, tách chuỗi formatNoteUpdatedAt sang vi.ts, requireUser trước parse ở getNote, chặn URL // trong NotePreview, className QuickAddSheet); đã khắc phục toàn bộ và xác nhận 0 phát hiện mở ở vòng 2.

