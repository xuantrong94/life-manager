---
id: feat-0087
type: feat
epic: "6"
story: "6.6"
title: "Tìm kiếm chung trên năm nguồn dữ liệu"
description: "Trang /search gộp Ghi chú, Việc, Sự kiện, Giao dịch, Công thức, tìm bỏ dấu và mở đúng mục."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 5998d901
blocked_by: []
blocked_reason: ""
related: []
fr: [FR-41]
phu: []
created: 2026-12-06 06:41
closed: 2026-12-06 07:07
closed_by: agent
speckit_dir: specs/085-global-search
---

# feat-0087 — Tìm kiếm chung trên năm nguồn dữ liệu

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Trang /search gộp Ghi chú, Việc, Sự kiện, Giao dịch, Công thức, tìm bỏ dấu và mở đúng mục.

## 2. Yêu cầu thô
Tạo task 6.6

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Tìm kiếm chung yêu cầu có Cuốn sách nhưng story 4.6 chưa làm. Xử lý thế nào? | Làm 5 nguồn, sách sau |
| 1 | Bố cục | Chạm kết quả Việc, Sự kiện hoặc Giao dịch (chưa có trang riêng) thì mở thế nào? | Đúng ngày và mở sheet sửa |
| 1 | Dữ liệu và cách ly người dùng | Từ khóa (không phân biệt dấu) được so với phần nào của mỗi mục? | Tiêu đề và ghi chú |
| 1 | Dữ liệu và cách ly người dùng | Việc đã xong và Sự kiện, Giao dịch cũ có hiện trong kết quả không? | Hiện tất cả trừ đã xóa |
| 2 | Bố cục | Kết quả trên trang /search trình bày thế nào? | Nhóm theo nguồn |
| 2 | Bố cục | Khi nào thì chạy tìm, và địa chỉ trang có giữ từ khóa không? | Tự tìm khi ngừng gõ |
| 2 | Trạng thái lỗi, rỗng, tải | Một nguồn tìm bị lỗi còn các nguồn khác vẫn chạy thì trang làm gì? | Hiện phần còn lại |
| 2 | Lỗi và ca biên | Sự kiện và Việc lặp lại hiện trong kết quả thế nào? | Một dòng, mở lần gần nhất |
| 3 | Duyệt thiết kế | Mockup trang /search (mockup-sang.png, mockup-toi.png, mockup-trang-thai-sang.png, mockup-trang-thai-toi.png) đã ổn chưa? | Duyệt |
| 3 | Tái sử dụng registry | Mở rộng route /search và mod:search; dùng lại Chip, ChipRow, EmptyState, toSearchKey; Ghi chú, Công thức dùng lại cách lọc sẵn; thêm hàm search ở mỗi khu vực và tham số URL mở sheet sửa. Đồng ý? | Đồng ý |
| 3 | Phụ thuộc và rủi ro | Database chưa có cột tìm bỏ dấu cho Việc, Sự kiện, Giao dịch. Chọn hướng nào? | Lọc ở máy chủ, không migration |
| 3 | Kiểm thử | Mức kiểm thử cho task này? | Unit + DB + trình duyệt |
| 4 | Truy cập | Ô tìm có nhãn và tự nhận focus, đọc số kết quả qua live region, chip có aria-pressed, mọi dòng đi được bằng bàn phím, vùng chạm ≥ 44px, chữ 200%. Đủ chưa? | Đủ |
| 4 | Nội dung chữ | Chữ trên trang như mockup. "Xem thêm" làm gì? | Chọn chip nguồn đó |
| 4 | Chế độ sáng tối | Dùng token sẵn có, thêm tối đa một token màu tô nổi từ khớp. Đồng ý? | Đồng ý |
| 4 | Tài nguyên và banner | Không cần ảnh, banner hay thư viện mới. Đồng ý? | Đồng ý |
| 4 | Phụ thuộc và rủi ro | Task sửa cả ba danh sách Việc, Sự kiện, Giao dịch để mở sheet từ URL. Giữ trong một task? | Một task |

