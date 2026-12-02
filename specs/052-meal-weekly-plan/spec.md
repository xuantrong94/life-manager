# Feature Specification: Thực đơn tuần

**Feature Branch**: `052-meal-weekly-plan`

**Created**: 2026-12-02

**Status**: Draft

**Input**: Story 5.2 (FR-35): "Vòng 3 ngay" (sau "Cả hai: bug trước, rồi 5.2")

## Clarifications

### Session 2026-12-02

- Q: Phạm vi hai phương án? → A: Làm đủ cả hai (Đơn giản nấu tối hoặc nấu sáng, và Phức tạp)
- Q: Ai xếp món vào bản nháp? → A: App tự đề xuất bằng luật (không AI), người dùng chỉnh
- Q: Thực đơn thuộc về ai? → A: Riêng từng người; chia sẻ qua Phòng để Story 5.12
- Q: Xem thực đơn hôm nay ở đâu? → A: Trang Thực đơn tuần có tab Hôm nay và Cả tuần; chưa có thẻ trên Dashboard
- Q: Khuôn bữa? → A: Chọn một trong hai khuôn mỗi bữa: Mâm cơm hoặc Một món
- Q: Ngày bận, rảnh? → A: Mỗi ngày đánh dấu Bận hoặc Rảnh
- Q: Không đủ công thức để tránh trùng? → A: Vẫn xếp, đánh dấu chỗ lặp và mời thêm công thức
- Q: Số người, số suất? → A: Một số người cho cả tuần, số suất mỗi lần nấu chỉnh được
- Q: Bố cục điện thoại? → A: Dải 7 ngày và danh sách bữa của ngày chọn
- Q: Trạng thái trống, tải, lỗi? → A: Trống có nút Lập tuần mới; chưa có công thức thì mời tạo
- Q: Duyệt và tab Hôm nay? → A: Nút Duyệt thực đơn, Hôm nay chỉ xem bữa của hôm nay
- Q: Truy cập, sáng tối, hình ảnh? → A: Theo quy ước sẵn có, không thêm ảnh
- Q: Tái sử dụng? → A: Dùng lại toàn bộ thành phần sẵn có, chỉ tạo logic xếp món mới
- Q: Bữa phụ và trưa Thứ Hai? → A: Bữa phụ chỉ xếp tay; trưa Thứ Hai tự nấu, không nối với tuần trước
- Q: Kiểm thử? → A: Vitest cho logic thuần, test:db, trình duyệt
- Q: Công thức bị xóa sau khi đã xếp, nhãn? → A: Giữ chỗ, ghi "Công thức đã xóa"; nhãn Bận/Rảnh, Lặp món

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lập tuần mới (Priority: P1)
1. **Given** tuần chưa có thực đơn và thư viện có công thức, **When** bấm "Lập tuần mới", chọn phương án, số người, ngày Bận/Rảnh rồi xác nhận, **Then** thấy bản nháp đủ bữa Trưa và Tối của 7 ngày, mỗi bữa một khuôn, không có bữa sáng.
2. **Given** phương án Đơn giản nấu tối, **Then** tối ngày D và trưa ngày D+1 dùng chung món (nấu một lần); món "Nên ăn ngay" chỉ ở bữa tối; trưa chỉ có món "Để dành được".
3. **Given** phương án Đơn giản nấu sáng, **Then** trưa và tối cùng ngày dùng chung món.
4. **Given** cuối tuần, **Then** mặc định xếp như Phức tạp (có công tắc đổi).

### User Story 2 - Chỉnh bản nháp (Priority: P1)
1. **When** đổi, thêm, bỏ món trong một bữa, **Then** bữa cập nhật ngay; bỏ món có toast Hoàn tác.
2. **When** đổi số suất của một món, **Then** số suất lưu lại (1–100).
3. **When** kéo món sang bữa khác (máy tính) hoặc dùng "Chuyển sang…" (mọi thiết bị), **Then** món chuyển; món dùng chung chỉ đổi theo cặp.
4. **Then** thấy nhãn "Lặp món" ở bữa phải lặp; calo ước tính của ngày nếu có hồ sơ sức khỏe.

### User Story 3 - Duyệt và xem (Priority: P1)
1. **When** bấm "Duyệt thực đơn", **Then** tuần chuyển sang "Đã duyệt"; sửa tiếp thì về "Bản nháp".
2. **Given** tab Hôm nay, **Then** chỉ thấy bữa Trưa, Tối, Phụ của hôm nay, mở được công thức.

