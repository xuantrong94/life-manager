---
id: feat-0083
type: feat
epic: "5"
story: "5.6"
title: "Ghi chú: Câu nói hay và câu ngẫu nhiên"
description: "Khu Ghi chú thêm tab Câu nói hay (thêm, sửa, xóa, yêu thích) và thẻ một câu ngẫu nhiên trên tab Ghi chú."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: b8b9af28
blocked_by: []
blocked_reason: ""
related: [feat-0082:follows]
fr: [FR-39]
phu: []
created: 2026-12-05 20:42
closed: 2026-12-05 20:55
closed_by: agent
speckit_dir: specs/081-notes-quotes
---

# feat-0083 — Ghi chú: Câu nói hay và câu ngẫu nhiên

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Khu Ghi chú thêm tab Câu nói hay (thêm, sửa, xóa, yêu thích) và thẻ một câu ngẫu nhiên trên tab Ghi chú.

## 2. Yêu cầu thô
tạo task 5.6

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Story 5.6 gồm những thao tác nào? | Thêm, sửa, xóa, yêu thích |
| 1 | Bố cục | Câu nói hay đặt ở đâu trong khu Ghi chú? | Thẻ + tab riêng |
| 1 | Lỗi và ca biên | Câu ngẫu nhiên được chọn và đổi thế nào? | Mỗi lần mở + nút đổi |
| 1 | Duyệt thiết kế | Mockup cho Câu nói hay do ai làm? | Tôi viết design brief |
| 2 | Bố cục | Thêm và sửa một Câu nói hay bằng gì? | Sheet/hộp thoại |
| 2 | Lỗi và ca biên | Quy tắc dữ liệu của một câu? | 500 / 100, cho trùng |
| 2 | Bố cục | Danh sách câu sắp xếp thế nào? | Mới thêm trước |
| 2 | Kiểm thử | Kiểm thử nào cho story 5.6? | Unit + DB + tay |
| 3 | Duyệt thiết kế | Mockup thiếu thẻ câu ngẫu nhiên trên tab Ghi chú, xử lý thế nào? | Bạn dựng bổ sung |
| 3 | Chế độ sáng tối | Mockup dùng màu nâu và Material Symbols, áp dụng thế nào? | Bố cục mockup, token DESIGN |
| 3 | Tái sử dụng registry | Bảng quotes có user_id, mã trong src/features/notes, tái dùng SegmentedNav, Sheet, DiscardDialog, EmptyState, toast Hoàn tác? | Đồng ý |
| 3 | Bố cục | Ở tab Câu nói hay, nút nào thêm câu? | Nút 'Thêm câu' |
| 3 | Dữ liệu và cách ly người dùng | Mỗi người chỉ thấy câu của mình, xóa mềm để Hoàn tác, một migration? | Đồng ý |
| 4 | Duyệt thiết kế | Duyệt mockup thẻ câu ngẫu nhiên (nền hồng, Câu khác, câu dài hiện đủ, ẩn khi tìm hoặc lọc) kèm hai mockup đã gửi? | Duyệt |
| 4 | Trạng thái lỗi, rỗng, tải | Dùng nguyên trạng thái như mockup; thẻ câu tải lỗi thì ẩn, không chặn danh sách ghi chú? | Đồng ý |
| 4 | Nội dung chữ | Dùng nguyên chữ như mockup? | Đồng ý |
| 4 | Truy cập | aria-pressed và nhãn nút tim, sheet giữ tiêu điểm, lỗi gắn với ô, vùng chạm 36/44px, chữ 200%? | Đủ |
| 4 | Chế độ sáng tối | Chỉ token sẵn có cho sáng và tối? | Đủ |
| 4 | Tài nguyên và banner | Không thêm ảnh, banner, thư viện? | Đủ |
| 4 | Phụ thuộc và rủi ro | Cần migration bảng quotes và sửa /notes của 5.5; migration database thật chỉ chạy khi bạn đồng ý riêng? | Được |

