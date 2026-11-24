| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Lưới tháng/tuần hiển thị những mục nào lúc này? | Chỉ Sự kiện; Hóa đơn, Bài tập, Đi chợ cắm vào sau qua `listCalendarItems` khi các Epic 3, 4, 6 xong |
| 1 | Dữ liệu và cách ly người dùng | Chip lọc theo loại và việc giữ lựa chọn khi chuyển tháng để ở đâu? | Tham số URL `?types=` (giống `/todo` giữ `?filter=`), không thêm bảng DB, không migration |
| 1 | Phạm vi và loại trừ | Chế độ tháng/tuần, ngày đang chọn và ngày bắt đầu tuần? | `?view=month|week&date=`; mặc định tháng; tuần bắt đầu Thứ Hai |
| 1 | Bố cục | Danh sách Sự kiện của ngày đang chọn xử lý ra sao? | Giữ dưới lưới (tái dùng EventList); desktop cũng đặt dưới lưới |
| 2 | Bố cục | Hàng chip lọc khi chỉ có loại Sự kiện? | Chỉ một chip "Sự kiện"; thêm chip khi có nguồn mới |
| 2 | Bố cục | Ô ngày của lưới tháng khi có nhiều Sự kiện? | Điện thoại: tối đa 3 chấm màu + "+n"; desktop: tối đa 3 nhãn có viền màu + "+n nữa"; chạm ô chọn ngày |
| 2 | Bố cục | Chế độ tuần hiển thị thế nào? | Điện thoại: dải 7 ô ngày (chấm màu) + danh sách ngày chọn bên dưới; desktop: 7 cột hiện đủ nhãn |
| 2 | Bố cục | Sự kiện nhiều ngày trong lưới tháng? | Lặp nhãn/chấm ở mỗi ngày trong khoảng (nhất quán "Ngày k/n" của danh sách) |
| 3 | Lỗi và ca biên | Ô ngày của tháng trước/sau lấp cho đủ 6 hàng? | Hiện mờ, vẫn hiện Sự kiện của ngày đó, chạm để chọn ngày và chuyển sang tháng của ngày đó |
| 3 | Truy cập | Mẫu bàn phím cho lưới? | `role="grid"`, mũi tên ±1 ngày/±7 ngày, Home/End đầu/cuối tuần, PageUp/PageDown đổi tháng (tuần ở chế độ tuần), Enter chọn ngày, roving tabindex |
| 3 | Lỗi và ca biên | ‹ › ở biên 2000-01-01 và 2100-12-31? | Vô hiệu hóa nút (aria-disabled), không vào tháng ngoài biên; ô ngoài biên của lưới không chạm được |
| 3 | Bố cục | Chạm một ô ngày xử lý thế nào? | Mỗi ô là Link `?date=` (không cuộn lên đầu trang); trang server render lại danh sách ngày; URL chia sẻ được |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng Chip, ChipRow, EmptyState, Skeleton, EventList (mở rộng), EventSheet, EventRowMenu, sortEvents, describeEventDay, EVENT_COLORS, parseCalendarDate, addDays, startOfWeek, startOfMonth, isoWeekday, QuickAddSheet; mục planned feat:FR-8, feat:FR-12; tạo mới thanh công cụ, chip loại, lưới, logic lưới, truy vấn theo khoảng; gỡ CalendarDayNav và listEventsByDate (không còn dùng) |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và truy vấn? | Mặc định đề xuất: một truy vấn `listEventsInRange(userId, from, to)` cho cả lưới (≤ 42 ngày) với `ownedBy`, chưa xóa mềm, chồng khoảng `start_date <= to AND end_date >= from`; không đổi schema DB |
| 4 | Trạng thái lỗi, rỗng, tải | Rỗng, tải, lỗi? | Mặc định đề xuất: skeleton cùng kích thước lưới (không nhảy bố cục); ngày không có Sự kiện hiện "Chưa có sự kiện" + nút Thêm; tắt hết chip thì lưới trống kèm câu nhắc bật chip; `?view=`/`?types=`/`?date=` hỏng thì về mặc định, không lỗi trang |
| 4 | Chế độ sáng tối | Sáng và tối? | Mặc định đề xuất: token card-* và ink-*, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: qua `vi.ts` (Tháng, Tuần, Tháng trước/sau, Tuần trước/sau, Loại mục lịch, Sự kiện, T2..CN, "+n nữa", "n sự kiện", câu nhắc bật chip) |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng; icon Lucide có sẵn |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (parse URL, lưới tháng đầu/cuối năm, năm nhuận, biên 2000/2100, tháng bắt đầu Chủ nhật hoặc Thứ Hai, nhóm theo ngày, dịch ngày); DB (khoảng chồng, ngoài khoảng, xóa mềm, cách ly A/B); trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: `/calendar` đọc searchParams nên bọc Suspense; `addDays` kẹp biên nên lưới dùng số học riêng không kẹp và đánh dấu ô ngoài biên; Sự kiện lặp (Story 2.7) và Mục lịch nguồn khác chưa có; số Sự kiện rất lớn trong một tháng chưa phân trang (chỉ mục (user_id, start_date) hỗ trợ) |
| 5 | Duyệt thiết kế | Mockup Lịch tháng và tuần đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.
