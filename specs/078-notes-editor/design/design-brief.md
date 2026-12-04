# Yêu cầu thiết kế: Ghi chú — Soạn Ghi chú (story 5.4, FR-37)

Ngày: 2026-12-04. Người nhận: designer. Đầu ra cần trả: mockup (HTML, ảnh, hoặc link Figma/v0).

## 1. Bối cảnh
Life Manager là website tiếng Việt quản lý đời sống cá nhân, thiết kế cho điện thoại trước. Khu vực Ghi chú (`/notes`) hiện chỉ có trạng thái "sắp ra mắt". Người dùng cần viết ghi chú markdown mà không lo mất.

Luồng chính: ở bất kỳ trang nào, chạm "+" → "Ghi chú" → gõ → đóng. Ghi chú tự lưu và nằm trong `/notes`.

## 2. Phạm vi
**Có:** danh sách ghi chú; tạo, sửa, xóa; trình soạn markdown; xem trước; tự lưu; mục "Ghi chú" trong menu "+".

**Không (đừng thiết kế):** ghim, thẻ, lọc, tìm kiếm (story 5.5); Câu nói hay và thanh chuyển "Ghi chú · Câu nói hay" (story 5.6); màu riêng cho từng ghi chú; thanh công cụ rich-text (MVP chỉ markdown + xem trước).

## 3. Màn hình cần thiết kế
| # | Màn hình | Đường dẫn | Nội dung |
|---|---|---|---|
| 1 | Danh sách | `/notes` | Tiêu đề trang, lưới/danh sách thẻ ghi chú (tiêu đề, đoạn trích, thời điểm sửa), một nút chính tạo mới, menu "⋯" có Xóa |
| 2 | Soạn mới | `/notes/new` | Ô tiêu đề (bắt buộc, tự lấy tiêu điểm), ô nội dung, xem trước, nút quay lại, chỉ báo lưu |
| 3 | Soạn/sửa | `/notes/[id]` | Như màn 2, thêm menu "⋯" có Xóa |
| 4 | Menu "+" | mọi trang | Mục "Ghi chú" (đã có sẵn, nay mở `/notes/new`) |

**Chờ designer quyết:** cách xem trước markdown trên điện thoại (ví dụ tab Soạn/Xem, hoặc phương án khác) và trên desktop (gợi ý: soạn và xem cạnh nhau).

## 4. Hành vi cần thể hiện
- Tự lưu sau 800ms ngừng gõ, hiện chữ nhỏ "Đã lưu". Không có nút "Lưu" bắt buộc.
- Chưa có tiêu đề thì chưa lưu: hiện nhắc ở ô tiêu đề.
- Rời trang khi đã gõ nội dung nhưng chưa có tiêu đề: hộp hỏi "Bỏ thay đổi?" (Tiếp tục chỉnh sửa / Bỏ).
- Lưu lỗi hoặc mất mạng: giữ nguyên chữ, hiện "Chưa lưu · Thử lại", tự lưu lại khi có mạng; cảnh báo khi rời trang lúc còn chưa lưu. Banner "Không có kết nối" đã có sẵn.
- Xóa: không hỏi xác nhận; toast "Đã xóa ghi chú · Hoàn tác" 6 giây.

## 5. Trạng thái bắt buộc có trong mockup
Danh sách: đang tải (skeleton cùng hình dạng), rỗng (biểu tượng + câu mời + nút), lỗi tải (khối lỗi + "Thử lại"), có dữ liệu (gồm tiêu đề rất dài và nội dung rất dài).
Trình soạn: mới trống, đang gõ, đang lưu, đã lưu, chưa lưu/lỗi, thiếu tiêu đề, xem trước trống, xem trước đủ phần tử (tiêu đề cấp 1–3, đậm, nghiêng, danh sách, ô đánh dấu, bảng, trích dẫn, mã, liên kết), hộp "Bỏ thay đổi?", không tìm thấy ghi chú.

## 6. Kích thước và chế độ
390px, 768px, 1280px; sáng và tối. Kiểm thêm chữ to 200% và khi bàn phím điện thoại mở.

## 7. Ràng buộc giao diện
Nguồn đầy đủ: `_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/DESIGN.md` và `EXPERIENCE.md`; lệch thì `DESIGN.md` thắng.
- Màu khu vực Ghi chú: hồng (`card-pink` `#FBEAF0` / tối `#352230`, nhấn `ink-pink` `#B5416F`). Gần phẳng: viền hairline, không đổ bóng đậm, không gradient.
- Chữ Be Vietnam Pro; nội dung và ô nhập ≥ 16px; không chữ nào dưới 13px.
- Bo góc: thẻ 16px, ô nhập 8px, nút chính dạng viên thuốc. Mỗi màn hình một nút chính; thẻ không gắn thêm nút CTA.
- Vùng chạm ≥ 36px dưới 640px, ≥ 44px từ 640px; cách nhau ≥ 8px.
- Khung có sẵn: thanh đầu, thanh tab dưới và nút "+" nổi (không được che nội dung, chừa safe-area); thanh bên 72px (768–1023px) và 240px (≥ 1024px).
- Thành phần nên dùng lại: Card, EmptyState, Skeleton, menu "⋯", toast, nhóm chọn một (Segmented/tabs), hộp "Bỏ thay đổi?".
- Truy cập: tương phản AA, đi được toàn bộ bằng bàn phím, nút chỉ có biểu tượng phải có nhãn, trạng thái lưu không chỉ bằng màu và được trình đọc màn hình đọc.
- Chuyển động 150–250ms, tôn trọng giảm chuyển động.

## 8. Giọng chữ
Tiếng Việt, thân thiện, ngắn, xưng "bạn". Chữ gợi ý (designer được đề xuất lại): "Chưa có ghi chú nào", "Viết ghi chú đầu tiên", "Tiêu đề", "Viết gì đó… (hỗ trợ markdown)", "Đang lưu…", "Đã lưu", "Chưa lưu · Thử lại", "Thêm tiêu đề để lưu ghi chú".

## 9. Điểm còn mở (đề xuất, designer hoặc chủ dự án chốt)
- Giới hạn độ dài: tiêu đề 200 ký tự, nội dung 20.000 ký tự; thiết kế cách báo khi gần/chạm giới hạn.
- Thứ tự danh sách: ghi chú sửa gần nhất đứng đầu.
- Ảnh/banner trang trí: đề xuất không dùng.
