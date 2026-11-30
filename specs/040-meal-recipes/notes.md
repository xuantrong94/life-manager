# Ghi chú làm rõ (2026-11-30) — đổi phạm vi Thực đơn

`spec.md` trong thư mục này viết trước khi đổi phạm vi, nên đã cũ. Chưa tạo task, chưa sửa tài liệu kế hoạch.

## Trả lời của người dùng (nguyên văn)

| Vòng | Câu hỏi (rút gọn) | Trả lời |
|---|---|---|
| 1 | /meals hiện thế nào? | "(có thể đổi specs nếu cần) đây là tính năng AI cho phép người dùng cung cấp số lượng người ăn, bữa trong ngày, lượng calo và các thông tin cần thiết khác, từ đó ứng dụng sẽ xây dựng thực đơn cho cả tuần. tính năng \"hỏi AI\" này đã được demo ở dự án medpro-ssr (/Users/trong/Cowork/WORKS/HANDOVER-CHUC-NANG-TRANG-CHUYEN-KHOA.md)" |
| 1 | Nguyên liệu bắt buộc nhập gì? | "thay đổi spec" |
| 1 | Xem Công thức ở đâu? | Trang chi tiết riêng (Recommended) |
| 1 | Thẻ và tìm kiếm | Gắn thẻ và lọc (Recommended) |
| 2 | Xếp tính năng AI thế nào? | "ưu tiên AI làm trước, tôi chưa có công thức (thảo luận lại nếu cần)" |
| 2 | Nguyên liệu theo cách nào? | Luôn đủ cả ba, kèm calo |
| 2 | Nhà cung cấp AI | Chốt ở bước kiến trúc (Recommended) |
| 2 | Cập nhật tài liệu lúc nào? | Cập nhật tài liệu trước (Recommended) |

Lựa chọn "Luôn đủ cả ba, kèm calo" được mô tả là: thêm khẩu phần và calo mỗi suất vào Công thức; nhập tay cũng phải đủ số lượng và đơn vị.

## Mẫu luồng tham khảo từ bản demo
Nhập vài thông tin → backend gọi AI → chuẩn hóa kết quả → đổ vào form → người dùng kiểm tra, sửa → mới lưu.

## Người dùng bổ sung (thảo luận tiếp, nguyên văn)

> chú ý: trong app này, công thức và món ăn là 2 khái niệm tương tự nhau, món ăn là chỉ tên, công thức là phần detail của món ăn.
> tạo công thức và lập thực đơn tuần là 2 task hoàn toàn khác nhau
>
> * tạo công thức cho phép người dùng tự nhập thông tin công thức hoặc yêu cầu người dùng mô tả mục tiêu, nguyên liệu, AI sẽ TƯ VẤN để CHỌN ra công thức phù hợp sau khi đã tìm ở các trang nấu ăn uy tín (chú ý không tự tạo công thức)
> * lập thực đơn tuần dựa trên công thức local trước, nếu HOÀN TOÀN không phù hợp thì trở về bước tạo công thức, không lập thực đơn tuần nếu công thức đó chưa được lưu trong hệ thống
> * công thức có thể được truy cập cho mọi user, chỉ thực đơn là thuộc về cá nhân
> * thực đơn tuần có thể share cho người khác, trường hợp thực đơn cho 2 người thì mở rộng cho phép cả 2 người đều được xem thực đơn
>
> user flow mong muốn cho case 2 người, nấu ăn chung
>
> 1. người dùng cung cấp dữ liệu sức khỏe cho app (chiều cao, cân nặng, độ tuổi)
> 2. app thực hiện tư vấn sức khỏe (prompt 1) tìm và lập danh sách các công thức phù hợp, bỏ qua yếu tố số lượng người ăn, thêm chú ý người dùng tự điều chỉnh theo số lượng người dùng. người dùng lựa chọn công thức theo sở thích và điều kiện
> 3. lập thực đơn tuần gợi ý dựa trên các kết quả người món ăn người dùng chọn ở bước 2 bằng cách gửi prompt 2, prompt 2 sẽ trả về thực đơn
> 4. dựa trên thực đơn tính lượng nguyên liệu cần mua và lập danh sách, ở chức năng share thực đơn (đặt tên là "nấu cùng nhau" của các thành viên) thành viên có thể thực hiện mua, check done để tránh mua trùng

## Người dùng giải quyết các điểm vướng (nguyên văn, kèm ảnh 4 trang: cooky.vn, bepgiadinh.com, dienmayxanh.com/vao-bep, cookpad.com/vn)

