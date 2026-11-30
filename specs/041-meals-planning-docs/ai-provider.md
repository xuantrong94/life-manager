# So sánh Anthropic và Gemini (tra ngày 2026-11-30)

Lưu ý: bản so sánh do Claude (model của Anthropic) soạn. Chưa thử chất lượng model nào.

Nguồn: https://platform.claude.com/docs/en/about-claude/pricing · https://platform.claude.com/docs/en/manage-claude/api-and-data-retention · https://www.anthropic.com/legal/aup (hiệu lực 2026-11-12) · https://aistudio.google.com/docs/pricing (chỉ đọc 100.000/118.365 ký tự đầu) · https://aistudio.google.com/docs/terms

## Giá trả phí, USD mỗi 1 triệu token (vào / ra)
- Claude Haiku 5.5 (prompt ≤ 100K): 0,10 / 0,50
- Claude Sonnet 5.5: 2 / 10
- gemini-2.5-flash-lite: 0,10 / 0,40 (thế hệ cũ)
- gemini-3.1-flash-lite: 0,25 / 1,50
- gemini-3.5-flash-lite: 0,30 / 2,50
- gemini-3.8-flash: 0,75 / 3,75 đến 2026-12-31; 1,50 / 7,50 từ 2027-01-01

## Ước tính tháng cho 100 người dùng thường xuyên (giả định)
Mỗi người: 10 lần tách công thức (6.000/1.500 token), 4 lần gợi ý món (1.500/1.000), 4 lần lập thực đơn (4.000/2.000). Tổng 8,2 triệu token vào, 2,7 triệu token ra. Giả định số token như nhau giữa các model, chưa tính token suy luận, ảnh và gọi lại.
Haiku 5.5 ≈ 2,17; 2.5-flash-lite ≈ 1,90; 3.1-flash-lite ≈ 6,10; 3.5-flash-lite ≈ 9,21; 3.8-flash ≈ 16,28 (2027: 32,55); Sonnet 5.5 ≈ 43,40.

## Điều khoản
- Gemini: bậc miễn phí dùng dữ liệu để cải thiện sản phẩm, người có thể đọc, không được gửi thông tin cá nhân hoặc nhạy cảm; người dùng API phải từ 18 tuổi và không dùng trong app hướng tới hoặc nhiều khả năng được người dưới 18 truy cập; không dùng để tư vấn y tế; app cho người dùng ở EEA, Thụy Sĩ, Anh phải dùng bậc trả phí.
- Anthropic: dữ liệu giữ lại không dùng để huấn luyện nếu không được phép; thời hạn lưu theo chính sách thương mại riêng (nguồn thứ cấp: 30 ngày, chưa mở được trang gốc), nội dung bị gắn cờ có thể giữ tới 2 năm. Nội dung wellness về dinh dưỡng không thuộc nhóm rủi ro cao; chẩn đoán, điều trị thì thuộc, cần người có chuyên môn duyệt. App phục vụ người dưới 18 phải theo hướng dẫn bổ sung (chưa đọc).
