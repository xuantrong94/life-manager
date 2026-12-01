# Feature Specification: Thực đơn — Hồ sơ sức khỏe và mức calo khuyến nghị

**Feature Branch**: `049-health-profile`

**Created**: 2026-11-30

**Status**: Draft

**Input**: Story 5.9 (FR-45): "task tiếp theo"

## Clarifications

### Session 2026-11-30

- Q: Phạm vi? → A: Chỉ mức calo; dị ứng, kiêng ăn để sau
- Q: Mở ở đâu? → A: Trang riêng ở Thực đơn
- Q: Nhóm không được gợi ý? → A: Chỉ cho nhập tay
- Q: Lưu gì? → A: Lưu cả số đo, xóa được
- Q: Tuổi? → A: Năm sinh
- Q: Vận động? → A: 5 mức
- Q: Dùng mức calo ở đâu? → A: Chỉ hồ sơ và hàm đọc
- Q: Kiểm thử? → A: Đủ bộ
- Q: Mockup, quy ước dữ liệu, giới hạn, tái sử dụng? → A: Đạt cả bộ, đồng ý

## User Scenarios & Testing *(mandatory)*

### User Story 1 - App tính mức calo (Priority: P1)
1. **Given** người trả lời "Không thuộc nhóm nào" và nhập đủ số đo, **When** nhập, **Then** thấy mức khuyến nghị ngay và lưu được.

### User Story 2 - Nhóm không được gợi ý và tự nhập (Priority: P1)
1. **Given** trả lời "Có", **When** ở tab App tính, **Then** không có ô số đo, không có số gợi ý, chuyển sang Tự nhập được.
2. **Given** tab Tự nhập, **When** nhập số hợp lệ và lưu, **Then** mức đó được lưu, số đo cũ bị xóa.

### User Story 3 - Xem, sửa, xóa; riêng tư (Priority: P1)
1. **Given** đã có hồ sơ, **When** mở lại, **Then** thấy mức, nguồn, ngày cập nhật; số đo được điền sẵn.
2. **Given** hai tài khoản, **When** một người đọc, ghi, xóa, **Then** không chạm được hồ sơ của người kia.

### Edge Cases
- Chưa trả lời câu loại trừ; năm sinh cho tuổi ngoài 18–100; số ngoài giới hạn, số có dấu phẩy.
- Trả lời "Có" khi đã có mức app tính; chuyển tab khi đang nhập dở.
- Mất mạng; tải lỗi; lưu hai lần liên tiếp; xóa khi hồ sơ đã bị xóa ở thiết bị khác.

## Requirements *(mandatory)*

### Functional Requirements
- **FR-001**: Trang `/meals/health` theo mockup, vào bằng liên kết "Hồ sơ sức khỏe" trên trang Thực đơn.
- **FR-002**: Trước khi hiện ô số đo, người dùng phải trả lời mình có thuộc nhóm: dưới 18 tuổi, đang mang thai hoặc cho con bú, có bệnh nền cần chế độ ăn riêng. Trả lời "Có" thì không tính, không gợi ý. Câu trả lời không được lưu.
- **FR-003**: Mức app tính = (10 × cân nặng kg + 6,25 × chiều cao cm − 5 × tuổi + s) × hệ số vận động, s = +5 (nam) hoặc −161 (nữ); làm tròn đến 10 kcal. Tuổi = năm hiện tại theo giờ Việt Nam − năm sinh.
- **FR-004**: Năm mức vận động: "Ít vận động: gần như không tập" 1,2; "Nhẹ: tập 1–3 buổi mỗi tuần" 1,375; "Vừa: tập 3–5 buổi mỗi tuần" 1,55; "Nhiều: tập 6–7 buổi mỗi tuần" 1,725; "Rất nhiều: lao động nặng hoặc tập 2 lần mỗi ngày" 1,9.
- **FR-005**: Giới hạn: tuổi 18–100; cao 100–250 cm; nặng 30–300 kg (nhận dấu phẩy thập phân); tự nhập là số nguyên 800–6.000 kcal. Lỗi hiện dưới ô và trong khối tóm tắt: "App chỉ tính cho người từ 18 tuổi." (nhỏ tuổi), "Năm sinh chưa đúng." (lớn hơn 100 tuổi hoặc không phải năm), "Nhập chiều cao từ 100 đến 250 cm.", "Nhập cân nặng từ 30 đến 300 kg.", "Nhập số nguyên từ 800 đến 6.000.", "Chọn giới tính.", "Chọn mức vận động.", "Trả lời câu hỏi về nhóm không được gợi ý."
- **FR-006**: Máy chủ tự tính lại mức khi lưu theo cách App tính, không nhận số do client gửi; từ chối nếu câu loại trừ không phải "Không" hoặc số đo ngoài giới hạn.
- **FR-007**: Mỗi người tối đa một hồ sơ. Lưu bằng Tự nhập thì xóa năm sinh, giới tính, chiều cao, cân nặng, mức vận động. Trả lời "Có" không tự xóa mức đã lưu.
- **FR-008**: "Xóa hồ sơ" có hộp xác nhận, xóa hẳn dòng dữ liệu, không Hoàn tác. Xóa tài khoản thì hồ sơ bị xóa theo.
- **FR-009**: Hồ sơ là dữ liệu riêng tư: mọi đọc, ghi, xóa lọc theo người đăng nhập. Có hàm đọc riêng chỉ trả mức calo khuyến nghị cho nơi dùng sau này; chưa nơi nào chia sẻ.
- **FR-010**: Có khung chờ, báo lỗi tải, toast sau khi lưu và xóa; mất mạng thì chặn Lưu và Xóa; dùng được bằng bàn phím, vùng chạm 44px, 375px và chữ 200% không cuộn ngang; sáng và tối bằng token sẵn có.

## Success Criteria *(mandatory)*
- **SC-001**: Nữ, sinh 1996 (năm tính 2026), 160 cm, 52 kg, mức Nhẹ ra 1.660; cùng số đo, nam ra 1.890.
- **SC-002**: Không đường nào cho người trả lời "Có" nhận số do app tính.
- **SC-003**: Tài khoản khác không đọc, sửa, xóa được hồ sơ.

## Assumptions
- Ngoài phạm vi: dị ứng, kiêng ăn; so calo trong Thực đơn (5.2); chia sẻ trong Phòng; mục tiêu tăng giảm cân; tải dữ liệu (FR-42).
- Hệ số vận động là bộ thường dùng, không thuộc công thức Mifflin–St Jeor gốc.
