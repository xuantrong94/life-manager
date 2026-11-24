| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Sự kiện nhiều ngày (đã hỗ trợ ở Story 2.5) có được lặp không? | Có, mỗi lần lặp giữ nguyên độ dài |
| 1 | Phạm vi và loại trừ | Lặp hằng tuần chọn ngày thế nào? | Chọn các thứ như Việc lặp (7 chip T2…CN, nhiều lựa chọn) |
| 1 | Lỗi và ca biên | Lặp hằng tháng ngày 29, 30, 31 và hằng năm ngày 29/2? | Kẹp về ngày cuối tháng (31/1 → 28 hoặc 29/2 → 31/3; 29/2 → 28/2 năm thường, 29/2 năm nhuận) |
| 1 | Phạm vi và loại trừ | Sửa hoặc xóa một Sự kiện lặp áp dụng ra sao? | Cả chuỗi, ghi rõ trên sheet và toast; không sửa/xóa riêng một lần |
| 2 | Dữ liệu và cách ly người dùng | Quy tắc lặp lưu ở đâu? | Thêm 3 cột vào `events`: `repeat`, `repeat_days`, `repeat_until` (giống `todos`), 1 migration; mở rộng khi đọc, không lưu từng lần |
| 2 | Tái sử dụng registry | Khối chọn lặp trong EventSheet? | Mở rộng RepeatField dùng chung (thêm Hằng tháng, Hằng năm qua prop; To-do vẫn Không/Ngày/Tuần) |
| 2 | Bố cục | Dấu hiệu nhận biết Sự kiện lặp? | Icon lặp + mô tả ở danh sách ngày; lưới tháng/tuần hiển thị như Sự kiện thường |
| 2 | Lỗi và ca biên | Sửa từ một lần lặp bất kỳ, ô Ngày bắt đầu? | Hiện ngày bắt đầu của chuỗi, đổi thì dời cả chuỗi |
| 3 | Lỗi và ca biên | Lặp tuần mà ngày bắt đầu không trùng thứ đã chọn? | Lần đầu là thứ đã chọn kế tiếp, không tính ngày bắt đầu (mặc định bật sẵn chip thứ của ngày bắt đầu) |
| 3 | Lỗi và ca biên | Đổi giữa lặp và không lặp, "Đến ngày"? | Áp dụng cả chuỗi; Không lặp thì xóa repeat, repeat_days, repeat_until; "Đến ngày" tùy chọn, ≥ ngày bắt đầu, tối đa 2100-12-31, tính cả ngày đó |
| 3 | Bố cục | "Ngày k/n" của Sự kiện nhiều ngày lặp? | Theo lần lặp đang xem (k tính từ ngày bắt đầu của lần lặp chứa ngày đang xem, n cố định) |
| 4 | Lỗi và ca biên | Độ dài Sự kiện nhiều ngày so với chu kỳ? | Mặc định đề xuất: các lần lặp không chồng nhau; độ dài ≤ khoảng cách nhỏ nhất giữa hai lần liên tiếp (hằng ngày 1; hằng tuần theo khoảng cách nhỏ nhất giữa các thứ đã chọn, một thứ là 7; hằng tháng 28; hằng năm 365); vượt thì lỗi inline tiếng Việt, không gọi server |
| 4 | Trạng thái lỗi, rỗng, tải | Rỗng, tải, lỗi? | Mặc định đề xuất: như feat-0023/0024; lỗi lặp inline dưới trường (thứ trống khi hằng tuần, "Đến ngày" trước ngày bắt đầu, độ dài vượt chu kỳ); lưu lỗi thì toast |
| 4 | Truy cập | Truy cập? | Mặc định đề xuất: chip Lặp lại là nút + aria-pressed trong role group có nhãn; chip thứ như RepeatField; ghi chú "Áp dụng cho cả chuỗi" là văn bản (không chỉ icon); icon lặp trên hàng danh sách `aria-hidden` kèm mô tả bằng chữ; vùng chạm 44px; lỗi nối aria-describedby |
| 4 | Chế độ sáng tối | Sáng và tối? | Mặc định đề xuất: token ink-*, card-*, danger, không hex; mockup có bản tối; đo tương phản trên bản dựng thật |
| 4 | Nội dung chữ | Chuỗi chữ? | Mặc định đề xuất: qua `vi.ts` (Lặp lại, Không, Hằng ngày/tuần/tháng/năm, Các thứ trong tuần, Đến ngày, mô tả "Hằng tuần · T2, T4", "Hằng tháng · ngày 23", ghi chú chuỗi, "Sửa cả chuỗi", "Xóa cả chuỗi", toast "Đã xóa cả chuỗi sự kiện lặp · Hoàn tác", lỗi) |
| 4 | Tài nguyên và banner | Banner hoặc ảnh? | Mặc định đề xuất: không áp dụng; icon Repeat của Lucide đã dùng ở To-do |
| 4 | Kiểm thử | Kiểm thử bắt buộc? | Mặc định đề xuất: unit (mở rộng lặp ngày/tuần/tháng/năm, kẹp cuối tháng và năm nhuận, đổi tuần/tháng/năm, đến ngày, Sự kiện nhiều ngày lặp, khoảng cách nhỏ nhất, kiểm độ dài, mô tả lặp, schema); DB (tạo/sửa quy tắc lặp, đọc theo khoảng gồm chuỗi bắt đầu trước khoảng, đến ngày trước khoảng thì bỏ, xóa mềm và hoàn tác chuỗi, cách ly A/B); trình duyệt sáng/tối 375/1280, bàn phím, đo tương phản, chữ 200% |
| 4 | Phụ thuộc và rủi ro | Rủi ro? | Mặc định đề xuất: cần migration thêm 3 cột (`drizzle-kit generate`, AD-9) nên task đổi DB; đọc theo khoảng phải lấy cả chuỗi bắt đầu trước khoảng (lọc `repeat_until` rộng 366 ngày rồi lọc đúng khi mở rộng); chuỗi vô hạn chỉ mở rộng trong khoảng lưới (≤ 42 ngày); sửa từ lần lặp không phải lần đầu nên sheet phải đọc bản gốc của chuỗi; Mục lịch nguồn khác ngoài phạm vi |
| 5 | Duyệt thiết kế | Mockup Sự kiện lặp đúng ý để làm căn cứ tạo task chưa (kèm xác nhận các mục "mặc định đề xuất")? | Đúng ý, tiến tới bước duyệt |
Các dòng "Mặc định đề xuất" chưa được hỏi riêng từng câu; người dùng xác nhận chung ở vòng 5 cùng với mockup.
