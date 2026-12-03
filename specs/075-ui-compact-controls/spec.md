# Feature Specification: Cỡ control gọn trên điện thoại (Story 7.15)

**Created**: 2026-12-03

**Status**: Draft

## Clarifications

### Session 2026-12-03

- Q: Quy ước vùng chạm ≥ 44px, hạ xuống 36px thì xử lý thế nào? → A: 36px cả nhìn lẫn chạm
- Q: "Mobile" áp dụng 36px là dưới độ rộng nào? → A: Dưới 640px
- Q: Những phần nào hạ xuống 36px ở mobile? → A: Control biểu mẫu, Nút biểu tượng tròn, Hàng menu và danh sách, Khung điều hướng
- Q: "Các rounded-full giảm tương ứng" nghĩa là gì? → A: Giữ viên thuốc, co khung (Recommended)
- Q: Tab bar dưới và nút "+" ở màn dưới 640px nên cỡ bao nhiêu? → A: Tab 56px, "+" 48px (Recommended)
- Q: Control cao 36px thì cỡ chữ thế nào? → A: Input 16px, nút 14px (Recommended)
- Q: Những thành phần nào giữ nguyên, không ép về 36px? → A: Hàng 2 dòng và ô lịch
- Q: Yêu cầu này đưa vào đâu trong epics.md? → A: Story 7.15 mới (Recommended)
- Q: Không dựng mockup mới thì task dùng tệp mockup nào? → A: Dẫn mockup cũ (Recommended)
- Q: Nghiệm thu thế nào? → A: Đo + ảnh chụp (Recommended)
- Q: Working tree có nhiều thay đổi chưa commit, ghi điều kiện gì? → A: Commit trước khi code (Recommended)
- Q: Đề xuất mặc định: chỉ sửa component sẵn có, không tạo mới. Bạn đồng ý? → A: Đồng ý (Recommended): chỉ sửa component sẵn có, không tạo mới
- Q: Đề xuất mặc định: không đụng dữ liệu. Bạn đồng ý? → A: Đồng ý (Recommended): không đụng dữ liệu
- Q: Đề xuất mặc định: không đổi màu sáng/tối. Bạn đồng ý? → A: Đồng ý (Recommended): không đổi màu sáng/tối
- Q: Đề xuất mặc định: không đổi chữ hiển thị. Bạn đồng ý? → A: Đồng ý (Recommended): không đổi chữ hiển thị
- Q: Đề xuất mặc định: không đổi ảnh, không thêm banner. Bạn đồng ý? → A: Đồng ý (Recommended): không đổi ảnh, không thêm banner
- Q: Đề xuất mặc định: skeleton đổi cỡ cho khớp, khối lỗi và rỗng theo cỡ nút mới. Bạn đồng ý? → A: Đồng ý (Recommended): skeleton đổi cỡ cho khớp, khối lỗi và rỗng theo cỡ nút mới
- Q: Đề xuất mặc định: Chip giữ 32px, checkbox giữ hộp 24px, vùng chạm của cả hai còn 36px. Bạn đồng ý? → A: Đồng ý (Recommended): Chip giữ 32px, checkbox giữ hộp 24px, vùng chạm của cả hai còn 36px

## User Scenarios & Testing

Người dùng điện thoại (dưới 640px) mở bất kỳ trang nào và thao tác nút, tab, ô nhập, menu, thanh điều hướng với kích thước gọn. Từ 640px giao diện không đổi.

## Requirements

- FR-001: Dưới 640px, control một dòng (nút, ô nhập, ô chọn, ô ngày, nút mở dropdown, tab, nút biểu tượng tròn, hàng menu) cao 36px.
- FR-002: Dưới 640px, tab bar cao 56px (chưa tính safe-area), nút "+" 48px.
- FR-003: Chữ ô nhập giữ 16px; chữ nút, tab, mục menu 14px; icon 18px.
- FR-004: Nút viên thuốc giữ bo tròn hẳn; khung bao giảm bán kính.
- FR-005: Từ 640px giữ nguyên kích thước hiện tại.

## Success Criteria

- Đo ở 390px: các control ở FR-001 cao 36px; ở 768px cao như trước.
- Không có tràn ngang ở 390px; chữ 200% không bị cắt.
