# Feature Specification: Web Push cho thông báo nhắc việc

**Feature Branch**: `104-web-push`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "Task 9.2 (FR-53): Web Push dùng lại danh mục loại thông báo, giờ yên lặng, nhật ký chống trùng và engine của feat-0104"

## Clarifications

### Session 2026-12-10

- Q: Số thiết bị? → A: Nhiều thiết bị
- Q: Kênh? → A: Gửi mọi kênh đang bật
- Q: Bấm thông báo? → A: Mở trang liên quan
- Q: Đăng ký hết hạn? → A: Tự xóa
- Q: Hoạt động như app? → A: iPhone thêm vào Màn hình chính, mở như app; cần manifest tối thiểu
- Q: Tái sử dụng? → A: Mở rộng engine, thêm cột channel
- Q: Thư viện? → A: web-push
- Q: Kiểm thử? → A: Vitest + test DB + e2e giao diện
- Q: Biểu tượng? → A: Tạo từ logo hiện có
- Q: Mất mạng? → A: Khóa nút Bật

## User Scenarios

1. Trên Android hoặc máy tính, người dùng mở Cài đặt › Thông báo, bấm Bật thông báo, cho phép quyền và nhận tin ngay trong trình duyệt.
2. Trên iPhone, người dùng Thêm vào Màn hình chính, mở từ biểu tượng, bật thông báo và nhận tin như một app.
3. Người dùng tắt từng thiết bị đã đăng ký từ danh sách.

## Requirements

- FR-53 (xem PRD). Ngoài phạm vi: thông báo Thu chi, Ghi chú; nút cài đặt app tùy biến; ngoại tuyến.
- Chi tiết: `tech.md`, `criteria.md`.
