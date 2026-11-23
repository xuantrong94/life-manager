# Đặc tả: Refactor giao diện đăng nhập / đăng ký (Story 1.3, sau feat-0010)

**Thư mục spec**: `specs/009-redesign-auth-forms`
**Tạo ngày**: 2026-11-23
**Trạng thái**: Nháp, chờ người dùng gõ `duyệt <mã>`
**Đầu vào**: "tôi đã cung cấp mockup và banner, tạo task refactor" — thiết kế lại form đăng ký/đăng nhập bằng skill ui-ux-pro-max (Story 1.3, FR-1; UX-DR14). Task `ui: yes`.

## Clarifications
Phỏng vấn 4 vòng (xem bảng trong `qa.md`); mockup tham chiếu: Stitch (`design/stitch/`) và mockup bổ sung `design/mockup.html` (login, tối, tablet/desktop, trạng thái đang gửi/lỗi mạng) dùng banner người dùng gửi (`design/assets/banner-wide.webp`).

## Câu chuyện
Là người dùng, tôi thấy màn đăng ký/đăng nhập chuyên nghiệp, nhẹ nhàng, dễ dùng trên điện thoại, có banner thương hiệu và báo lỗi rõ ràng.

## Yêu cầu chức năng
- **FR-001**: AuthShell: mobile banner tràn viền 180px bo góc dưới 24px; từ 768px chia đôi (banner nửa trái cắt `object-cover`); khi chưa có/lỗi ảnh vẫn dùng được, không dịch bố cục.
- **FR-002**: Ô nhập nền đặc + viền 3:1 (token `border-field`), cao 48px; nút chính pill 48px ngay dưới ô cuối (không sticky); không bóng, không gradient.
- **FR-003**: PasswordField: nút hiện/ẩn (Lucide, aria-label, aria-pressed, vùng chạm 48px); đăng ký có gợi ý độ dài và ô "Nhập lại mật khẩu" kiểm khớp ở server.
- **FR-004**: Lỗi: từng ô khi rời ô + FormErrorSummary (role=alert, focus, link tới ô); đăng nhập sai chỉ một lỗi chung; lỗi mạng có nút thử lại; nút khi gửi vô hiệu + spinner.
- **FR-005**: Sáng/tối theo cài đặt hệ thống; chữ qua `vi.ts`; `/login` giữ "Chào bạn quay lại", `/register` theo chữ của Stitch.
- **FR-006**: Token mới `border-field` thêm vào DESIGN.md, MASTER.md, globals.css (AD-7).

## Giả định
- Không đổi DB, migration, cookie, proxy; không thêm quên mật khẩu, ghi nhớ tôi, đăng nhập mạng xã hội.
- Chỉ có một banner ngang sáng; banner dọc/tối thay file sau không cần đổi mã.
