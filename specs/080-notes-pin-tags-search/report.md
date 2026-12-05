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
