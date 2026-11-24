| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Thứ tự thủ công áp dụng cho danh sách nào của /todo? | Chỉ danh sách theo ngày; các lọc Sắp tới, Quá hạn, Đã xong giữ thứ tự theo ngày và thời điểm, không kéo thả |
| 1 | Phạm vi và loại trừ | Quan hệ với thứ tự hiện tại (giờ tăng dần, không giờ ở cuối)? | Thứ tự thủ công đè lên giờ: Việc đã sắp xếp (có sort_order) xếp theo sort_order; Việc chưa sắp xếp xếp sau theo thứ tự hiện tại |
| 1 | Tái sử dụng registry | Kéo thả trên desktop dùng cách nào? | Thêm thư viện @dnd-kit (người dùng đồng ý thêm dependency vào package.json) |
| 1 | Bố cục | Cách thay thế không kéo thả trên điện thoại? | Trong menu ⋯: "Chuyển lên", "Chuyển xuống" (vô hiệu ở đầu/cuối danh sách) |
| 2 | Dữ liệu và cách ly người dùng | Thứ tự lưu thế nào khi Việc lặp hiện ở nhiều ngày? | Một cột `sort_order` trên `todos`, dùng chung mọi ngày (đúng epics, 1 migration) |
| 2 | Phạm vi và loại trừ | Việc mới tạo sau khi đã sắp xếp đặt ở đâu? | Cuối danh sách (chưa có sort_order thì xếp sau các Việc đã xếp) |
| 2 | Phạm vi và loại trừ | Có nút đặt lại thứ tự về theo giờ không? | Không, ngoài phạm vi |
| 2 | Bố cục | Điểm bắt kéo trên desktop? | Tay cầm ⋮⋮ riêng ở đầu hàng, chỉ hiện từ 768px |
| 3 | Trạng thái lỗi, rỗng, tải | Lưu thứ tự thất bại hoặc offline? | Lạc quan rồi hoàn lại và toast; offline thì vô hiệu hóa kéo và menu chuyển, báo offline như nút requiresOnline khác |
| 3 | Truy cập | Trợ năng khi chuyển thứ tự? | Thông báo tiếng Việt qua aria-live ("Đã chuyển … lên vị trí 2/5"); kéo bàn phím có announcements tiếng Việt; focus giữ trên hàng vừa chuyển |
| 3 | Phạm vi và loại trừ | Việc gộp từ Thu chi/Thói quen (không nằm trong todos)? | Không sắp xếp được, xếp cuối danh sách; chỉ Việc của To-do (source todo) có tay cầm và menu chuyển |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng TodoList, TodoRowMenu, DropdownMenu, notifyError/notifyOffline, OnlineProvider, sortTodos (giữ nguyên cho các lọc), todo actions; tạo mới sortTodosManual, reorderIds, moveTodoIds, describeTodoMove, reorderTodosAction, TodoSortableList, TodoRow |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và ghi? | Mặc định đề xuất: `reorderTodosAction(ids)` đặt tuyệt đối sort_order = vị trí (1..n) cho các Việc của chính người dùng chưa xóa mềm trong một lệnh; id không thuộc người dùng thì từ chối cả lệnh; tối đa 200 id không trùng; đặt lại cùng danh sách cho cùng kết quả |
| 4 | Lỗi và ca biên | Ca biên? | Mặc định đề xuất: danh sách 0 hoặc 1 Việc không có tay cầm/menu chuyển; Việc đã xong vẫn nằm trong cùng danh sách; Việc lặp dùng chung sort_order (đã nêu ở vòng 2); hai tab ghi đè lẫn nhau theo lần lưu sau cùng |
| 4 | Chế độ sáng tối | Sáng và tối? | Mặc định đề xuất: token ink-*, accent, card-green, hairline, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: qua `vi.ts` (tên tay cầm, Chuyển lên, Chuyển xuống, thông báo vị trí, announcements của dnd-kit, toast lỗi lưu thứ tự) |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide (GripVertical, ChevronUp, ChevronDown) |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (sortTodosManual với trộn có/chưa có sort_order, reorderIds, moveTodoIds ở đầu/cuối, describeTodoMove, schema ids); DB (đặt tuyệt đối, từ chối id lạ hoặc xóa mềm, cách ly A/B, đọc thấy thứ tự mới, Việc mới xếp cuối); trình duyệt sáng/tối 375/1280, kéo chuột, kéo bàn phím, menu chuyển, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: thêm 3 gói @dnd-kit/core, @dnd-kit/sortable, @dnd-kit/utilities (phải kiểm tương thích React 19; nếu không tương thích thì dừng và hỏi người dùng); có migration thêm cột sort_order (`drizzle-kit generate`, AD-9); kéo thả chỉ từ 768px nên cảm ứng dùng menu; Việc lặp dùng chung sort_order có thể đổi thứ tự ở ngày khác |
| 5 | Duyệt thiết kế | Mockup Sắp xếp thủ công Việc đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.
