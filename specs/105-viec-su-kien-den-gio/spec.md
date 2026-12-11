# Feature Specification: Việc đến giờ và Sự kiện đúng giờ

**Feature Branch**: `105-viec-su-kien-den-gio`

**Created**: 2026-12-11

**Status**: Draft

**Input**: User description: "tạo task cho Việc đến giờ & sự kiện đến giờ"

## Clarifications

### Session 2026-12-11

- Q: Mốc nhắc Việc? → A: Trước X phút, chọn 0/5/15/30/60
- Q: Sự kiện đến giờ? → A: Thêm lựa chọn "Đúng giờ" vào loại hiện có
- Q: Tin tổng hợp 08:00? → A: Vẫn giữ Việc có giờ
- Q: Việc lặp và đã xong? → A: Nhắc từng lần lặp, bỏ Việc đã xong
- Q: Số task? → A: Một task gộp (story 9.3)
- Q: Giao diện? → A: Dùng hàng có sẵn, ô chọn đổi sang shadcn Select
- Q: Múi giờ? → A: UTC+7 như Sự kiện
- Q: Kiểm thử? → A: Vitest logic + test DB

## User Scenarios

1. Người dùng tạo Việc 16:00, bật "Việc đến giờ" trước 15 phút, nhận tin lúc 15:45.
2. Người dùng chọn "Đúng giờ" cho Sự kiện, nhận tin đúng giờ bắt đầu.
3. Danh sách Loại thông báo dùng ô chọn shadcn Select.

## Requirements

- FR-52 (xem PRD). Ngoài phạm vi: nhắc Việc không giờ theo giờ, múi giờ theo người dùng, thay select gốc ở trang khác.
