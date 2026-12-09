**Đã làm (Story 8.3)**
- `speech.ts` (một lần nghe bằng Web Speech API, `vi-VN`, `continuous` và `interimResults`), `MicButton.tsx` (`useMic`, nút, dòng trạng thái), gắn vào `SmartInput`.
- Chữ nối vào cuối; Hủy trả ô về như trước; đóng sheet thì tắt micro; không có API thì không có nút; không có route hay Server Action mới.
- Ảnh chụp 7 trạng thái × 390/768/1280 × sáng/tối (42 ảnh) ở `design/feat-0100/screens/`.

**Kiểm thử**
- `pnpm test`: 495/495 đạt. `tsc --noEmit` và `pnpm lint` sạch.
- Chạy bằng Cốc Cốc với `SpeechRecognition` giả: nối chữ, Hủy, tiêu điểm, khóa nút gửi khi nghe, tắt micro khi đóng sheet, không có yêu cầu ghi nào của app khi dùng micro, không lỗi console.
- **Micro thật chưa được kiểm chứng.**

**Lệch so với kế hoạch**
- Khi đang nghe, ô chỉ đọc và nút gửi bị khóa (theo mockup), tránh chữ nghe đè chữ đang gõ.
- Trình duyệt không chịu dừng thì bấm micro lần nữa sẽ ngắt hẳn.
- Câu gợi ý trong ô giữ một dòng (bị cắt ở màn hình hẹp).

**Việc còn lại**
- Xem mục "Từ feat-0100" trong `deferred-work.md`.
