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