## 4. Phân tích và gợi ý
- Phạm vi: FR-39. Loại trừ lọc, tìm, thẻ, ghim câu, nhập hàng loạt, chia sẻ, câu có sẵn, câu trên Dashboard, mục trong menu + chung, tìm kiếm chung (6.6), xuất dữ liệu (6.7), e2e.
- Chọn câu ngẫu nhiên phải làm ở máy chủ cho lần mở đầu (tránh lệch hydration); "Câu khác" đổi ở máy khách, dùng được cả khi mất mạng.
- Trang `/notes` phải đọc lại mỗi lần mở để câu thật sự đổi; kiểm không bị cache.
- Thêm tab vào trang 5.5: `?tab=quotes` không được làm hỏng `?q=`, `?tag=`; đang tìm hoặc lọc thì ẩn thẻ câu.
- Tải câu lỗi ở tab Ghi chú: ẩn thẻ, danh sách ghi chú vẫn hiện.
- Chưa có ghi chú nhưng đã có câu: thẻ vẫn hiện trên trạng thái rỗng của ghi chú.
- Xóa mềm rồi Hoàn tác giữ yêu thích và vị trí; xóa câu đang hiện trên thẻ thì lần mở sau chọn câu khác.
- Rủi ro: thao tác trên câu đã xóa (hai tab trình duyệt) phải trả lỗi, không tạo lại.
- AD: lọc `user_id` ở mọi truy vấn và action; migration `drizzle-kit generate`; chuỗi ở `vi.ts`; chỉ token màu. Database thật cần chạy migration.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| tbl:quotes (planned) | Bảng câu nói hay | Giống: đúng mục dự kiến | Cần | Mở rộng | Kích hoạt mục planned | Đồng ý (Recommended) |
| cmp:NoteList | Thêm tab và thẻ câu ngẫu nhiên | Giống: cùng trang; khác: thêm khối | Cần | Mở rộng | Một khu Ghi chú | Đồng ý (Recommended) |
| cmp:SegmentedNav, cmp:Sheet, cmp:DiscardDialog, cmp:EmptyState | Tab, biểu mẫu, hỏi bỏ thay đổi, rỗng | Giống | Cần | Tái sử dụng | Thành phần sẵn có | Đồng ý (Recommended) |
| cmp:NoteRowMenu | Menu Sửa, Xóa của câu | Khác: menu ghi chú có Ghim, không có Sửa | Cần | Tạo mới | Menu nằm trong danh sách câu | Đồng ý (Recommended) |
| cmp:QuickAddSheet | Thêm câu | Khác: menu + chung giữ 5 mục | Không đổi | Tái sử dụng | Nút "Thêm câu" riêng ở tab | Nút 'Thêm câu' (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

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

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0083/](design/feat-0083/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0083/ui-ux-pro-max.md](design/feat-0083/ui-ux-pro-max.md)
- Mã duyệt: `b8b9af28` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0083/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt b8b9af28 — nguyên văn người dùng: «duyệt b8b9af28» (2026-12-05 20:42)

## 8. Phạm vi và tiêu chí chấp nhận
- Thêm và sửa câu bằng sheet (điện thoại) / hộp thoại (màn rộng): nội dung bắt buộc 1–500, giữ xuống dòng; nguồn ≤ 100, để trống được; câu trùng được lưu; máy chủ kiểm lại (FR-001).
- Đóng biểu mẫu khi đang sửa dở thì hỏi "Bỏ thay đổi?"; lỗi hiện cạnh ô; đang lưu thì không gửi hai lần.
- Xóa từ menu "⋯" kèm toast Hoàn tác 6 giây, khôi phục đúng câu, đúng vị trí, giữ yêu thích.
- Bấm tim đổi yêu thích ngay, câu không đổi chỗ; lỗi thì hoàn lại kèm toast (FR-002).
- Tab "Câu nói hay" ở `/notes?tab=quotes`, mới thêm trước; rỗng, đang tải, lỗi tải đúng mockup.
- Tab Ghi chú hiện một câu ngẫu nhiên mỗi lần mở; "Câu khác" luôn ra câu khác; chỉ một câu thì ẩn; chưa có câu thì thẻ rỗng có "Thêm câu đầu tiên" (FR-003).
- Đang tìm hoặc lọc thẻ thì ẩn thẻ câu; tải câu lỗi thì ẩn thẻ, ghi chú vẫn hiện; tìm, lọc, ghim của 5.5 không đổi.
- Người khác không đọc, sửa, xóa, yêu thích được (FR-004).
- Mất mạng khóa thêm, sửa, xóa, yêu thích; "Câu khác" vẫn dùng được.
- Khớp thiết kế ở 390/768/1280, sáng và tối; chữ 200% không vỡ; đi hết bằng bàn phím; nút tim có nhãn và aria-pressed.