## 4. Phân tích và gợi ý
- Phạm vi: FR-41 (story 6.6) với 5 nguồn. Loại trừ: Cuốn sách (bổ sung khi làm story 4.6), Câu nói hay, Thói quen, Hóa đơn định kỳ, tìm theo số tiền, theo tên Ví/Danh mục, nguyên liệu Công thức, phím tắt mở tìm, lịch sử tìm kiếm.
- Hiện trạng: `/search` là trang "sắp có"; `mod:search` ở trạng thái planned; lối vào đã có ở thanh đầu và thanh bên.
- Tìm ở máy chủ theo địa chỉ `?q=&type=`; mỗi khu vực tự xuất hàm tìm của mình, `features/search` chỉ gọi và gộp bằng `Promise.allSettled` (một nguồn lỗi không làm hỏng nguồn khác). Next.js 16: đọc tài liệu trong `node_modules/next/dist/docs` về `searchParams`, Suspense và điều hướng thay thế trước khi viết.
- Không migration (người dùng chọn): đọc cột cần thiết của người dùng rồi lọc bằng `toSearchKey`; Công thức dùng `search_name` sẵn có. Rủi ro: chậm khi mỗi nguồn lên vài nghìn dòng; ghi thời gian đo với dữ liệu mẫu vào report, vượt NFR-2 thì mở task riêng.
- Thứ tự trong nhóm: Ghi chú theo lần sửa mới nhất; Việc chưa xong trước, rồi hạn gần hôm nay; Sự kiện theo lần sẽ mở, gần hôm nay trước; Giao dịch theo ngày giờ mới nhất; Công thức mới nhất trước.
- Đoạn trích và tô nổi phải tính trên chuỗi gốc có dấu (khóa bỏ dấu đổi độ dài khi gộp khoảng trắng và tách dấu); là hàm thuần có Vitest. Không chèn HTML thô (nội dung markdown của người dùng hiển thị dạng chữ).
- Mở sheet sửa từ địa chỉ `?edit=<id>`: id sai, đã xóa hoặc của người khác thì mở trang bình thường và báo "Mục này không còn nữa"; đóng sheet thì bỏ tham số bằng thay thế lịch sử để Back quay về `/search` còn nguyên từ khóa. Giao dịch phải mở được cả khi ngoài phần danh sách đã tải.
- Rủi ro hồi quy: sửa `TodoList`, `EventList`, `TransactionList` và tương tác với lịch sử Back của `Sheet` (bug-0084).
- "Công thức đã ẩn" hiểu là công thức đã xóa mềm (`deleted_at`), theo cách thư viện đang lọc.
- Ngày "hôm nay" tính theo múi giờ ở máy chủ (AD-4).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| route:/search, mod:search | Trang và module tìm kiếm chung | Giống: đã giữ chỗ cho FR-41 | Cần | Mở rộng | Thay trang "sắp có" | Đồng ý (Recommended) |
| cmp:Chip, cmp:ChipRow, cmp:EmptyState, fn:toSearchKey | Chip nguồn, trạng thái rỗng, khớp bỏ dấu | Giống | Cần | Tái sử dụng | Thành phần và hàm sẵn có | Đồng ý (Recommended) |
| cmp:NoteFilters | Ô tìm trên /search | Giống: ô tìm giữ trên địa chỉ; khác: gắn với thẻ ghi chú | Cần | Tạo mới | Ô tìm riêng cho trang chung | Đồng ý (Recommended) |
| fn:filterNotes, fn:listRecipes | Tìm Ghi chú và Công thức | Giống: lọc theo từ khóa; khác: cần đoạn trích và kết quả gộp | Cần | Mở rộng | Dùng lại cách lọc sẵn | Đồng ý (Recommended) |
| cmp:TodoList, cmp:EventList, cmp:TransactionList | Mở sheet sửa từ địa chỉ | Giống: sheet sửa sẵn có; khác: mở bằng tham số URL | Cần | Mở rộng | Không dựng sheet sửa thứ hai | Đúng ngày và mở sheet sửa (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `src/lib/search-key.ts`: thêm `findSearchMatch` (vị trí khớp trên chuỗi gốc, đoạn trích) cạnh `toSearchKey`, kèm Vitest.
- `src/lib/aggregate-types.ts`: `SearchHit` (nguồn, id, tiêu đề, dòng phụ, href).
- `queries.ts` của từng khu vực: `searchNotes`, `searchTodos`, `searchEvents`, `searchTransactions`, `searchRecipes`, đều `requireUser()` và lọc `user_id` (Công thức: thư viện chung chưa xóa).
- Logic thuần lần gần nhất: `nextEventOccurrenceDate` (calendar/logic), `nextTodoOccurrenceDate` (todo/logic).
- `src/features/search/` (mới): `logic.ts` (`parseSearchView`, cắt nhóm), `queries.ts` (`searchAll`), `components/SearchBox.tsx`, `components/SearchResults.tsx`.
- `src/lib/edit-param.ts`: `parseEditParam` đọc `?edit=`; mở rộng ba danh sách và trang `/todo`, `/calendar`, `/finance`.
- Token màu tô nổi ở `globals.css` (AD-7); chuỗi ở `vi.ts` (AD-8). Không bảng, không migration, không thư viện mới.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0087/](design/feat-0087/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0087/ui-ux-pro-max.md](design/feat-0087/ui-ux-pro-max.md)
- Mã duyệt: `5998d901` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0087/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 5998d901 — nguyên văn người dùng: «duyệt 5998d901» (2026-12-06 06:41)

