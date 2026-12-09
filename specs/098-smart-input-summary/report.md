**Đã làm (Story 8.2)**
- `SmartInput`, `CommandSummary`, `command-store.ts` trong `src/features/assistant/components/`; `QuickAddSheet` có ô nhập ở đầu, tóm tắt thay chỗ 5 lựa chọn.
- Đang gửi thì khóa nút và Enter; đóng sớm thì báo tại trang và hiện lại tóm tắt khi mở; Hoàn tác từng dòng kèm Thử lại; mất mạng chặn gửi và hoàn tác.
- Ảnh chụp 390/768/1280 × sáng/tối ở `design/feat-0099/screens/` (390 sáng đủ 7 trạng thái).

**Kiểm thử**
- `pnpm test`: 481/481 đạt. `tsc --noEmit` và `pnpm lint` sạch. `pnpm test:db assistant`: 11/11.
- Chạy thật bằng Cốc Cốc trên database Docker tạm, AI giả cài tạm vào `ai.ts` (đã gỡ, database đã xóa): Enter hai lần không ghi trùng, giữ đoạn chưa ghi, lỗi giữ nguyên câu, đóng sớm vẫn báo, liên kết mở đúng mục, Back và tiêu điểm đúng, mục "Việc" cũ vẫn mở biểu mẫu, không lỗi console.
- Chưa kiểm bằng trình duyệt: Hoàn tác thất bại, mất mạng, Hoàn tác thói quen, trình đọc màn hình.

**Lệch so với kế hoạch**
- Sửa kết quả của `runCommandAction` (feat-0098): thay `summary` bằng `tag`, `title`, `details` cho khớp mockup; mục bỏ qua có `done` khi đã có sẵn.
- Gửi thêm trong cùng lần mở: mục đã ghi trước đó vẫn còn để Hoàn tác.
- Mất kết nối khi đang ghi thì không nói "Chưa ghi gì" mà nhắc kiểm tra dữ liệu trước khi gửi lại.
- Sửa `QuickAddSheet`: cờ chuyển trang được xóa mỗi lần mở lại (trước đây kẹt sau khi chọn Ghi chú hoặc liên kết).
- Xuất `readLastUsedWalletId` từ `TransactionSheet` để dùng chung.

**Việc còn lại**
- Chưa kiểm với Gemini thật; xem mục "Từ feat-0099" trong `deferred-work.md`.