> 1. công thức được chia sẻ - sử dụng làm nguồn có số lượng không khớp với số người nên ở bước này chỉ lấy trực tiếp công thức về, bước tính toán và lên thực đơn mới yêu cầu người dùng cung cấp thông tin số người. Công thức là chung và cố định, số lượng nguyên liệu sẽ được app tính toán, không điều chỉnh lại công thức
> 2. và 3. đề xuất tên món, người dùng sẽ cung cấp link, từ link lấy thông tin về
> 4. bạn có thể dựa trên công thức tính để tính calo không
> 5. các thông tin sức khỏe đảm bảo không share nhưng cho phép share mức calo khuyến nghị (người dùng nhập hoặc app tự tính) khi tham gia chức năng "nấu cùng nhau"
> 6. đồng ý 7. đồng ý 8. đồng ý
>
> Cần chốt: 1. đã trả lời · 2. app không có mục đích thương mại, tạm thời bỏ qua vấn đề bản quyền · 3. quyền lợi như nhau · 4. hình ảnh

## Thử 4 trang (2026-11-30, chỉ tải trang chủ và robots.txt bằng curl)
- cooky.vn (www): curl báo chứng chỉ SSL hết hạn; không bỏ qua kiểm tra.
- dienmayxanh.com: HTTP 403 cho cả trang vào bếp và robots.txt.
- bepgiadinh.com, cookpad.com/vn: trang chủ HTTP 200; robots.txt cấm ClaudeBot, anthropic-ai, Claude-Web (nhóm `*` được phép, trừ vài đường dẫn ở Cookpad). Vì vậy agent không tải trang công thức.
- Chưa kiểm: trang công thức có dữ liệu cấu trúc Recipe hay không; máy chủ production có bị chặn hay không.

## Bổ sung tiếp (nguyên văn)

> * AI gợi ý tên món → bạn tìm và dán link → app lấy công thức từ link, nếu link lỗi thì yêu cầu người dùng cung cấp công thức ở định dạng khác (hình ảnh, html, md, text)
> * khi thiết kế thực đơn chú ý ngày trong tuần để chọn món ăn phù hợp với effort chuẩn bị, ngày trong tuần thì món nhanh, cuối tuần có thể món cầu kì hơn
> * giải thích rõ ý 2 và 3
> * flow cơ bản để chọn thực đơn: chọn từ các món ăn có sẵn, tránh trùng nhau, từ thực đơn đã duyệt lên danh sách nguyên liệu cần chuẩn bị

Ý 2 (một bữa nhiều món) và ý 3 (tính lượng theo số suất): đang chờ người dùng xác nhận sau khi được giải thích.

## Chốt ý 3 (nguyên văn)

> * không cần hướng dẫn người dùng chia % suất, người dùng tự biết và tự chia phần ăn hợp lý, số calo được app sử dụng để tính tổng là chủ yếu, việc quá chi tiết mỗi người bao nhiêu quả trứng, bao nhiêu miếng thịt là không cần thiết

Hệ quả: bỏ so sánh % calo và mọi phần chia theo từng người. App chỉ tính tổng lượng nguyên liệu (theo số suất) và tổng calo.
Ý 2 (một bữa nhiều món): người dùng không phản đối, chưa xác nhận bằng lời.

## Hai phương án lập thực đơn tuần (nguyên văn)

> khi lập thực đơn tuần cho phép người dùng chọn 2 phương án: đơn giản hoặc phức tạp
> đơn giản là cho người bận rộn, buổi trưa & tối ăn cùng 1 món do buổi trưa đem cơm đi làm, có thể nấu vào buổi tối hoặc sáng (món canh hạn chế để qua đêm?); phức tạp là nấu bữa nào ăn xong bữa đó

Đề xuất đang chờ xác nhận: chọn nấu tối (tối D + trưa D+1) hoặc nấu sáng (trưa D + tối D); thuộc tính công thức "để dành được / nên ăn ngay"; canh rau và rau nấu mới ở bữa tại nhà; cuối tuần mặc định nấu bữa nào ăn bữa đó, đổi được.

## Chốt "vừa đủ" và gia vị (nguyên văn)

> không tính lượng gia vị trong danh sách nguyên liệu cần đi mua, chỉ danh sách các nguyên liệu chính. cho phép các lượng "vừa đủ" trong công thức, bao gồm công thức cho người dùng nhập

## Chốt calo (nguyên văn)

> calo là thông số tham khảo, cho phép lệch khoảng 10%, ngoài ra phải trừ 20% bữa sáng (không lên thực đơn) để tính calo trong ngày

## Phỏng vấn lại Story 5.1 (sau docs-0043)
`spec.md` cũ trong thư mục này sẽ viết lại. Phỏng vấn hiện hành ở `qa.md`; mockup ở `design/mockup.html` (đang chờ người dùng xem).