## 8. Phạm vi và tiêu chí chấp nhận
- Gõ "pho" ở `/search` thấy mục có "phở" thuộc cả 5 nguồn, nhóm theo nguồn, tô nổi phần khớp; dưới 2 ký tự chỉ hiện hướng dẫn (FR-001, FR-003).
- Tải lại và Back giữ từ khóa cùng chip đang chọn (FR-001).
- Hai tài khoản: không thấy Ghi chú, Việc, Sự kiện, Giao dịch của nhau; Công thức chung hiện, Công thức đã xóa không hiện (FR-002).
- Ở "Tất cả" mỗi nhóm tối đa 5 mục; "Xem thêm" chọn chip, tối đa 50 mục và nhắc gõ cụ thể hơn (FR-004).
- Chạm mỗi loại kết quả mở đúng mục; sheet sửa Việc, Sự kiện, Giao dịch mở đúng bản ghi, đóng rồi Back về kết quả; id không còn thì có thông báo (FR-005).
- Chưa gõ, đang tìm, không thấy, một nguồn lỗi kèm "Thử lại" đúng như mockup (FR-006).
- Việc và Sự kiện lặp chỉ một dòng, mở lần sắp tới gần nhất hoặc lần cuối (FR-007).
- Các danh sách Việc, Sự kiện, Giao dịch giữ nguyên hành vi thêm, sửa, xóa, Hoàn tác.
- Khớp thiết kế ở 390/768/1280, sáng và tối; chữ 200% không vỡ; đi hết bằng bàn phím; số kết quả được đọc qua live region.

