---
id: feat-0082
type: feat
epic: "5"
story: "5.5"
title: "Ghi chú: ghim, gắn thẻ và tìm kiếm"
description: "Trang Ghi chú thêm ghim lên đầu, gắn thẻ tự do, lọc theo một thẻ và tìm bỏ dấu theo tiêu đề, nội dung."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: d6d2a462
blocked_by: []
blocked_reason: ""
related: [feat-0080:follows, bug-0081:relates]
fr: [FR-38]
phu: []
created: 2026-12-04 22:38
closed: 2026-12-04 22:55
closed_by: agent
speckit_dir: specs/080-notes-pin-tags-search
---

# feat-0082 — Ghi chú: ghim, gắn thẻ và tìm kiếm

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang Ghi chú thêm ghim lên đầu, gắn thẻ tự do, lọc theo một thẻ và tìm bỏ dấu theo tiêu đề, nội dung.

## 2. Yêu cầu thô
thực hiện 5.5

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Duyệt thiết kế | Ai làm mockup? | Bạn gửi mockup |
| 1 | Lỗi và ca biên | Tìm có bỏ qua dấu tiếng Việt? | Bỏ dấu |
| 1 | Dữ liệu và cách ly người dùng | Thẻ hoạt động thế nào? | Gõ tự do |
| 1 | Phạm vi và loại trừ | 5.5 gồm gì, có cột color không? | Ghim, thẻ, tìm |
| 2 | Bố cục | Ghi chú ghim hiển thị và thao tác thế nào? | Nhóm đầu danh sách |
| 2 | Bố cục | Ô tìm và lọc thẻ hoạt động thế nào? | Lưu trên địa chỉ |
| 2 | Lỗi và ca biên | Gắn thẻ cho ghi chú chưa lưu; thẻ không còn ai dùng? | Lưu cùng ghi chú |
| 2 | Kiểm thử | Kiểm thử cho 5.5? | Unit + DB + tay |
| 3 | Duyệt thiết kế | Duyệt bố cục, chữ theo mockup mới, màu và icon theo DESIGN.md, thẻ 3/2 rồi "+N thẻ"? | Duyệt |
| 3 | Tái sử dụng registry | Đưa hàm bỏ dấu về src/lib, mở rộng các component Ghi chú, dùng Chip/ChipRow? | Đồng ý |
| 3 | Phụ thuộc và rủi ro | Tìm bỏ dấu làm thế nào? | Lọc ở máy chủ |
| 4 | Trạng thái lỗi, rỗng, tải | Dùng nguyên trạng thái trong mockup? | Dùng nguyên |
| 4 | Nội dung chữ | Dùng nguyên chữ trong mockup? | Dùng nguyên |
| 4 | Truy cập | aria-pressed, nhãn gỡ thẻ, Enter, vùng chạm, chữ 200%? | Đủ |
| 4 | Chế độ sáng tối | Chỉ token sẵn có? | Đúng |
| 4 | Tài nguyên và banner | Không thêm ảnh, banner, thư viện? | Đúng |
| 4 | Lỗi và ca biên | Ghi chú chưa lưu: ghim giữ ở trình soạn, lưu cùng lần tự lưu đầu? | Đúng |