### Edge Cases
- Thư viện chưa có công thức: mời tạo, không lập. Thiếu loại món cho khuôn (ví dụ không có canh): bữa vẫn xếp phần có, thiếu thì để trống kèm nhắc.
- Công thức bị xóa sau khi xếp: giữ chỗ, ghi "Công thức đã xóa", có nút Thay món.
- Tuần đã có thực đơn mà bấm Lập lại: hỏi trước khi ghi đè. Một người chỉ có một thực đơn mỗi tuần.
- Hai thiết bị cùng sửa; mất mạng khi ghi (chặn như app); múi giờ đổi ngày (hôm nay theo múi giờ người dùng).
- Tuần quá khứ xem được, không lập mới; tuần tương lai tối đa 8 tuần tới.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Trang `/meals/plan` (nút "Thực đơn tuần" ở trang Thực đơn) theo mockup, bộ chuyển ‹ Hôm nay › theo tuần (Thứ Hai–Chủ nhật), tab Hôm nay / Cả tuần theo URL.
- **FR-002**: Lập tuần mới gồm: phương án (Đơn giản nấu tối, Đơn giản nấu sáng, Phức tạp), số người (1–20), cuối tuần như Phức tạp (bật mặc định), mỗi ngày Bận hoặc Rảnh (mặc định Thứ Hai–Sáu Bận, Thứ Bảy–Chủ nhật Rảnh).
- **FR-003**: Mỗi tuần có ba bữa Trưa, Tối, Phụ; không có bữa sáng. App chỉ tự đề xuất Trưa và Tối; Phụ chỉ xếp tay.
- **FR-004**: Khuôn bữa: Mâm cơm (một món tinh bột + một món mặn + một canh hoặc rau) hoặc Một món (một món "Một tô"); mặc định Mâm cơm, đổi từng bữa. Bữa nhiều công thức, không có văn bản tự do.
- **FR-005**: Đề xuất theo luật, không AI: ngày Bận chỉ món Nhanh, ngày Rảnh được món Vừa và Cầu kỳ; tránh trùng món trong tuần (món tinh bột lặp được; cặp bữa dùng chung không tính trùng); không đủ món thì vẫn xếp, bữa lặp có nhãn "Lặp món" và nút mời thêm công thức. Cùng đầu vào cho cùng kết quả; "Lập lại" cho cách xếp khác.
- **FR-006**: Đơn giản nấu tối: tối D và trưa D+1 chung món, nấu một lần. Nấu sáng: trưa và tối cùng ngày chung món. Ngày cuối tuần như Phức tạp khi công tắc bật. Trưa Thứ Hai không nối với Chủ nhật tuần trước. Món "Nên ăn ngay" chỉ ở bữa ăn ngay sau khi nấu; bữa ăn sau chỉ có món "Để dành được"; hiện gợi ý rau để dành cho hộp trưa.
- **FR-007**: Số suất mỗi món mặc định bằng số người (Đơn giản: số người × số bữa dùng chung); chỉnh được 1–100.
- **FR-008**: Thực đơn có trạng thái Bản nháp và Đã duyệt; mọi sửa sau khi duyệt đưa về Bản nháp. Một người một thực đơn mỗi tuần; Lập lại hoặc xóa tuần phải xác nhận.
- **FR-009**: Món dùng chung chỉ đổi, bỏ theo cặp bữa và không kéo thả; món riêng đổi, thêm, bỏ (toast Hoàn tác 6 giây), kéo sang bữa khác (máy tính, @dnd-kit) hoặc dùng "Chuyển sang…" bằng nút và bàn phím (mọi thiết bị).
- **FR-010**: Calo ước tính của ngày (Trưa + Tối, mỗi người) theo FR-44; so với 80% mức khuyến nghị nếu có hồ sơ sức khỏe, nếu thiếu dữ liệu thì ghi "Chưa đủ dữ liệu". Nhãn chỉ để tham khảo.
- **FR-011**: Công thức bị xóa sau khi xếp: giữ chỗ, ghi "Công thức đã xóa", có nút Thay món.
- **FR-012**: Chỉ chủ sở hữu xem, sửa thực đơn của mình; máy chủ kiểm công thức thuộc thư viện chưa xóa khi thêm. Mọi ghi chặn khi mất mạng.
- **FR-013**: Các trạng thái theo mockup (trống, chưa có công thức, đang lập, thiếu món, đã duyệt, lỗi tải, khung chờ); chuỗi ở `vi.ts`; điện thoại là dải 7 ngày + danh sách bữa, máy tính 7 cột; chip và nút ≥ 44px, `aria-pressed`, 375px chữ 200% không cuộn ngang, sáng và tối bằng token; không thêm ảnh hay banner.

## Success Criteria *(mandatory)*
- **SC-001**: Mọi đầu vào mẫu của bảng ca xếp món cho ra bản nháp đúng luật (chung món, Nên ăn ngay, Bận/Rảnh, lặp món).
- **SC-002**: Người dùng lập được tuần từ thư viện đủ công thức trong dưới 1 phút và đổi một món trong 2 thao tác.
- **SC-003**: Không người dùng nào xem hay sửa thực đơn của người khác.
- **SC-004**: Mỗi người tối đa một thực đơn mỗi tuần, kể cả khi lập đồng thời.

## Assumptions
- Ngoài phạm vi: AI lập nháp (5.11), danh sách đi chợ (5.3), Phòng và chia sẻ (5.12), thẻ trên Dashboard, nối Chủ nhật sang Thứ Hai tuần sau, ảnh món, dị ứng và kiêng ăn.
- Công thức lấy từ thư viện dùng chung; loại món, công sức, bảo quản của công thức dùng như đã khai ở Story 5.1.
- Bữa phụ chỉ xếp tay và nhận mọi công thức trong thư viện.
