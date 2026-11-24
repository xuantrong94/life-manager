| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Áp thiết kế ảnh tham chiếu 04/05 cho phạm vi nào? | Áp thiết kế ảnh 04/05 cho Main Content (Recommended). |
| 1 | Phạm vi và loại trừ | Khung điều hướng (SideNav, BottomTabBar, TopBar) trong ảnh khác EXPERIENCE.md; xử lý thế nào? | Ghi thành task riêng sau. |
| 1 | Bố cục | Chế độ lọc: cụm ‹ Hôm nay › xử lý thế nào để header không nhảy? | Giữ chỗ cụm ngày, vô hiệu hóa (Recommended). |
| 1 | Bố cục | Nút "Thêm việc" ở header đặt đâu? | Dùng nút + nổi / TopBar có sẵn (Recommended). |
| 2 | Nội dung chữ | Tiêu đề khung trống ở ngày khác? | "Việc ngày này" + mô tả theo ngày (Recommended). |
| 2 | Trạng thái lỗi, rỗng, tải | Khi tải/chuyển ngày, header xử lý thế nào? | Header đứng yên, chỉ skeleton danh sách (Recommended). |
| 2 | Bố cục | Badge "Hôm nay" đặt đâu và xử lý ở ngày khác? | Badge xuống dòng, giữ chỗ ở ngày khác (Recommended). |
| 2 | Chế độ sáng tối | Mockup phủ những chế độ/độ rộng nào? | Mockup sáng + tối, 390 và 1280 (Recommended). |
| 2 | Tài nguyên và banner | Có ảnh, icon mới hay banner không? | Chỉ icon ClipboardCheck (lucide) trong khung trống; không ảnh, không banner (ghi từ mockup đã xem). |
| 3 | Tái sử dụng registry | Hàm định dạng ngày ngắn "Thứ Ba, 24/11/2026"? | Tạo mới formatWeekdayShort (Recommended). |
| 3 | Tái sử dụng registry | Thành phần header mới? | Tạo mới TodoDayHeader, tái sử dụng phần còn lại (Recommended). |
| 3 | Kiểm thử | Cách kiểm chiều cao header bằng nhau giữa các trạng thái? | Đồng ý cả ba (Recommended): test đơn vị hàm thuần + ảnh chụp thật 390/768/1280 sáng/tối + số đo px. |
| 3 | Phụ thuộc và rủi ro | Rủi ro: khung điều hướng ảnh tham chiếu lệch, wrap chip lệch UX-DR5? | Đồng ý (Recommended): khung điều hướng là task riêng; chip xuống dòng chỉ khi không đủ chỗ. |
| 3 | Lỗi và ca biên | Ca biên: chữ phóng 200%, ngày tên dài, chuyển ngày liên tục? | Đồng ý (Recommended): header không đổi chiều cao; chip xuống dòng; không cắt chữ. |
| 3 | Truy cập | Nút ≥ 44px, cụm ngày khi lọc aria-disabled, ngày là h1, eyebrow không phải heading? | Đồng ý (Recommended). |
| 3 | Dữ liệu và cách ly người dùng | Có đụng DB/query/Server Action không? | Không áp dụng: chỉ đổi giao diện và định dạng ngày; không đụng DB, query, Server Action (đồng ý). |
| 4 | Duyệt thiết kế | Duyệt mockup header /todo (11 khung, sáng + tối, 390 và 1280, header cao bằng nhau)? | Duyệt thiết kế (Recommended). |