## 4. Phân tích và gợi ý
- Phạm vi: FR-38. Loại trừ màu ghi chú, Câu nói hay (5.6), tìm kiếm chung (6.6), lọc nhiều thẻ, quản lý/đổi tên thẻ, e2e.
- Tìm lọc ở máy chủ trên toàn bộ ghi chú của người dùng; chấp nhận chậm khi rất nhiều ghi chú dài (không thêm cột, extension).
- `saveNoteAction` hiện upsert; thẻ phải ghi trong cùng giao dịch, và lần lưu của ghi chú đã có không được đè `pinned`.
- Ghim không được đổi `updated_at` (kiểm cơ chế tự cập nhật của Drizzle).
- Tự lưu: đổi thẻ cũng tính là thay đổi, đi cùng hàng đợi một yêu cầu mỗi lúc và chặn rời trang như chữ.
- Xóa mềm rồi Hoàn tác phải giữ nguyên thẻ và ghim; thẻ của ghi chú đã xóa không vào bộ lọc, gợi ý.
- Thẻ đang lọc không còn tồn tại hoặc tham số lạ: coi như không có kết quả và cho "Xóa lọc".
- AD: lọc `user_id` ở mọi truy vấn và action; migration `drizzle-kit generate`; chuỗi ở `vi.ts`; chỉ token màu. Production cần chạy migration.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:note_tags (planned) | Bảng thẻ ghi chú | Giống: đúng mục dự kiến | Cần | Mở rộng | Kích hoạt mục planned | Đồng ý (Recommended) |
| cmp:NoteList, cmp:NoteEditor, cmp:NoteRowMenu | Ghim, thẻ, tìm | Giống: cùng màn; khác: thêm chức năng | Cần | Mở rộng | Một trang Ghi chú | Đồng ý (Recommended) |
| fn:toRecipeSearchKey | Khóa tìm bỏ dấu cho Ghi chú | Giống: cùng phép chuẩn hóa | Cần | Mở rộng | Chuyển về src/lib dùng chung | Đồng ý (Recommended) |
| cmp:Chip, cmp:ChipRow | Chip lọc thẻ | Giống: hàng chip lọc | Cần | Tái sử dụng | Thành phần sẵn có | Đồng ý (Recommended) |
| mod:search, route:/search | Tìm trong Ghi chú | Khác: tìm chung thuộc 6.6 | Cần | Tạo mới | Tìm riêng ở /notes | Ghim, thẻ, tìm (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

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

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0082/](design/feat-0082/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0082/ui-ux-pro-max.md](design/feat-0082/ui-ux-pro-max.md)
- Mã duyệt: `d6d2a462` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0082/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt d6d2a462 — nguyên văn người dùng: «duyệt d6d2a462» (2026-12-04 22:38)

## 8. Phạm vi và tiêu chí chấp nhận
- Ghim, bỏ ghim ở card và trình soạn: ghi chú chuyển nhóm "Đã ghim"/"Khác", trong nhóm sửa gần nhất trước, thời điểm sửa không đổi; lỗi thì hoàn lại kèm toast (FR-001).
- Thêm thẻ bằng Enter, nút Thêm hoặc gợi ý; gỡ được; chặn thẻ thứ 11, quá 30 ký tự, thẻ trùng khác hoa thường; máy chủ kiểm lại (FR-002).
- Ghi chú chưa có tiêu đề giữ thẻ và ghim ở trình soạn, lưu cùng lần tự lưu đầu.
- Chọn chip lọc đúng một thẻ; gõ "ke hoach" ra "Kế hoạch" trong tiêu đề hoặc nội dung; hai điều kiện cùng thỏa; địa chỉ, Back, mở lại link giữ kết quả (FR-003).
- "Tất cả" bỏ thẻ, giữ từ khóa; "Xóa lọc" bỏ cả hai; không có kết quả khác trạng thái rỗng; chưa có thẻ thì ẩn hàng chip.
- Thẻ hết ghi chú dùng thì biến khỏi chip và gợi ý; xóa rồi Hoàn tác giữ thẻ và ghim.
- Người khác không đọc, ghim, gắn thẻ được; thẻ không lộ qua bộ lọc hay gợi ý (FR-004).
- Mất mạng khóa ghim và xóa; skeleton theo bố cục mới.
- Khớp thiết kế ở 390/768/1280, sáng và tối; card tối đa 3 hoặc 2 thẻ rồi "+N thẻ"; chữ 200% không vỡ; đi hết bằng bàn phím; chip có aria-pressed; cả card vẫn bấm được.

