| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Việc lặp hỗ trợ kiểu lặp nào? | Hằng ngày và hằng tuần (đúng FR-17); không có hằng tháng/năm |
| 1 | Phạm vi và loại trừ | Việc lặp kết thúc thế nào? | Có ngày kết thúc tùy chọn ("Đến ngày"); mặc định lặp mãi |
| 1 | Phạm vi và loại trừ | Việc lặp hiện thế nào ở danh sách ngày? | Mở rộng khi đọc theo từng ngày: không lưu từng lần lặp; tick lưu vào todo_completions |
| 1 | Phạm vi và loại trừ | Sửa/xóa một Việc lặp áp dụng thế nào? | Áp dụng cho cả chuỗi; giao diện ghi rõ; không có ngoại lệ "chỉ lần này" |
| 2 | Dữ liệu và cách ly người dùng | Lặp hằng tuần chọn thứ thế nào và ngày bắt đầu lấy từ đâu? | Chọn nhiều thứ (tối thiểu 1); ngày bắt đầu = ngày (due_date) của Việc; trước ngày bắt đầu không hiện |
| 2 | Phạm vi và loại trừ | Bộ lọc Sắp tới / Quá hạn / Đã xong xử lý Việc lặp thế nào? | Sắp tới và Quá hạn chỉ tính Việc thường; Việc lặp hiện ở Hôm nay và ngày cụ thể; Đã xong liệt kê cả các lần lặp đã tick |
| 2 | Lỗi và ca biên | Tick Việc lặp ở ngày quá khứ hoặc tương lai? | Cho tick mọi ngày đang xem (ngày phải thuộc quy tắc lặp); tick tuyệt đối, không trùng bản ghi |
| 2 | Dữ liệu và cách ly người dùng | Khi sửa quy tắc lặp hoặc xóa, lịch sử đã tick xử lý sao? | Giữ nguyên bản ghi tick; xóa mềm Việc rồi Hoàn tác khôi phục đúng lịch sử |
| 3 | Bố cục | Chọn lặp trong TodoSheet đặt thế nào? | Hàng chip Không / Hằng ngày / Hằng tuần; Hằng tuần mở hàng chip T2…CN; có ô "Đến ngày" tùy chọn (bản gốc câu trả lời bị gõ lỗi chính tả ở nhãn nút do tôi viết sai, ý chọn là phương án khuyến nghị) |
| 3 | Bố cục | Hàng Việc lặp phân biệt với Việc thường thế nào? | Icon lặp (aria-hidden) + chữ tóm tắt ở dòng phụ: "Hằng ngày" hoặc "T2, T4, T6" |
| 3 | Nội dung chữ | Báo "áp dụng cho cả chuỗi" bằng cách nào? | Dòng ghi chú trong sheet sửa + toast xóa nêu rõ "Đã xóa toàn bộ chuỗi lặp · Hoàn tác" 6 giây; không thêm hộp thoại |
| 3 | Trạng thái lỗi, rỗng, tải | Xử lý lỗi, rỗng, tải? | Như Story 2.1/2.2/2.3 (tick lạc quan, lỗi hoàn lại + toast, skeleton, rỗng) cộng lỗi inline dưới hàng chip thứ khi chưa chọn thứ |
| 3 | Truy cập | Truy cập? | Chip dùng nút + aria-pressed trong role group có nhãn; vùng chạm 44px; icon lặp aria-hidden và chữ tóm tắt đọc được; lỗi liên kết aria-describedby; không chỉ dựa vào màu |
| 3 | Chế độ sáng tối | Sáng và tối? | Theo token (không hex); mockup có bản tối; tương phản đo từ token đã dùng ở feat-0016/0019 |
| 3 | Tài nguyên và banner | Banner hoặc ảnh? | Không áp dụng; icon Lucide `repeat` có sẵn |
| 3 | Tái sử dụng registry | Tái dùng gì? | Tái dùng TodoSheet, TodoList, TodoCheckbox, TodoProgress, Chip, DropdownMenu, toggleItem/TODO_HANDLERS, taskProgress, addDays; mở rộng create/update/toggle action và listTodosForView; dùng mục planned tbl:todo_completions; tạo mới hàm thuần mở rộng lặp |
| 3 | Kiểm thử | Kiểm thử bắt buộc? | Unit hàm lặp (biên đổi tuần, đổi tháng, năm nhuận, trước bắt đầu, sau kết thúc, bao gồm ngày kết thúc); DB: mở rộng theo ngày, tick độc lập từng ngày, idempotent, cách ly A/B, lọc, xóa mềm giữ lịch sử; trình duyệt sáng/tối 375/1280, bàn phím |
| 3 | Phụ thuộc và rủi ro | Rủi ro? | Đúng múi giờ: ngày là chuỗi yyyy-MM-dd (không có giờ UTC) nên quy tắc lặp độc lập múi giờ, "hôm nay" vẫn lấy theo toLocalDate; Việc lặp rất lâu tạo nhiều lần tick trong "Đã xong" nên giới hạn 200 dòng gần nhất; Sự kiện lặp (Story 2.7) tách task sau, tái dùng ý tưởng không dùng chung code |
| 4 | Duyệt thiết kế | Mockup Việc lặp đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |
