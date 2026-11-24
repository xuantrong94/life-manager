| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Phạm vi UI của Story 3.1 trên /finance làm đến đâu? | Trang quản lý Ví + Danh mục: xem, thêm, sửa, ẩn/hiện. Chưa có Giao dịch (Story 3.2) nên chưa có tổng quan tháng |
| 1 | Dữ liệu và cách ly người dùng | Bộ Danh mục mặc định tạo khi nào? | Tạo lười khi vào Thu chi lần đầu (một giao dịch DB, idempotent); tài khoản cũ cũng có |
| 1 | Dữ liệu và cách ly người dùng | Ví mặc định cho tài khoản mới? | Một ví "Tiền mặt" |
| 2 | Dữ liệu và cách ly người dùng | Danh mục chi mặc định? | 8 mục chi phổ biến: Ăn uống, Đi lại, Nhà ở, Hóa đơn, Mua sắm, Sức khỏe, Giải trí, Khác |
| 2 | Dữ liệu và cách ly người dùng | Danh mục thu mặc định? | Lương, Thưởng, Thu nhập khác |
| 2 | Phạm vi và loại trừ | Xóa hay chỉ ẩn Danh mục/Ví? | Chỉ ẩn/hiện lại, không có nút Xóa |
| 2 | Phạm vi và loại trừ | Quy tắc sửa? | Đổi tên, icon, màu; không đổi thu/chi của Danh mục |
| 3 | Bố cục | Chọn icon và màu Danh mục thế nào? | Bảng icon và màu token có sẵn, lưu khóa không lưu hex |
| 3 | Bố cục | Bố cục /finance? | Hai tab Ví / Danh mục, thêm và sửa bằng sheet |
| 3 | Phạm vi và loại trừ | Ví có hiện số dư không? | Tên + loại, chưa hiện số dư (số dư cần Giao dịch, để Story 3.2/3.3) |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng Sheet, Chip/ChipRow, EmptyState, DropdownMenu, OnlineProvider, notifyError/notifyOffline, safeAction, ownedBy, idSchema, màu token card-*; tạo mới lib/money.ts (đã planned), bảng fin_accounts, fin_categories (đã planned), module src/features/finance |
| 4 | Dữ liệu và cách ly người dùng | Cách ly và ghi? | Mặc định đề xuất: mọi truy vấn và ghi qua requireUser + ownedBy (AD-1); ẩn bằng archived_at; tên không trùng (không phân biệt hoa thường) trong cùng người dùng và cùng loại (Ví cùng người dùng); tối đa 30 Ví và 100 Danh mục; không cho ẩn Ví đang hoạt động cuối cùng; gieo mặc định bằng khóa tư vấn pg_advisory_xact_lock theo user để hai tab mở cùng lúc không gieo đôi |
| 4 | Lỗi và ca biên | Quy tắc tiền? | Mặc định đề xuất: formatVnd(17600000) = "17.600.000đ", số âm "-45.000đ"; formatVndShort: ≥ 1 tỷ "1,2 tỷ", ≥ 1 triệu "17,6tr" (tối đa 1 chữ số thập phân, bỏ ",0"), ≥ 1 nghìn "45k", dưới đó "950đ"; parseVnd nhận "17.600.000", "17600000", "17,6tr", "45k", "1,2 tỷ", trả null nếu rỗng, âm, có phần lẻ không hậu tố, sai chữ, hoặc vượt 10^13; chỉ dùng số nguyên (BigInt/Math, không tính trôi số thực) |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, rỗng, tải? | Mặc định đề xuất: tab rỗng (đã ẩn hết) có EmptyState + nút thêm; lưu lỗi thì giữ sheet và hiện lỗi dưới trường; tên trùng báo "Tên này đã có"; offline thì nút Lưu/ẩn aria-disabled và toast offline như nút requiresOnline; Suspense skeleton cùng kích thước |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: tab là liên kết có aria-current, hàng có menu ⋯ ≥ 44px với tên nêu rõ, sheet có tiêu điểm, chọn icon/màu bằng nhóm radio có nhãn, màu không là thông tin duy nhất (có tên và icon), ẩn/hiện báo qua toast aria-live |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, card-*, hairline, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (khóa finance.*): tab "Ví", "Danh mục", loại ví "Tiền mặt/Ngân hàng/Khác", nhóm "Chi", "Thu", "Đã ẩn", nút "Ẩn", "Hiện lại", lỗi và toast |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit money.ts (định dạng, rút gọn, đọc, biên, khứ hồi), schema và logic (bảng mặc định, chuẩn hóa tên, trùng tên); DB (gieo mặc định idempotent kể cả gọi song song, thêm/sửa/ẩn, cách ly A/B, tên trùng, giới hạn, ẩn Ví cuối cùng bị từ chối, Danh mục ẩn không vào danh sách chọn nhưng còn hàng); trình duyệt sáng/tối 375/1280, sheet, ẩn/hiện, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói; 1 migration tạo 2 bảng (drizzle-kit generate, AD-9); các bảng fin_* khác vẫn planned cho Story sau; không có số dư và không có xóa nên ít rủi ro mất dữ liệu; gieo lười ghi khi render trang nên phải idempotent |
| 5 | Duyệt thiết kế | Mockup Ví và Danh mục đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.
