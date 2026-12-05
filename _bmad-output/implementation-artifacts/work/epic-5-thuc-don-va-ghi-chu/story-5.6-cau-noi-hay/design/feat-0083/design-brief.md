# Yêu cầu thiết kế: Ghi chú — Câu nói hay (story 5.6, FR-39)

Ngày: 2026-12-05. Người nhận: designer. Đầu ra: mockup (HTML, ảnh hoặc link Figma/v0).

## 1. Bối cảnh
`/notes` đã có ô tìm, chip lọc thẻ, nhóm "Đã ghim" / "Khác", thẻ ghi chú và nút "Viết ghi chú mới". Task này **thêm** Câu nói hay vào khu Ghi chú, không vẽ lại phần đã có. Ảnh hiện trạng: `_bmad-output/implementation-artifacts/work/epic-5-thuc-don-va-ghi-chu/story-5.5-ghim-the-tim-kiem-ghi-chu/design/feat-0082/screens/`.

## 2. Phạm vi
**Có:** thêm, sửa, xóa (Hoàn tác 6 giây), đánh dấu và bỏ yêu thích; một câu ngẫu nhiên với liên kết "Câu khác".
**Không:** lọc hay tìm câu; thẻ; ghim; nhập hàng loạt; chia sẻ; câu có sẵn của hệ thống; hiện câu trên Dashboard.

## 3. Cần thiết kế
| # | Vị trí | Nội dung |
|---|---|---|
| 1 | `/notes` và `/notes?tab=quotes` | Hai tab "Ghi chú" / "Câu nói hay" (kiểu nhóm chọn một đang dùng ở Thói quen) |
| 2 | Tab Ghi chú, trên đầu | Thẻ câu ngẫu nhiên: nội dung, nguồn (nếu có), liên kết chữ "Câu khác" |
| 3 | Thẻ câu ngẫu nhiên khi chưa có câu | Trạng thái rỗng gọn, liên kết "Thêm câu đầu tiên" |
| 4 | Tab Câu nói hay | Danh sách câu, mới thêm trước; mỗi mục: nội dung, nguồn, nút yêu thích, menu "⋯" (Sửa, Xóa); nút thêm câu của tab |
| 5 | Biểu mẫu thêm/sửa | Sheet (điện thoại) / hộp thoại (màn rộng): "Nội dung", "Nguồn (không bắt buộc)", nút Lưu |

## 4. Quy tắc hành vi
- Câu ngẫu nhiên chọn đều trong mọi câu của người dùng mỗi lần mở trang; "Câu khác" không lặp câu đang hiện; chỉ có một câu thì ẩn "Câu khác".
- Nội dung bắt buộc, 1–500 ký tự, giữ xuống dòng; nguồn tùy chọn, tối đa 100 ký tự; cho phép câu trùng.
- Yêu thích chỉ đánh dấu bằng biểu tượng, không đổi thứ tự.
- Biểu mẫu có nút Lưu, không tự lưu; đóng khi đang sửa dở thì hỏi "Bỏ thay đổi?".
- Mất mạng: chặn thêm, sửa, xóa, yêu thích.

## 5. Trạng thái phải có
Chưa có câu nào (thẻ và tab); chỉ một câu; câu dài 500 ký tự nhiều dòng; không có nguồn; nguồn dài 100 ký tự; đang lọc hoặc tìm ghi chú (designer đề xuất thẻ câu còn hiện hay ẩn); chưa có ghi chú nào nhưng đã có câu; skeleton; lỗi tải; lỗi trong biểu mẫu (rỗng, quá dài); đang lưu; mất mạng; yêu thích lỗi (hoàn lại, toast); toast xóa kèm Hoàn tác.

## 6. Kích thước
390, 768, 1280px; sáng và tối; chữ to 200%.

## 7. Ràng buộc
Theo `DESIGN.md` (thắng khi lệch) và `EXPERIENCE.md`:
- Chỉ token sẵn có; Ghi chú dùng `card-pink` / `ink-pink`; tab và nút chọn nền `accent`, chữ `on-accent`.
- Một nút chính mỗi màn hình; "Câu khác" và "Thêm câu đầu tiên" là liên kết chữ gọn, không thêm nút CTA trên thẻ.
- Icon lucide; chữ Be Vietnam Pro, ô nhập ≥ 16px, không chữ nào dưới 13px.
- Vùng chạm ≥ 36px (<640px) / ≥ 44px (≥640px); nút chỉ có icon phải có nhãn; trạng thái yêu thích không chỉ bằng màu (icon đặc/rỗng).
- Không gradient, banner, ảnh hay tài nguyên mới.

## 8. Chữ gợi ý
"Ghi chú", "Câu nói hay", "Câu khác", "Thêm câu", "Thêm câu đầu tiên", "Chưa có câu nói hay nào", "Nội dung", "Nguồn (không bắt buộc)", "Lưu", "Sửa", "Xóa", "Yêu thích", "Bỏ yêu thích", "Đã xóa câu nói", "Hoàn tác".