## 9. Checklist
- [x] Bảng quotes, migration; sửa data-model mục 7
- [x] Hằng, schema, logic chọn ngẫu nhiên kèm Vitest
- [x] Queries và actions kèm test:db (thêm, sửa, yêu thích, xóa, khôi phục, cách ly hai người dùng)
- [x] Tab Ghi chú / Câu nói hay giữ trên địa chỉ
- [x] Danh sách câu: tim, menu ⋯, rỗng, đang tải, lỗi tải, mất mạng, hoàn lại khi lỗi
- [x] Sheet thêm/sửa: bộ đếm, lỗi, đang lưu, Bỏ thay đổi?
- [x] Thẻ câu ngẫu nhiên: Câu khác, rỗng, tải, ẩn khi lỗi hoặc đang tìm/lọc
- [x] Chuỗi ở vi.ts; chỉ token màu
- [x] Kiểm tay trình duyệt, bàn phím, chữ 200%; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ tbl:quotes
+ const:QUOTE_TEXT_MAX
+ const:QUOTE_SOURCE_MAX
+ fn:pickRandomQuote
+ fn:parseNotesTab
+ fn:listQuotes
+ act:saveQuoteAction
+ act:setQuoteFavoriteAction
+ act:deleteQuoteAction
+ act:restoreQuoteAction
+ cmp:NotesTabs
+ cmp:RandomQuoteCard
+ cmp:QuoteList
+ cmp:QuoteSheet
~ cmp:NoteList

## 11. Nhật ký task
- 2026-12-05 20:42 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-05 20:43 · started · ready → in-progress
- 2026-12-05 20:55 · review · in-progress → review
- 2026-12-05 20:55 · done · Ghi chú: thêm tab Câu nói hay và thẻ câu ngẫu nhiên (feat-0083)

## 12. Kết quả và Report
**Đã làm:** bảng `quotes` (migration `0029_quotes.sql`); tab Ghi chú / Câu nói hay ở `/notes?tab=quotes`; danh sách câu mới thêm trước, yêu thích, sửa, xóa kèm Hoàn tác; sheet thêm/sửa có bộ đếm, lỗi cạnh ô, Hủy/Lưu và hỏi "Bỏ thay đổi?"; thẻ câu ngẫu nhiên có "Câu khác", ẩn khi tìm, lọc hoặc tải lỗi.

**Kiểm thử:** vitest 366/366; test:db 173/173 trên Postgres local; tsc, eslint, build đạt; registry khớp. Playwright (Cốc Cốc, localhost): thêm, sửa, yêu thích, xóa, Hoàn tác, lỗi ghi, mất mạng, ngẫu nhiên, tìm/lọc, tải lỗi, khung đang tải, chữ 200%, vùng chạm 44px đều đạt; lỗi console duy nhất là các yêu cầu bị chủ động hủy. Ảnh ở `design/feat-0083/screens/` (390, 768, 1280 × light, dark).

**Lệch so với kế hoạch:** nút tim giữ nhãn "Yêu thích" cùng `aria-pressed` (không đổi nhãn, theo mockup); hộp "Bỏ thay đổi?" dùng chữ chung của App; tab dùng đúng `SegmentedNav` nên rộng theo nội dung ở điện thoại.

**Phát hiện ngoài phạm vi:** `Sheet` dùng chung — sau khi đóng một sheet bằng nút hoặc Lưu, lần bấm Back đầu tiên ở sheet mở tiếp theo bị nuốt (tái hiện cả ở `/todo`). Chưa sửa.

**Việc còn lại:** chạy migration `0029` trên database thật; chưa commit.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff (không chạy bmad-code-review độc lập); không còn phát hiện mở trong phạm vi task.