## 9. Checklist
- [x] findSearchMatch (bỏ dấu, đoạn trích, vị trí trên chuỗi gốc) kèm Vitest
- [x] Lần gần nhất của Việc và Sự kiện lặp: hàm thuần kèm Vitest
- [x] Năm hàm search theo khu vực kèm test:db cách ly hai người dùng và bỏ mục đã xóa
- [x] parseSearchView, searchAll (một nguồn lỗi không hỏng nguồn khác) kèm Vitest
- [x] Trang /search: ô tìm, chip nguồn, nhóm kết quả, Xem thêm, giữ trên địa chỉ
- [x] Trạng thái chưa gõ, đang tìm, không thấy, nguồn lỗi + Thử lại, mất mạng
- [x] ?edit= mở sheet sửa ở /todo, /calendar, /finance; id không còn; đóng và Back đúng
- [x] Chuỗi ở vi.ts; token tô nổi; chỉ token màu
- [x] Kiểm trình duyệt 390/768/1280, bàn phím, chữ 200%, hồi quy ba danh sách; ảnh sáng và tối
- [x] Đo thời gian tìm với dữ liệu mẫu và ghi vào report
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ type:SearchHit
+ fn:findSearchMatch
+ fn:searchNotes
+ fn:searchTodos
+ fn:searchEvents
+ fn:searchTransactions
+ fn:searchRecipes
+ fn:nextEventOccurrenceDate
+ fn:nextTodoOccurrenceDate
+ fn:parseSearchView
+ fn:searchAll
+ fn:parseEditParam
+ cmp:SearchBox
+ cmp:SearchResults
+ fn:getTransaction
+ fn:searchHref
+ const:SEARCH_SOURCES
+ cmp:useEditFromUrl
~ mod:search
~ route:/search
~ route:/todo
~ route:/calendar
~ route:/finance
~ cmp:TodoList
~ cmp:EventList
~ cmp:TransactionList

## 11. Nhật ký task
- 2026-12-06 06:41 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-06 06:42 · started · ready → in-progress
- 2026-12-06 07:06 · review · in-progress → review
- 2026-12-06 07:07 · done · Tìm kiếm chung trên Ghi chú, Việc, Sự kiện, Giao dịch, Công thức, mở đúng mục (feat-0087)

## 12. Kết quả và Report
# Report feat-0087 — Tìm kiếm chung

## Đã làm
- `/search`: ô tìm (từ 2 ký tự, chờ 300ms), chip nguồn, kết quả nhóm theo năm nguồn, tô nổi và đoạn trích, "Xem thêm", trạng thái chưa gõ, đang tìm, không thấy, nguồn lỗi + "Thử lại", mất mạng.
- Mỗi khu vực có hàm tìm riêng; `features/search` gộp bằng `Promise.allSettled`. Không migration, không thư viện mới; thêm token `--highlight`.
- `?edit=` mở sheet sửa ở `/todo`, `/calendar`, `/finance`; tham số được bỏ trước khi sheet mở nên Back quay về kết quả.

## Khác hồ sơ
- Thêm vào mục 10: `fn:getTransaction`, `fn:searchHref`, `const:SEARCH_SOURCES`, `cmp:useEditFromUrl`.
- `?edit=` đọc ở máy khách nên trang `/todo`, `/calendar` không phải sửa mã.

## Kiểm chứng
- vitest 383/383, test:db 180/180, `tsc`, `eslint`, build đạt.
- Kịch bản trình duyệt 390/768/1280 trên bản build với database local: không còn FAIL (`evidence/ket-qua-trinh-duyet.txt`), gồm hồi quy chạm dòng ở ba danh sách. Nguồn lỗi giả lập bằng cách đổi tên tạm bảng `events` rồi đổi lại.
- Ảnh thật ở `design/feat-0087/screens/` (390, 768, 1280; light và dark; chữ 200%).
- Thời gian tìm: `evidence/thoi-gian.md`.
- Lỗi tìm thấy khi xem ảnh và đã sửa: chữ 200% ở 390px làm mất tiêu đề Giao dịch.

## Giới hạn
- Đoạn trích Ghi chú hiện chữ thô, còn ký hiệu markdown.
- Giao dịch chỉ khớp theo ghi chú; chưa có Cuốn sách (chờ story 4.6).
- Lọc ở máy chủ trên toàn bộ dòng của người dùng; dữ liệu lớn hơn nhiều mức đã đo thì cần cột khóa tìm.
- Rà soát là tự rà, chưa có reviewer độc lập.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà diff và ảnh thật; sửa lỗi chữ 200% làm mất tiêu đề Giao dịch và chậm khi dữ liệu lớn; chưa có reviewer độc lập

