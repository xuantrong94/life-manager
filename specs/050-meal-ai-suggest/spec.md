# Feature Specification: Thực đơn — AI gợi ý tên món

**Feature Branch**: `050-meal-ai-suggest`

**Created**: 2026-12-01

**Status**: Draft

**Input**: Story 5.10 (FR-46): "đã xong feat-0048, bắt đầu task tiếp thoe"; sau đó "bỏ qua tính năng dị ứng này, làm tiếp tính năng khác"

## Clarifications

### Session 2026-12-01

- Q: Task nào, có API key không? → A: 5.10, người dùng tự thêm key
- Q: Nhà cung cấp AI? → A: Đổi sang key Gemini, gói trả phí (thay cho Claude của Anthropic)
- Q: Dị ứng, kiêng ăn? → A: Bỏ cả hai (thay cho lựa chọn lưu dị ứng trước đó); không có bộ lọc dị ứng
- Q: Gửi thêm dữ liệu hồ sơ sức khỏe? → A: Không
- Q: Giới hạn? → A: 10 lượt mỗi 24 giờ; trừ khi đã gửi tới AI
- Q: Đặt ở đâu? → A: Trang riêng
- Q: Kết quả? → A: Tối đa 6 món, giữ lần cuối trong phiên, không lưu DB
- Q: Hành động trên mỗi món? → A: Thư viện, Google, dán link
- Q: Biểu mẫu? → A: Chip mục tiêu và ô chữ
- Q: Thiếu API key? → A: Hiện trang, báo chưa bật
- Q: Đồng ý gửi dữ liệu? → A: Chỉ thông báo (thay cho lựa chọn ô đồng ý trước đó)
- Q: Lời nhắc? → A: Nói rõ app không lọc dị ứng
- Q: Thử mẫu? → A: Script 10 mẫu, người dùng chấm; tiêu chí mới đã đồng ý
- Q: Mockup bản 3, quy ước giao diện, lỗi và ca biên, tái sử dụng? → A: Đạt, đồng ý

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Hỏi và nhận tên món (Priority: P1)
1. **Given** đã chọn một mục tiêu hoặc ghi nguyên liệu, **When** bấm "Gợi ý món", **Then** thấy tối đa 6 tên món kèm lý do và nguyên liệu chính, có lời nhắc AI có thể sai và app không lọc dị ứng.
2. **Given** màn hỏi, **When** chưa gửi, **Then** thấy rõ dữ liệu nào được gửi và số lượt còn.

### User Story 2 - Đi tiếp tới công thức (Priority: P1)
1. **Given** có kết quả, **When** bấm "Dán link công thức", **Then** mở sheet thêm công thức ở tab Lấy từ link.
2. **When** bấm "Tìm trên Google" hoặc "Tìm trong thư viện", **Then** mở tìm kiếm theo tên món; quay lại trong cùng phiên vẫn còn kết quả.

### User Story 3 - Lỗi và giới hạn (Priority: P1)
1. **Given** AI lỗi hoặc quá 30 giây, **Then** giữ nội dung đã nhập, cho thử lại hoặc nhập tay.
2. **Given** hết 10 lượt, **Then** không gọi AI; vẫn dán link hoặc nhập tay được.
3. **Given** máy chủ chưa có API key, **Then** trang báo chưa bật, không trừ lượt.

