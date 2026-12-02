# Feature Specification: AI lập bản nháp Thực đơn tuần

**Feature Branch**: `053-meal-ai-draft-plan`

**Created**: 2026-12-02

**Status**: Draft

**Input**: Story 5.11 (FR-47): "5.11 AI lập nháp thực đơn"

## Clarifications

### Session 2026-12-02

- Q: Nút đặt ở đâu, AI thấy Công thức nào? → A: Trong /meals/plan; người dùng tick Công thức (mặc định tick hết, tối đa 60 gửi đi)
- Q: Vai trò AI? → A: AI xếp món theo bữa; code giữ khung bữa, khuôn, Bận/Rảnh, chia sẻ, số suất và kiểm luật
- Q: Tuần đã có món? → A: Hỏi rồi thay hết, có Hoàn tác; tuần đã duyệt cũng lập lại được, sau đó về bản nháp
- Q: Trường gửi cho AI? → A: id, tên, thẻ, khuôn (loại món), mức công sức, bảo quản, thời gian nấu; không gửi tên, email, hồ sơ sức khỏe, nguyên liệu, cách làm
- Q: Lượt gọi? → A: Chung bộ đếm 10 lượt mỗi 24 giờ với 5.10
- Q: Kết quả sai một phần? → A: Bỏ bữa sai, giữ phần đúng, báo rõ; hợp lệ dưới 50% thì báo lỗi, không lưu
- Q: Bố cục, tải, lỗi, nhãn, banner? → A: Sheet hai bước, skeleton, giữ lựa chọn và Thử lại, badge "AI đề xuất", khung ghi chú ở bước chọn món
- Q: Tái sử dụng? → A: Dùng lại hết, chỉ thêm bộ xếp theo AI
- Q: Ca biên khi Áp dụng? → A: Server kiểm lại, bỏ món đã xóa, báo
- Q: Kiểm thử, truy cập? → A: Vitest, test:db, 10 mẫu thật; theo quy ước có sẵn, không thêm ảnh

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Nhờ AI lập nháp (Priority: P1)
1. **Given** tuần có thể sửa và thư viện có ít nhất 3 Công thức được tick, **When** bấm "Nhờ AI lập nháp" rồi "Gửi AI", **Then** thấy bản xem trước Trưa và Tối 7 ngày, mỗi món có nhãn "AI đề xuất", chưa lưu gì.
2. **Given** bản xem trước, **When** bấm "Áp dụng", **Then** nháp được ghi vào tuần (trạng thái Bản nháp) và người dùng chỉnh tiếp như Story 5.2.
3. **Given** bản xem trước, **When** bấm "Hủy" hoặc đóng, **Then** không lưu gì.

### User Story 2 - Tuần đã có món (Priority: P1)
1. **Given** tuần đã có món, **When** bấm Áp dụng, **Then** hỏi "Thay N món hiện có?"; đồng ý thì thay hết và có toast Hoàn tác 6 giây khôi phục bản cũ.
2. **Given** tuần đã duyệt, **When** áp dụng, **Then** tuần về Bản nháp.

### User Story 3 - AI lỗi hoặc trả sai (Priority: P1)
1. **Given** AI lỗi, quá 30 giây, bị chặn, bị cắt hoặc sai định dạng, **Then** giữ các Công thức đã tick, báo lý do, có "Thử lại" và "Xếp tay" (luật Story 5.2).
2. **Given** hết 10 lượt, **Then** báo hết lượt và còn "Xếp tay".
3. **Given** AI trả món ngoài danh sách, trùng vai trò sai khuôn, hoặc món công sức cao ở ngày Bận, **Then** bữa đó bị bỏ, hiện ô trống kèm lý do; hợp lệ dưới 50% thì báo lỗi, không cho Áp dụng.