## 9. Checklist
- [x] Cột pinned, bảng note_tags, migration; sửa data-model mục 7
- [x] Chuyển hàm bỏ dấu về src/lib; Công thức dùng lại
- [x] Hằng, schema, logic thuần kèm Vitest
- [x] Queries và actions kèm test:db (lọc, tìm, ghim, cách ly hai người dùng)
- [x] Danh sách: ô tìm, chip thẻ, nhóm ghim, thẻ trên card, không kết quả, skeleton
- [x] Trình soạn: khu thẻ, gợi ý, ghim, tự lưu và chặn rời trang
- [x] Menu ⋯ Ghim/Bỏ ghim, mất mạng, hoàn lại khi lỗi
- [x] Chuỗi ở vi.ts; chỉ token màu
- [x] Kiểm tay trình duyệt, bàn phím, chữ 200%; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:notes
~ tbl:note_tags
+ fn:toSearchKey
- fn:toRecipeSearchKey
+ const:NOTE_TAGS_MAX
+ const:NOTE_TAG_MAX
+ const:NOTE_QUERY_MAX
+ fn:normalizeNoteTags
+ fn:filterNotes
+ fn:groupPinnedNotes
+ fn:listNoteTags
+ fn:parseNoteView
+ fn:noteListHref
~ fn:listNotes
~ fn:getNote
~ act:saveNoteAction
+ act:setNotePinnedAction
+ cmp:NoteFilters
+ cmp:NoteTagEditor
~ cmp:NoteList
~ cmp:NoteEditor
~ cmp:NoteRowMenu

## 11. Nhật ký task
- 2026-12-04 22:38 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-04 22:38 · started · ready → in-progress
- 2026-12-04 22:55 · review · in-progress → review
- 2026-12-04 22:55 · done · Ghi chú: ghim, gắn thẻ, tìm bỏ dấu và lọc theo thẻ

## 12. Kết quả và Report
### Đã làm
- Ghim, bỏ ghim ở card và trình soạn; nhóm "Đã ghim"/"Khác"; ghim không đổi thời điểm sửa.
- Thẻ tự do (tối đa 10, mỗi thẻ 30 ký tự, không trùng khác hoa thường), gợi ý thẻ đã dùng; lưu cùng lần tự lưu; card hiện 3/2 thẻ rồi "+N thẻ".
- Tìm bỏ dấu theo tiêu đề, nội dung và lọc một thẻ, giữ trên `?q=&tag=`; trạng thái không có kết quả, mất mạng, skeleton.
- Migration `0028_note_pin_tags.sql` (cột `notes.pinned`, bảng `note_tags`); `toSearchKey` chuyển về `src/lib/search-key.ts`; `data-model.md` mục 7.

### Kiểm thử
- `vitest` 359/359; `test:db` 169/169 trên Postgres cục bộ (Docker); `tsc`, `eslint`, `pnpm build` đạt; `registry.py check`, `validate.py` khớp.
- Kiểm trên bản build chạy ở localhost với database cục bộ bằng kịch bản Playwright (Cốc Cốc, không phải kiểm tay của người dùng): ghim, thẻ, tìm, lọc, địa chỉ/Back/tải lại, bàn phím chọn chip, xóa và Hoàn tác, lỗi ghim, mất mạng, chữ 200%, gõ tiếp khi máy chủ chậm. Lỗi console duy nhất là yêu cầu bị kịch bản cố ý hủy.
- Ảnh 390/768/1280 × light/dark trong `design/feat-0082/screens/`.

### Lệch kế hoạch
- Xóa mềm và Hoàn tác nay giữ nguyên `updated_at` (trước đó Hoàn tác đẩy ghi chú lên đầu).
- Thêm hằng `NOTE_QUERY_MAX`.
- Trang `/notes/new` và `/notes/[id]` lấy gợi ý thẻ qua `listNotes()` (đọc toàn bộ ghi chú).

### Còn lại
- Database trong `.env` (Neon) và production chưa chạy migration 0028; chưa chạy thì trang Ghi chú lỗi tải.
- Lỗi sẵn có ngoài phạm vi: `cn()` coi cỡ chữ tùy biến (`text-meta`…) và màu chữ là cùng nhóm nên bỏ mất cỡ chữ; ở task này chỉ tránh cho chip thẻ trên card.
- Chưa chạy bmad-code-review độc lập.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát trong phiên (không chạy bmad-code-review độc lập): 4 phát hiện đã sửa — tràn ngang đầu trình soạn ở chữ 200%, Hoàn tác đổi thời điểm sửa, chip thẻ mất cỡ chữ, hủy nhầm lần tìm đang chờ.

