# Yêu cầu thiết kế: Ghi chú — Ghim, thẻ, tìm kiếm (story 5.5, FR-38)

Ngày: 2026-12-04. Người nhận: designer. Đầu ra: mockup (HTML, ảnh hoặc link Figma/v0).

## 1. Bối cảnh
`/notes` đã có danh sách thẻ ghi chú, trình soạn markdown tự lưu (`/notes/new`, `/notes/[id]`) và menu "⋯" có Xóa. Task này **thêm** vào các màn đó, không vẽ lại từ đầu. Ảnh hiện trạng: `_bmad-output/implementation-artifacts/work/epic-5-thuc-don-va-ghi-chu/story-5.4-soan-ghi-chu/design/feat-0080/screens/`.

## 2. Phạm vi
**Có:** ghim/bỏ ghim; gắn và gỡ thẻ; lọc theo một thẻ; tìm theo tiêu đề và nội dung.
**Không:** màu riêng cho ghi chú; Câu nói hay (5.6); tìm kiếm chung toàn App (6.6); lọc nhiều thẻ; trang quản lý thẻ, đổi tên thẻ.

## 3. Cần thiết kế
| # | Vị trí | Nội dung |
|---|---|---|
| 1 | `/notes` đầu trang | Ô tìm; hàng chip lọc thẻ ("Tất cả" và các thẻ), cuộn ngang |
| 2 | `/notes` danh sách | Nhóm ghi chú ghim ở trên, nhóm còn lại ở dưới; trong mỗi nhóm sửa gần nhất trước |
| 3 | Thẻ ghi chú | Dấu hiệu đã ghim; các thẻ của ghi chú; menu "⋯" thêm Ghim / Bỏ ghim |
| 4 | Trình soạn | Khu gắn thẻ: gõ tự do, gợi ý thẻ đã dùng, chip gỡ được; menu "⋯" thêm Ghim / Bỏ ghim |

## 4. Quy tắc hành vi
- Ghim không đổi thời điểm "Sửa …".
- Thẻ: tối đa 10 thẻ mỗi ghi chú, 30 ký tự mỗi thẻ, không trùng (không phân biệt hoa thường).
- Chọn một thẻ để lọc; tìm và lọc cùng thỏa; giữ trên địa chỉ (`?q=`, `?tag=`).
- Tìm bỏ qua dấu tiếng Việt và hoa thường.
- Thẻ được lưu cùng lần tự lưu; ghi chú chưa có tiêu đề thì chưa lưu.
- Thẻ không còn ghi chú nào dùng thì biến khỏi bộ lọc và gợi ý.

## 5. Trạng thái phải có
Không có kết quả (khác với chưa có ghi chú), có nút "Xóa lọc"; đang lọc/đang tìm; skeleton cập nhật theo bố cục mới; chỉ có ghi chú ghim; không có thẻ nào (ẩn hàng chip hay không: designer đề xuất); thẻ tên dài, 10 thẻ trên một ghi chú; chạm giới hạn 10 thẻ; thẻ trùng; mất mạng (ghim, gắn thẻ bị chặn); ghim lỗi (hoàn lại, toast).

## 6. Kích thước
390, 768, 1280px; sáng và tối; chữ to 200%.

## 7. Ràng buộc
Theo `DESIGN.md` (thắng khi lệch) và `EXPERIENCE.md`:
- Token sẵn có: nút/chip chọn nền `accent`, chữ `on-accent`, không dấu ✓, không đổi độ đậm; Ghi chú dùng `card-pink` / `ink-pink`.
- Chip cao 32px, vùng chạm ≥ 36px (<640px) / ≥ 44px (≥640px), cách ≥ 8px. Chip dùng cho thẻ và lọc.
- Icon lucide; chữ Be Vietnam Pro, ô nhập ≥ 16px, không chữ nào dưới 13px; chip một dòng.
- Cả thẻ ghi chú bấm được để mở chi tiết (trừ menu "⋯"); đừng đặt thêm nút CTA trên thẻ.
- Một nút chính mỗi màn hình; không banner, ảnh hay tài nguyên mới.
- Đi được bằng bàn phím, nút chỉ có icon phải có nhãn, trạng thái ghim không chỉ bằng màu.

## 8. Chữ gợi ý
"Tìm ghi chú…", "Tất cả", "Đã ghim", "Khác", "Ghim", "Bỏ ghim", "Thêm thẻ…", "Không tìm thấy ghi chú phù hợp", "Xóa lọc", "Tối đa 10 thẻ cho một ghi chú".
