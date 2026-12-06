Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `src/lib/search-key.ts`: thêm `findSearchMatch` (vị trí khớp trên chuỗi gốc, đoạn trích) cạnh `toSearchKey`, kèm Vitest.
- `src/lib/aggregate-types.ts`: `SearchHit` (nguồn, id, tiêu đề, dòng phụ, href).
- `queries.ts` của từng khu vực: `searchNotes`, `searchTodos`, `searchEvents`, `searchTransactions`, `searchRecipes`, đều `requireUser()` và lọc `user_id` (Công thức: thư viện chung chưa xóa).
- Logic thuần lần gần nhất: `nextEventOccurrenceDate` (calendar/logic), `nextTodoOccurrenceDate` (todo/logic).
- `src/features/search/` (mới): `logic.ts` (`parseSearchView`, cắt nhóm), `queries.ts` (`searchAll`), `components/SearchBox.tsx`, `components/SearchResults.tsx`.
- `src/lib/edit-param.ts`: `parseEditParam` đọc `?edit=`; mở rộng ba danh sách và trang `/todo`, `/calendar`, `/finance`.
- Token màu tô nổi ở `globals.css` (AD-7); chuỗi ở `vi.ts` (AD-8). Không bảng, không migration, không thư viện mới.
