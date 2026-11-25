| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Bố cục | Hóa đơn định kỳ nằm ở đâu trong Thu chi? | Tab Hóa đơn mới (6 tab: Tổng quan · Giao dịch · Ngân sách · Hóa đơn · Ví · Danh mục) |
| 1 | Phạm vi và loại trừ | "Đã trả" trong Story này hiểu thế nào (đánh dấu trả là Story 3.6)? | Nhóm Đã trả rỗng đến Story 3.6 |
| 1 | Dữ liệu và cách ly người dùng | Chu kỳ hóa đơn gồm loại nào? | Tuần, Tháng, Năm |
| 2 | Nội dung chữ | "Sắp đến hạn" là trong bao nhiêu ngày? | 7 ngày tới |
| 2 | Phạm vi và loại trừ | Hóa đơn có gán Ví hoặc Danh mục mặc định cho Story 3.6 không? | Không, Story 3.6 tự hỏi khi trả |
| 2 | Lỗi và ca biên | Xóa hóa đơn xử lý thế nào? | Xóa hẳn dòng kèm Hoàn tác 6 giây |
| 3 | Dữ liệu và cách ly người dùng | Khi sửa hóa đơn sửa được gì? | Tất cả trường (tên, số tiền, chu kỳ, hạn kế tiếp, ghi chú) |
| 3 | Lỗi và ca biên | Giới hạn số hóa đơn mỗi người dùng? | Tối đa 100 |
| 3 | Bố cục | Dựng mockup 375px gồm tab Hóa đơn 3 nhóm, sheet thêm/sửa, trống? | Đồng ý, dựng mockup |
| 4 | Tái sử dụng registry | Tái dùng gì? | Mặc định đề xuất: tái dùng FinanceTabs (thêm tab thứ sáu), ChipRow, EmptyState, Sheet, parseFinanceTab, buildFinanceHref, formatVnd/formatVndShort/parseVnd, addDays/addMonths/toLocalDate (lib/dates), ownedBy/ownedById, notifyError/notifyOffline/notifyUndo, safeAction; tạo mới bảng fin_bills (đã planned), truy vấn/hành động/hàm thuần hóa đơn, BillList, BillSheet |
| 4 | Dữ liệu và cách ly người dùng | Cột và ghi? | Mặc định đề xuất: fin_bills(id, user_id fk cascade, name text 1..60, amount_vnd bigint 1..10^13, recurrence weekly/monthly/yearly, next_due date, note text null ≤200, timestamps); không có cột Ví/Danh mục mặc định và auto_create_transaction (Story 3.6 thêm nếu cần); mọi đọc/ghi qua requireUser + ownedBy; tạo kiểm giới hạn 100 trong giao dịch DB có khóa tư vấn |
| 4 | Lỗi và ca biên | Phân nhóm và hàm kỳ kế tiếp? | Mặc định đề xuất: hôm nay theo múi giờ người dùng; Quá hạn = next_due < hôm nay, sắp theo hạn tăng, nhãn "Trễ n ngày"; Sắp đến hạn = next_due ≥ hôm nay, sắp theo hạn tăng, nhãn "Hôm nay" / "Còn n ngày" (trong 7 ngày và xa hơn cùng một nhóm); Đã trả rỗng đến Story 3.6; nhóm Quá hạn đứng đầu; hàm thuần nextDueDate(due, recurrence) cộng 7 ngày / 1 tháng kẹp ngày cuối tháng (31/1 → 28 hoặc 29/2, giữ ngày gốc không trôi) / 1 năm (29/2 → 28/2 năm thường), kẹp 2100-12-31; Story 3.5 chỉ dựng hàm và dùng trong hiển thị "kỳ kế tiếp" khi sửa, chưa dời hạn (Story 3.6) |
| 4 | Trạng thái lỗi, rỗng, tải | Lỗi, tải, offline, trống? | Mặc định đề xuất: Suspense skeleton cùng kích thước; trống hiện EmptyState "Chưa có hóa đơn nào" + nút "Thêm hóa đơn"; lưu lỗi giữ sheet kèm lỗi dưới trường; offline thì Lưu/Xóa aria-disabled + toast offline (requiresOnline); đạt 100 hóa đơn báo "Bạn đã đạt tối đa 100 hóa đơn" |
| 4 | Truy cập | Trợ năng? | Mặc định đề xuất: nhóm là heading cấp 2 kèm số lượng; trạng thái trễ có chữ không chỉ dựa vào màu; menu ⋯ ≥ 44px nêu tên; chọn Chu kỳ là nhóm radio ≥ 44px; sheet có tiêu điểm, lỗi nối aria-describedby; chữ 200% không vỡ |
| 4 | Chế độ sáng tối | Sáng tối? | Mặc định đề xuất: token ink-*, accent, danger, card-*, hairline, không hex; mockup có bản tối; đo tương phản danger trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: mọi chuỗi qua vi.ts (finance.bills.*): "Hóa đơn", "Thêm hóa đơn", "Sửa hóa đơn", "Xóa hóa đơn", "Quá hạn", "Sắp đến hạn", "Đã trả", "Trễ {n} ngày", "Còn {n} ngày", "Hôm nay", "Hằng tuần/tháng/năm", lỗi và toast |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Lucide |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (nextDueDate tháng 28/29/30/31, năm nhuận, tuần, kẹp 2100; groupBills biên hôm nay/hôm qua/+7; billStatusLabel; billSchema); DB (tạo/sửa/xóa, giới hạn 100, cách ly A/B, id người khác bị từ chối, khôi phục sau xóa); trình duyệt sáng/tối 375/768/1280, thêm, sửa, xóa + Hoàn tác, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: không thêm gói; 1 migration tạo fin_bills (drizzle-kit generate, AD-9); thêm tab thứ sáu làm hàng tab dài hơn nên đã dùng ChipRow; Hoàn tác xóa tạo lại dòng với id mới (chấp nhận, vì Story 3.6 sẽ chặn xóa khi đã có lần trả) |
| 5 | Duyệt thiết kế | Mockup Hóa đơn định kỳ đúng ý để làm căn cứ tạo task chưa (kèm các mặc định đề xuất)? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.
