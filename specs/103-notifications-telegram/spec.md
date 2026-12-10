# Feature Specification: Thông báo nhắc việc qua Telegram và danh mục loại thông báo

**Feature Branch**: `103-notifications-telegram`

**Created**: 2026-12-10

**Status**: Draft

**Input**: User description: "thêm chức năng thông báo trên thiết bị người dùng, thông thường là mobile, ngoài messenger và mail, còn phương án free nào khác không" (chọn Telegram bot trước, Web Push sau; người dùng tự chọn thông tin được push)

## Clarifications

### Session 2026-12-10

- Q: Epic/story? → A: Thêm Epic 9 (9.1 Telegram + danh mục, 9.2 Web Push), FR-52, FR-53
- Q: Loại thông báo ban đầu? → A: Sự kiện sắp tới, To-do đến hạn/quá hạn, Thói quen chưa làm; danh mục mở rộng được
- Q: Tiêu đề trong tin? → A: Đầy đủ
- Q: Bộ kích hoạt? → A: GitHub Actions cron
- Q: Liên kết? → A: 1 tài khoản – 1 chat
- Q: Mốc lỡ? → A: Gửi bù trong 30 phút
- Q: Kiểm thử? → A: Vitest + test DB + e2e
- Q: Bố cục? → A: Trang con /settings/notifications, mockup đã duyệt
- Q: Chưa liên kết? → A: Công tắc vẫn bật được, có dòng nhắc
- Q: Tái sử dụng? → A: Module mới `notifications`, dùng lại hàm sẵn
- Q: Cấu hình ngoài mã? → A: Người dùng tự tạo bot và secret, task ghi hướng dẫn

## User Scenarios

1. Người dùng mở Cài đặt › Thông báo, bấm Liên kết Telegram, bấm Start trong bot, quay lại thấy "Đã liên kết".
2. Người dùng bật "Sự kiện sắp tới" (trước 15 phút) và "Việc đến hạn" (08:00); đúng mốc, điện thoại nhận tin Telegram có tiêu đề.
3. Người dùng đặt giờ yên lặng 22:00–06:30; tin trong khung này không gửi.

## Requirements

- FR-52 (xem PRD). Ngoài phạm vi task này: Web Push (FR-53, task 9.2), thông báo Thu chi, Ghi chú, Hóa đơn, tóm tắt buổi sáng.
- Chi tiết kỹ thuật và tiêu chí: `tech.md`, `criteria.md`.
