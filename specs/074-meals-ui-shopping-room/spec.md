# Feature Specification: Thực đơn: Đi chợ và Phòng nấu chung theo kiểu mới (Story 7.14)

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

Người dùng thao tác các màn `/meals/shopping`, `/meals/shopping/[id]`, `/meals/room` như hiện tại, trên giao diện mới.

- Danh sách đi chợ: phạm vi, thẻ có tiến độ và menu, nút tạo bị khóa kèm lý do, hai trạng thái rỗng, Hoàn tác xóa.
- Chi tiết đi chợ: tiến độ, cảnh báo đồng bộ, cập nhật và sao chép, Cần mua theo nhóm, Đã mua, nhận mua/hủy nhận, Còn thiếu X, menu dòng.
- Phòng: chưa có phòng (tạo, nhập mã), đã có phòng, mã mời, thành viên, rời hoặc xóa.
- Hộp thoại: tạo, đổi tên danh sách, thêm/sửa món, xác nhận món thừa, tham gia phòng, đổi mã, xóa thành viên, chuyển chủ, rời, xóa phòng (nhập lại tên).

## Requirements

- **FR-001**: Chỉ đổi giao diện: giữ nguyên hành vi, dữ liệu, truy vấn, Server Action, quyền theo người tạo và theo Phòng (AD-1). Không migration.
- **FR-002**: Vùng nội dung theo mockup trong `design/`; giữ `AppShell` (thanh bên, thanh trên, tab điện thoại) hiện có. Chỗ mockup thiếu dựng theo `docs/dac-ta-ui-thuc-don.md` cùng phong cách.
- **FR-003**: Mỗi màn có khung xương khi tải; nút gửi bị khóa kèm chỉ báo khi đang xử lý; có trạng thái rỗng và lỗi theo đặc tả; mất mạng dùng dải báo chung và chặn ghi; Hoàn tác như hiện tại.
- **FR-004**: Chỉ dùng token màu dự án, sáng và tối đạt tương phản 4,5:1; vùng chạm ≥ 44px; dùng được bằng bàn phím; nút chỉ có icon có nhãn; tôn trọng giảm chuyển động.
- **FR-005**: Một nút chính mỗi màn; hành động trong thẻ là liên kết chữ gọn.
- **FR-006**: Chuỗi giao diện ở `src/lib/i18n/vi.ts`, giữ chuỗi hiện có; không đưa dữ liệu mẫu, nhãn M1/M2 hay chú thích dành cho người xem mockup vào app.
- **FR-007**: Không tải ảnh, font, CSS từ nguồn ngoài của mockup; không thêm banner hay ảnh minh họa; không chép mã mockup (CDN Tailwind, script nội tuyến).
- **FR-008**: Hành vi có trong đặc tả mà app chưa có: không làm ở task này, liệt kê trong report để lập task riêng.
- **FR-009**: Danh sách đi chợ: phạm vi, thẻ có tiến độ và menu, nút tạo bị khóa kèm lý do, hai trạng thái rỗng, Hoàn tác xóa.
- **FR-010**: Chi tiết đi chợ: tiến độ, cảnh báo đồng bộ, cập nhật và sao chép, Cần mua theo nhóm, Đã mua, nhận mua/hủy nhận, Còn thiếu X, menu dòng.
- **FR-011**: Phòng: chưa có phòng (tạo, nhập mã), đã có phòng, mã mời, thành viên, rời hoặc xóa.
- **FR-012**: Hộp thoại: tạo, đổi tên danh sách, thêm/sửa món, xác nhận món thừa, tham gia phòng, đổi mã, xóa thành viên, chuyển chủ, rời, xóa phòng (nhập lại tên).

## Mockup còn thiếu, dựng theo đặc tả

- Phòng: chưa có phòng; góc nhìn thành viên với Rời phòng.
- Menu Đổi tên/Xóa, rỗng, ghi chú nút tạo bị khóa, Hoàn tác.
- Menu Sửa/Xóa dòng, Hủy nhận, dải cảnh báo, Còn thiếu X.
- Xác nhận đổi mã, xóa thành viên, chuyển chủ, rời phòng; lỗi khi nhập mã.

## Lệch so với mockup

- Tên người, số lượng trong mockup là dữ liệu mẫu.

## Success Criteria

- **SC-001**: Các màn `/meals/shopping`, `/meals/shopping/[id]`, `/meals/room` và hộp thoại của chúng đúng bố cục mockup ở 390, 768, 1280, sáng và tối; không cuộn ngang.
- **SC-002**: Mọi luồng trong đặc tả mà app đang có vẫn chạy đúng như trước.
- **SC-003**: Đủ trạng thái tải, đang xử lý, rỗng, lỗi, mất mạng.
- **SC-004**: tsc, eslint, Vitest, test:db, build và e2e liên quan đều xanh; không bỏ ca kiểm thử.
- **SC-005**: Loại trừ: đổi nghiệp vụ, dữ liệu, ảnh công thức, khung app, thẻ Bữa tối ở trang chủ.
