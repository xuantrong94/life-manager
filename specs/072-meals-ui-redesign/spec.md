# Feature Specification: Thực đơn: Công thức, Gợi ý món, Hồ sơ sức khỏe theo kiểu mới (Story 7.12)

**Created**: 2026-12-03

**Status**: Draft

## Clarifications

### Session 2026-12-03

- Q: Phần mockup còn thiếu xử lý thế nào? → A: Dựng theo đặc tả
- Q: Giao diện Thực đơn gồm 8 màn và 13 hộp thoại. Chia task thế nào? → A: 3 task (Recommended)
- Q: Chỉ đổi giao diện, giữ nguyên hành vi, dữ liệu và Server Action; ảnh công thức để task sau? → A: Đúng, chỉ giao diện (Recommended)
- Q: Viết lại giao diện trong component Thực đơn hiện có, dùng shadcn và AppShell sẵn có, không tạo bảng hay Server Action mới? → A: Đồng ý (Recommended)
- Q: Mockup lệch app ở loại món, mục tiêu AI, nút Thêm ảnh, chữ video, nút màu nhấn trên thẻ gợi ý. Xử lý thế nào? → A: Theo app (Recommended)
- Q: Không đổi bảng, truy vấn, Server Action hay quyền; quyền theo người tạo và theo Phòng giữ như hiện tại? → A: Đúng (Recommended)
- Q: Đặc tả nêu hành vi mà app chưa có thì làm gì? → A: Ghi lại, task riêng (Recommended)
- Q: tsc, lint, Vitest, test:db, build, e2e liên quan xanh; ảnh thật 390/768/1280 sáng và tối? → A: Đồng ý (Recommended)
- Q: Thứ tự Công thức, Thực đơn tuần, Đi chợ và Phòng; task công thức có ảnh làm khi nào? → A: Sau cả 3 task (Recommended)
- Q: Theo mockup trong vùng nội dung, giữ khung app; chỗ thiếu dựng theo đặc tả; hộp thoại điện thoại mở từ dưới, desktop ở giữa hoặc cạnh phải? → A: Đồng ý (Recommended)
- Q: Khung xương khi tải, nút khóa khi đang gửi, rỗng và lỗi theo đặc tả, mất mạng dùng dải báo chung, Hoàn tác như hiện tại? → A: Đồng ý (Recommended)
- Q: Vùng chạm 44px, bàn phím, nhãn cho nút icon, kéo thả có menu Chuyển sang thay thế, tôn trọng giảm chuyển động? → A: Đồng ý (Recommended)
- Q: Dùng token màu dự án (DESIGN.md thắng), không chép mã màu mockup; sáng và tối đạt tương phản? → A: Đồng ý (Recommended)
- Q: Giữ chuỗi vi.ts, chỉ thêm hoặc sửa chỗ bố cục mới cần; không đưa dữ liệu mẫu, nhãn M1/M2, chú thích mockup vào app? → A: Đồng ý (Recommended)
- Q: Không tải ảnh, font, CSS ngoài; dùng font và icon dự án; không thêm banner hay ảnh minh họa? → A: Đồng ý (Recommended)
- Q: Bộ 32 mockup đã xóa nhãn M là thiết kế đã duyệt, kèm các điều chỉnh trên? → A: Đúng, đã duyệt (Recommended)

## User Scenarios & Testing

Người dùng thao tác các màn `/meals`, `/meals/recipes/[id]`, `/meals/suggest`, `/meals/health` như hiện tại, trên giao diện mới.

- Thư viện: đầu trang, 5 lối tắt, tìm kiếm và lọc thẻ, danh sách, Xem thêm, rỗng, không có kết quả.
- Chi tiết: quay lại, menu Sửa/Sao chép/Xóa của người tạo, nút Sao chép công thức cho người khác, khối calo mở/đóng, nguyên liệu và gia vị, các bước đánh số, link nguồn.
- Biểu mẫu Công thức: Lấy từ link (lỗi, trùng, hết lượt) và Nhập tay (tóm tắt lỗi, calo từng dòng, thẻ); xác nhận ghi đè và rời biểu mẫu. Cách làm vẫn là ô nhiều dòng.
- Gợi ý món: biểu mẫu, đang hỏi, AI tắt, hết lượt, không có kết quả, lỗi; ba hành động trên thẻ là liên kết chữ.
- Hồ sơ sức khỏe: thẻ tóm tắt, hai chế độ, xem trước, tóm tắt lỗi, hồ sơ trống, xác nhận xóa.

## Requirements

- **FR-001**: Chỉ đổi giao diện: giữ nguyên hành vi, dữ liệu, truy vấn, Server Action, quyền theo người tạo và theo Phòng (AD-1). Không migration.
- **FR-002**: Vùng nội dung theo mockup trong `design/`; giữ `AppShell` (thanh bên, thanh trên, tab điện thoại) hiện có. Chỗ mockup thiếu dựng theo `docs/dac-ta-ui-thuc-don.md` cùng phong cách.
- **FR-003**: Mỗi màn có khung xương khi tải; nút gửi bị khóa kèm chỉ báo khi đang xử lý; có trạng thái rỗng và lỗi theo đặc tả; mất mạng dùng dải báo chung và chặn ghi; Hoàn tác như hiện tại.
- **FR-004**: Chỉ dùng token màu dự án, sáng và tối đạt tương phản 4,5:1; vùng chạm ≥ 44px; dùng được bằng bàn phím; nút chỉ có icon có nhãn; tôn trọng giảm chuyển động.
- **FR-005**: Một nút chính mỗi màn; hành động trong thẻ là liên kết chữ gọn.
- **FR-006**: Chuỗi giao diện ở `src/lib/i18n/vi.ts`, giữ chuỗi hiện có; không đưa dữ liệu mẫu, nhãn M1/M2 hay chú thích dành cho người xem mockup vào app.
- **FR-007**: Không tải ảnh, font, CSS từ nguồn ngoài của mockup; không thêm banner hay ảnh minh họa; không chép mã mockup (CDN Tailwind, script nội tuyến).
- **FR-008**: Hành vi có trong đặc tả mà app chưa có: không làm ở task này, liệt kê trong report để lập task riêng.
- **FR-009**: Thư viện: đầu trang, 5 lối tắt, tìm kiếm và lọc thẻ, danh sách, Xem thêm, rỗng, không có kết quả.
- **FR-010**: Chi tiết: quay lại, menu Sửa/Sao chép/Xóa của người tạo, nút Sao chép công thức cho người khác, khối calo mở/đóng, nguyên liệu và gia vị, các bước đánh số, link nguồn.
- **FR-011**: Biểu mẫu Công thức: Lấy từ link (lỗi, trùng, hết lượt) và Nhập tay (tóm tắt lỗi, calo từng dòng, thẻ); xác nhận ghi đè và rời biểu mẫu. Cách làm vẫn là ô nhiều dòng.
- **FR-012**: Gợi ý món: biểu mẫu, đang hỏi, AI tắt, hết lượt, không có kết quả, lỗi; ba hành động trên thẻ là liên kết chữ.
- **FR-013**: Hồ sơ sức khỏe: thẻ tóm tắt, hai chế độ, xem trước, tóm tắt lỗi, hồ sơ trống, xác nhận xóa.

## Mockup còn thiếu, dựng theo đặc tả

- Góc nhìn không phải người tạo ở trang chi tiết trên điện thoại.
- Thư viện rỗng; đang tải và đang xử lý.
- Gợi ý món: đang hỏi, AI tắt, hết lượt, không có kết quả, lỗi.
- Hồ sơ trống, tóm tắt lỗi, xác nhận xóa hồ sơ; tóm tắt lỗi biểu mẫu Công thức.

## Lệch so với mockup

- Không có nút Thêm ảnh, ảnh bước, ảnh đại diện hay đổi thứ tự bước (thuộc hồ sơ 071, làm sau cả 3 task).
- Giữ loại món và mục tiêu AI của app; bỏ chữ "video"; số lượt lấy theo dữ liệu thật.

## Success Criteria

- **SC-001**: Các màn `/meals`, `/meals/recipes/[id]`, `/meals/suggest`, `/meals/health` và hộp thoại của chúng đúng bố cục mockup ở 390, 768, 1280, sáng và tối; không cuộn ngang.
- **SC-002**: Mọi luồng trong đặc tả mà app đang có vẫn chạy đúng như trước.
- **SC-003**: Đủ trạng thái tải, đang xử lý, rỗng, lỗi, mất mạng.
- **SC-004**: tsc, eslint, Vitest, test:db, build và e2e liên quan đều xanh; không bỏ ca kiểm thử.
- **SC-005**: Loại trừ: đổi nghiệp vụ, dữ liệu, ảnh công thức, khung app, thẻ Bữa tối ở trang chủ.
