| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Việc (todo) không phải Mục lịch nên không hiện trên Lịch; tạo Việc từ Lịch xử lý thế nào? | thay đổi yêu cầu, tập trung sự kiện trên lịch, todo là mục khác tôi mô tả nhầm |
| 1 | Phạm vi và loại trừ | Tạo nhanh từ ô ngày chỉ tạo Việc hay cho chọn Việc / Sự kiện? | chỉ sự kiện |
| 1 | Bố cục | Chạm ô ngày hiện là chọn ngày; muốn tạo nhanh bằng thao tác nào? | click vào ô mở modal (desktop) hoặc bottom drawer (mobile) hiện sự kiện trong ngày đó, trong modal này thêm button tạo nhanh sự kiện |
| 1 | Phụ thuộc và rủi ro | Gắn task vào story nào của Epic 2? | Story 2.6 Lịch tháng/tuần |
| 2 | Bố cục | Danh sách Sự kiện inline dưới lưới (EventList) xử lý sao khi có modal/drawer ngày? | calendar hiển thị title, click ô ngày hiển thị chi tiết ngày, mỗi sự kiện cũng nhiều thông tin hơn |
| 2 | Bố cục | Bấm tạo nhanh Sự kiện trong modal/drawer thì biểu mẫu hiện thế nào? | Nhập nhanh ngay trong modal |
| 2 | Bố cục | Modal/drawer ngày hiển thị những Mục lịch nào? | Theo chip lọc đang bật |
| 2 | Phạm vi và loại trừ | Khối Lịch tháng trên Dashboard có đổi theo không? | Không, chỉ trang /calendar |
| 3 | Bố cục | Mỗi Sự kiện trong modal/drawer ngày hiện thêm thông tin gì? | Giờ bắt đầu–kết thúc / Cả ngày, Ghi chú, Màu / loại |
| 3 | Lỗi và ca biên | Nhập nhanh tạo Sự kiện với mặc định gì? | Cả ngày, màu mặc định |
| 3 | Trạng thái lỗi, rỗng, tải | Rỗng, mất mạng, lưu lỗi, Esc/Back, Enter trên ô ngày, sáng/tối xử lý thế nào? | Theo chuẩn sẵn có |
| 3 | Phạm vi và loại trừ | Trên điện thoại ô ngày rất hẹp; danh sách inline có bỏ không? | ở mobile lịch hiển thị thông tin theo tuần, mỗi item là 1 card xếp chồng thành 7 card, bổ sung controller previous/next thuần và input chọn ngày |
| 4 | Phụ thuộc và rủi ro | Phạm vi lớn; tạo mấy task? | Hai task (task này: modal/drawer ngày + nhập nhanh; task sau: tuần 7 card trên điện thoại) |
| 4 | Duyệt thiết kế | Mockup design/mockup-lich-ngay.html đã ổn chưa? | Duyệt |
| 4 | Tái sử dụng registry | Dùng lại Sheet, createEventAction, EventRowMenu, EventSheet, describeEventDay, DatePicker, shiftCalendarDate; tạo DayDetailSheet + QuickEventInput; EventList chuyển vào DayDetailSheet. Đồng ý? | Đồng ý |
| 4 | Dữ liệu và cách ly người dùng | Không bảng mới, không migration; lưu qua createEventAction (lọc user_id sẵn có). Đồng ý? | Đồng ý |
| 4 | Truy cập | Enter/Space mở hộp thoại, focus ô nhập nhanh, Esc/Back đóng và trả focus, vùng chạm ≥ 44px, chữ 200%. Đủ chưa? | Đủ |
| 4 | Nội dung chữ | Chuỗi như mockup ("Thêm sự kiện cả ngày…", "Thêm chi tiết", "Đã thêm …"). Đủ chưa? | Đủ |
| 4 | Tài nguyên và banner | Không ảnh, banner hay thư viện mới. Đủ chưa? | Đủ |
| 4 | Chế độ sáng tối | Chỉ dùng token màu sẵn có cho sáng/tối. Đủ chưa? | Đủ |
| 4 | Kiểm thử | Mức kiểm thử? | Unit + DB + trình duyệt |
