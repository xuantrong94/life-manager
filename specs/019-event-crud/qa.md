| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Lịch tháng/tuần thuộc Story 2.6; Sự kiện hiện ở đâu để thấy và sửa được? | Danh sách Sự kiện theo ngày trên /calendar (‹ Hôm nay ›, nút Thêm/sửa/xóa); lưới tháng/tuần để Story 2.6 |
| 1 | Phạm vi và loại trừ | Sự kiện có những trường nào? | Tiêu đề, ngày, giờ bắt đầu/kết thúc hoặc cả ngày, màu, ghi chú |
| 1 | Phạm vi và loại trừ | Màu chọn thế nào? | Bộ màu cố định từ token (6 màu), mặc định xanh lá; lưu khóa màu, không lưu hex |
| 1 | Tái sử dụng registry | Nút + ở QuickAddSheet mục Sự kiện (đang "sắp có")? | Mở EventSheet tại chỗ như Việc |
| 2 | Dữ liệu và cách ly người dùng | Sự kiện kéo dài nhiều ngày hay một ngày? | Hỗ trợ ngày kết thúc khác ngày bắt đầu (người dùng chọn phương án này thay vì phương án khuyến nghị một ngày) |
| 2 | Dữ liệu và cách ly người dùng | Xóa Sự kiện dùng cách nào để Hoàn tác 6 giây? | Xóa mềm deleted_at như Việc |
| 2 | Lỗi và ca biên | Thứ tự và giới hạn trường? | Cả ngày trước rồi theo giờ tăng; tiêu đề ≤ 120, ghi chú ≤ 1000; ngày trong 2000-01-01..2100-12-31 |
| 2 | Lỗi và ca biên | Giờ kết thúc trước giờ bắt đầu hoặc chỉ nhập một giờ? | Lỗi inline; chỉ giờ bắt đầu là hợp lệ, giờ kết thúc phải có giờ bắt đầu |
| 3 | Bố cục | Sự kiện nhiều ngày hiện thế nào trong danh sách từng ngày? | Hiện ở mọi ngày trong khoảng; dòng phụ ghi "Ngày k/n" (k-th trong n ngày) và giờ phù hợp; không lưu từng ngày, mở rộng khi đọc |
| 3 | Lỗi và ca biên | Giới hạn độ dài Sự kiện nhiều ngày? | Tối đa 366 ngày; ngày kết thúc ≥ ngày bắt đầu |
| 3 | Bố cục | Bố cục EventSheet? | Tiêu đề; công tắc Cả ngày; Bắt đầu (ngày + giờ); Kết thúc (ngày + giờ); chip 6 màu; ghi chú |
| 3 | Trạng thái lỗi, rỗng, tải | Rỗng, lỗi, tải? | Như To-do: rỗng "Chưa có sự kiện" + nút Thêm; skeleton khi tải; lỗi inline; lưu lỗi thì toast |
| 3 | Truy cập | Truy cập? | Chip màu là nút + aria-pressed trong role group có nhãn, có tên màu và dấu tích; hàng ghi tên màu ở dòng phụ, không chỉ dựa vào màu; công tắc role switch; vùng chạm 44px; lỗi nối aria-describedby |
| 3 | Chế độ sáng tối | Sáng và tối? | Theo token card-* (đã có bản sáng/tối), không hex; mockup có bản tối; đo tương phản từ token |
| 3 | Nội dung chữ | Chuỗi chữ? | Qua vi.ts: tiêu đề Lịch, Thêm/Sửa sự kiện, Cả ngày, Bắt đầu, Kết thúc, Màu và 6 tên màu, Ghi chú, "Ngày k/n", Chưa có sự kiện, Thêm sự kiện, toast Đã xóa sự kiện · Hoàn tác, lỗi giờ/ngày |
| 3 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng; icon Lucide có sẵn |
| 3 | Tái sử dụng registry | Tái dùng gì? | Tái dùng Sheet, Chip, ChipRow, EmptyState, Skeleton, notifyError/notifyInfo, DropdownMenu, QuickAddSheet, addDays, toLocalDate, formatLongDate; dùng mục planned tbl:events, mod:calendar, feat:FR-9; tạo mới schema/logic/queries/actions/EventSheet/EventList/EventRowMenu/CalendarDayNav |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Unit: hợp lệ trường (giờ, cả ngày, 366 ngày, độ dài), sắp xếp, dòng phụ nhiều ngày, parse ngày; DB: tạo/sửa/xóa mềm/hoàn tác, nhiều ngày hiện đủ các ngày, cách ly A/B; trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản |
| 3 | Phụ thuộc và rủi ro | Rủi ro? | /calendar đọc searchParams nên bọc Suspense; mở rộng khi đọc theo khoảng ngày dùng chỉ mục (user_id, start_date); Sự kiện lặp (2.7) và lưới tháng/tuần (2.6) tách task sau, thiết kế hiện tại để 2.6/2.7 tái dùng events |
| 4 | Duyệt thiết kế | Mockup Sự kiện đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |
