# Feature Specification: Dashboard (trang chủ)

**Feature Branch**: `056-dashboard-home`

**Created**: 2026-12-02

**Status**: Draft

**Input**: Epic 6 — Story 6.1–6.4 (FR-4–7): "làm epic trang chủ trước"

## Clarifications

### Session 2026-12-02

- Q: Phạm vi vì Ghi chú chưa làm? → A: Chỉ hiện thông tin đã có; tính năng chưa có thì chưa hiển thị; về sau mỗi tính năng bổ sung task phụ cập nhật Dashboard
- Q: Một hay nhiều task? → A: Một task 6.1–6.4; chưa có thẻ Ghi chú, chưa làm 6.5+
- Q: Thẻ Thực đơn? → A: Theo chế độ đang dùng: ưu tiên Phòng nếu có, không thì Riêng tư
- Q: Lời chào? → A: "Chào buổi sáng, <tên>" theo múi giờ người dùng
- Q: Cách lấy số liệu? → A: Mỗi feature xuất getSummary(userId); Dashboard gọi song song
- Q: To-do? → A: Tối đa 8 Việc, còn lại "Xem tất cả" sang /todo
- Q: Lịch tháng? → A: Lưới 42 ô thu gọn, chấm màu theo loại Mục lịch; chạm ngày mở /calendar ở ngày đó
- Q: Thẻ nào? → A: Thu chi, Thói quen (chỉ Học tập), Thực đơn
- Q: Bố cục? → A: Điện thoại xếp dọc; tablet thẻ rồi hai cột; desktop thẻ rồi Lịch trái + To-do phải
- Q: Tải và lỗi? → A: Mỗi khối có skeleton riêng và khung lỗi riêng có "Thử lại"
- Q: Kiểm thử? → A: Vitest lời chào, test:db getSummary, trình duyệt

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lời chào và ngày (Priority: P1)
1. **Given** 8:30 sáng giờ người dùng, **When** mở trang chủ, **Then** thấy "Chào buổi sáng, <tên>" và "Chủ nhật, 22 tháng 11, 2026".
2. **Given** múi giờ khác Asia/Ho_Chi_Minh, **Then** lời chào và ngày theo múi giờ của người dùng.

### User Story 2 - Thẻ tổng quan (Priority: P1)
1. **Given** có Ngân sách tháng, **Then** thẻ Thu chi hiện chi/ngân sách, thanh tiến độ và thu nhập tháng; chạm mở /finance.
2. **Given** có Thói quen Học tập, **Then** thẻ Thói quen hiện giờ học tuần này/mục tiêu; chạm mở /habits.
3. **Given** có thực đơn bữa tối hôm nay và danh sách đi chợ, **Then** thẻ Thực đơn hiện món bữa tối và số mục đã mua/tổng; chạm mở /meals/plan.
4. **Given** khu vực chưa có dữ liệu, **Then** thẻ hiện "Chưa có dữ liệu" kèm nút mở khu vực, không hiện "0".

### User Story 3 - To-do hôm nay (Priority: P1)
1. **Given** hôm nay có Việc (kể cả Việc gộp), **Then** hiện tối đa 8 Việc, "x/y việc đã xong" và thanh tiến độ; còn nhiều hơn 8 thì có "Xem tất cả".
2. **When** tick một Việc ngay tại Dashboard, **Then** tiến độ đổi ngay (phản hồi ≤ 100ms) và lưu.

### User Story 4 - Lịch tháng (Priority: P2)
1. **Then** thấy lưới tháng hiện tại 42 ô thu gọn, chấm màu theo loại Mục lịch (Sự kiện, Hóa đơn); ô hôm nay được nhấn.
2. **When** chạm một ngày, **Then** mở /calendar ở ngày đó.

### Edge Cases
- Một khối lỗi hoặc chậm: các khối khác vẫn hiện; khối lỗi có "Thử lại".
- Người dùng mới chưa có gì: mọi thẻ rỗng có nút mở khu vực; To-do rỗng mời thêm Việc.
- Người dùng có Phòng: thẻ Thực đơn lấy dữ liệu Phòng và ghi tên Phòng; không có Phòng thì riêng tư.
- Đêm khuya (22–5h): "Chào buổi khuya"; ngày đổi theo múi giờ.
- Chưa đăng nhập: đưa về đăng nhập (proxy/AppShell sẵn có).

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Trang `/` hiện lời chào theo giờ (5–11h sáng, 11–14h trưa, 14–18h chiều, 18–22h tối, 22–5h khuya) với tên hiển thị và ngày đầy đủ tiếng Việt theo múi giờ người dùng; hàm thuần có Vitest.
- **FR-002**: Điện thoại xếp dọc: lời chào → To-do → Thẻ → Lịch; tablet: Thẻ rồi hai cột Lịch/To-do; desktop: Thẻ rồi Lịch (trái, rộng) và To-do (phải).
- **FR-003**: Thẻ tổng quan chỉ cho khu vực đã có: Thu chi, Thói quen (Học tập), Thực đơn; lưới 2/3/5 cột và với ít thẻ thì tự co đều; cả thẻ là liên kết tới khu vực.
- **FR-004**: Mỗi feature xuất `getSummary(userId)`; Dashboard gọi song song; thẻ chưa có dữ liệu hiện "Chưa có dữ liệu" kèm nút mở khu vực, không hiện "0".
- **FR-005**: Thẻ Thu chi: chi tháng/Ngân sách tháng kèm thanh tiến độ, thu nhập tháng; thẻ Thói quen: giờ Học tập tuần này/mục tiêu; thẻ Thực đơn: món bữa tối hôm nay và số mục đi chợ đã mua/tổng, ưu tiên Phòng nếu có.
- **FR-006**: Khối To-do hôm nay hiện tối đa 8 Việc (kể cả Việc gộp), "x/y việc đã xong" và thanh tiến độ `role="progressbar"`; tick tại chỗ cập nhật lạc quan (≤ 100ms); "Xem tất cả" sang /todo.
- **FR-007**: Khối Lịch tháng hiện tháng hiện tại 42 ô, chấm màu theo loại Mục lịch, ô hôm nay nhấn; chạm ngày mở /calendar ở ngày đó; không chuyển tháng tại đây.
- **FR-008**: Mỗi khối có skeleton riêng (Suspense) và khung lỗi riêng có "Thử lại"; lời chào hiện ngay.
- **FR-009**: Mọi `getSummary` và truy vấn lọc theo `user_id`; thực đơn Phòng chỉ cho thành viên hiện tại.
- **FR-010**: Giao diện khớp mockup ở 390/768/1280 sáng tối, chữ 200% không cuộn ngang, bàn phím đủ, mục tiêu 44px, chuỗi ở `vi.ts`.

### Key Entities
- Không bảng mới. Dùng dữ liệu của Thu chi, Thói quen, Thực đơn, To-do, Lịch.

## Success Criteria
- **SC-001**: Dashboard hiện nội dung có nghĩa (lời chào và khối đầu tiên) trong 2,5 giây trên 4G giả lập (đo sơ bộ; kiểm chứng chính thức ở Story 6.8).
- **SC-002**: Tick Việc phản hồi thấy được ≤ 100ms.
- **SC-003**: Người dùng A không thấy số liệu của B ở bất kỳ thẻ nào.

## Assumptions
- Ghi chú (5.4–5.6) và Sách (4.6) chưa có nên chưa có thẻ; về sau thêm bằng task phụ.
- Ngoài phạm vi: Thêm nhanh (6.5), Tìm kiếm chung (6.6), Xuất dữ liệu (6.7), kiểm chứng hiệu năng/trợ năng/e2e/triển khai (6.8–6.11).