### Edge Cases
- Chỉ nhập "Mục tiêu khác" (tính là đã có mục tiêu); ô quá 200 ký tự; toàn khoảng trắng.
- AI từ chối trả lời, bị cắt giữa chừng, trả sai định dạng, quá 6 món, trả 0 món.
- Bấm gửi hai lần; hai thiết bị gửi đồng thời ở lượt cuối; mất mạng.
- sessionStorage bị chặn hoặc chứa dữ liệu hỏng; đổi tài khoản trên cùng tab.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Trang `/meals/suggest` theo mockup, vào bằng nút "Gợi ý món" ở trang Thực đơn.
- **FR-002**: Biểu mẫu gồm chip chọn nhiều "Giảm cân", "Tăng cơ", "Ăn thanh đạm", "Nấu nhanh", ô "Mục tiêu khác", ô "Nguyên liệu đang có"; mỗi ô tối đa 200 ký tự. Cần ít nhất một mục tiêu (chip hoặc ô Mục tiêu khác) hoặc nguyên liệu. Lỗi: "Chọn một mục tiêu hoặc ghi nguyên liệu đang có." hiện dưới nhóm chip và trong khối tóm tắt.
- **FR-003**: Chỉ gửi cho AI mục tiêu và nguyên liệu người dùng nhập. Không gửi tên, email, id, hồ sơ sức khỏe. Màn hình nói rõ điều này trước khi gửi. Không có ô đồng ý.
- **FR-004**: Chỉ gọi AI từ máy chủ, qua một lớp riêng trong `features/meals` để đổi được nhà cung cấp; mặc định Google Gemini `gemini-3.5-flash-lite` qua gói trả phí, tên model là một hằng; khóa đọc từ `GEMINI_API_KEY`. Chờ tối đa 30 giây, không tự gọi lại.
- **FR-005**: Kết quả tối đa 6 món, mỗi món gồm tên (≤ 80 ký tự), lý do (≤ 200), tối đa 8 nguyên liệu chính. Kết quả được kiểm bằng Zod; sai định dạng, bị cắt hoặc AI từ chối thì báo lỗi. 0 món thì báo không có gợi ý. Chữ của AI chỉ hiện dạng văn bản. AI không tạo công thức.
- **FR-006**: Trên kết quả có tiêu đề "Gợi ý do AI tạo" và câu "Gợi ý do AI tạo, có thể sai. App không lọc dị ứng; hãy tự kiểm tra nguyên liệu trước khi nấu."
- **FR-007**: Mỗi món có "Dán link công thức" (sheet thêm công thức, tab Lấy từ link), "Tìm trên Google" (tab mới, chỉ gửi "công thức <tên món>") và "Tìm trong thư viện" (`/meals?q=<tên món>`).
- **FR-008**: Mỗi người 10 lượt trong 24 giờ, đếm ở máy chủ, gọi đồng thời không vượt mốc. Trừ lượt khi yêu cầu được gửi tới AI, kể cả khi AI lỗi. Lỗi nhập, thiếu key, hết lượt không trừ. Chỉ lưu thời điểm của lượt, không lưu nội dung.
- **FR-009**: Mục tiêu, nguyên liệu và kết quả không vào DB, không ghi log. Kết quả gần nhất giữ trong sessionStorage với khóa gắn người dùng; dữ liệu hỏng thì bỏ qua.
- **FR-010**: Các trạng thái theo mockup (trống, đang hỏi, kết quả, thiếu thông tin, lỗi, không có món, hết lượt, chưa bật), kèm khung chờ và báo lỗi tải trang; mất mạng thì chặn nút gửi.
- **FR-011**: Chip có `aria-pressed` và dấu ✓; vùng chạm từ 44px; đang hỏi và kết quả được đọc qua aria-live; có kết quả thì focus tới tiêu đề kết quả; dùng được bằng bàn phím; 375px chữ 200% không cuộn ngang; sáng và tối bằng token sẵn có; chuỗi ở `vi.ts`; không thêm ảnh hay banner.
- **FR-012**: Có script 10 mẫu tiếng Việt gọi AI thật để người dùng chạy và chấm. Đạt khi cả 10 đúng định dạng, mọi tên là món có thật viết tiếng Việt đúng, ít nhất 9/10 mẫu hợp mục tiêu và dùng nguyên liệu đã ghi. Không đạt thì đổi sang `gemini-3.8-flash` và chấm lại.

## Success Criteria *(mandatory)*
- **SC-001**: Bộ 10 mẫu đạt tiêu chí ở FR-012 với model được dùng.
- **SC-002**: Không đường nào gọi AI quá 10 lần trong 24 giờ cho một người.
- **SC-003**: Yêu cầu gửi AI không chứa dữ liệu nào ngoài mục tiêu và nguyên liệu.
- **SC-004**: Lượt của người này không ảnh hưởng số lượt của người khác.

## Assumptions
- Ngoài phạm vi: dị ứng, kiêng ăn, bộ lọc món, ẩn món, lịch sử gợi ý, AI lập thực đơn (5.11), phần AI của 5.7, gửi mức calo.
- Người dùng tự tạo API key Gemini trong project đã bật billing và tự thêm vào `.env`; app không tự kiểm được key thuộc gói nào; script mẫu có tính phí.