### Edge Cases
- Thư viện dưới 3 Công thức được tick: không cho gửi, mời tạo thêm.
- Thiếu khóa Gemini: nút báo chưa bật, không trừ lượt.
- Công thức bị xóa giữa lúc xem trước và Áp dụng: bỏ món đó, báo số bữa thiếu.
- Hai thiết bị cùng sửa tuần: khóa theo tuần như Story 5.2; Áp dụng ghi đè trong transaction.
- Tuần quá khứ hoặc xa quá 8 tuần: không có nút.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Nút "Nhờ AI lập nháp" trong `/meals/plan` cho tuần sửa được; thiếu khóa thì báo chưa bật, không trừ lượt.
- **FR-002**: Bước 1 (Sheet): tick Công thức (mặc định tất cả, tối đa 60 gửi, tối thiểu 3), tùy chọn phương án, số người, cuối tuần, Bận/Rảnh như Story 5.2, hiển thị số lượt còn lại.
- **FR-003**: Khung ghi chú ở bước 1 liệt kê trường gửi, nói rõ không gửi tên, email, hồ sơ sức khỏe, nguyên liệu, cách làm; nhắc app không lọc dị ứng và kiêng.
- **FR-004**: Gửi giữ một lượt trong bộ đếm chung 10 lượt mỗi 24 giờ (khóa advisory theo người dùng), trừ trước khi gọi; thiếu khóa không trừ.
- **FR-005**: AI nhận khung bữa do code dựng (ngày, bữa nấu, khuôn, vai trò, Bận/Rảnh) và chỉ được trả `recipe_id` trong danh sách đã gửi.
- **FR-006**: Code kiểm từng bữa: id nằm trong danh sách, đúng vai trò khuôn, ngày Bận chỉ món Nhanh, không trùng món trong một bữa; bữa sai bị bỏ kèm lý do. Hợp lệ dưới 50% thì báo lỗi, không lưu. Code tự mở rộng bữa dùng chung, số suất theo luật Story 5.2.
- **FR-007**: Bước 2: xem trước theo ngày, nhãn "AI đề xuất" bằng chữ, bữa bị bỏ hiện ô trống và lý do; chưa lưu cho đến "Áp dụng".
- **FR-008**: Áp dụng ghi nháp trong transaction có khóa theo tuần, kiểm lại Công thức chưa xóa, bỏ món đã xóa và báo; tuần có món thì xác nhận; tuần về Bản nháp; toast Hoàn tác 6 giây khôi phục món cũ.
- **FR-009**: Lỗi, quá hạn 30 giây, bị chặn, bị cắt, sai định dạng, hết lượt: giữ lựa chọn, báo lý do, có Thử lại (nếu còn lượt) và Xếp tay.
- **FR-010**: Không lưu nội dung AI trả về hay prompt; chỉ lưu id món đã áp dụng và lượt gọi (người dùng, thời điểm, loại lượt). Mọi truy vấn theo `user_id`.
- **FR-011**: Giao diện khớp mockup ở 390/768/1280 sáng tối, chữ 200% không cuộn ngang, dùng được bằng bàn phím, mục tiêu 44px, chuỗi ở `vi.ts`.
- **FR-012**: Bộ 10 mẫu thật chạy bằng script do người dùng chạy và chấm; đạt khi ít nhất 8/10 mẫu cho bản nháp hợp lệ từ 50% trở lên.

### Key Entities
- **Lượt gọi AI** (`meal_ai_attempts`, thêm cột loại lượt: gợi ý món hoặc lập nháp).
- **Thực đơn tuần** và **Món trong thực đơn** (đã có từ Story 5.2).

## Success Criteria
- **SC-001**: Từ bấm Gửi đến xem trước dưới 30 giây ở 95% lượt thành công.
- **SC-002**: 0 bản ghi món ngoài danh sách đã chọn hay Công thức đã xóa được lưu.
- **SC-003**: Người dùng A không đọc, ghi được thực đơn hay lượt của B.
- **SC-004**: Tổng lượt 5.10 + 5.11 không vượt 10 trong 24 giờ, kể cả gọi đồng thời.

## Assumptions
- Mặc định Gemini `gemini-3.5-flash-lite` như Story 5.10; bản `gemini-3.8-flash` là phương án dự phòng.
- Không tính dị ứng, kiêng (đã bỏ ngày 2026-12-01); không dùng mục tiêu calo để ép luật, chỉ hiện calo ngày như Story 5.2.
- Ngoài phạm vi: nối Chủ nhật sang Thứ Hai, chia sẻ Phòng (5.12), đi chợ (5.3).
