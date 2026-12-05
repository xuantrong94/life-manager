**Đã làm:** bảng `quotes` (migration `0029_quotes.sql`); tab Ghi chú / Câu nói hay ở `/notes?tab=quotes`; danh sách câu mới thêm trước, yêu thích, sửa, xóa kèm Hoàn tác; sheet thêm/sửa có bộ đếm, lỗi cạnh ô, Hủy/Lưu và hỏi "Bỏ thay đổi?"; thẻ câu ngẫu nhiên có "Câu khác", ẩn khi tìm, lọc hoặc tải lỗi.

**Kiểm thử:** vitest 366/366; test:db 173/173 trên Postgres local; tsc, eslint, build đạt; registry khớp. Playwright (Cốc Cốc, localhost): thêm, sửa, yêu thích, xóa, Hoàn tác, lỗi ghi, mất mạng, ngẫu nhiên, tìm/lọc, tải lỗi, khung đang tải, chữ 200%, vùng chạm 44px đều đạt; lỗi console duy nhất là các yêu cầu bị chủ động hủy. Ảnh ở `design/feat-0083/screens/` (390, 768, 1280 × light, dark).

**Lệch so với kế hoạch:** nút tim giữ nhãn "Yêu thích" cùng `aria-pressed` (không đổi nhãn, theo mockup); hộp "Bỏ thay đổi?" dùng chữ chung của App; tab dùng đúng `SegmentedNav` nên rộng theo nội dung ở điện thoại.

**Phát hiện ngoài phạm vi:** `Sheet` dùng chung — sau khi đóng một sheet bằng nút hoặc Lưu, lần bấm Back đầu tiên ở sheet mở tiếp theo bị nuốt (tái hiện cả ở `/todo`). Chưa sửa.

**Việc còn lại:** chạy migration `0029` trên database thật; chưa commit.
