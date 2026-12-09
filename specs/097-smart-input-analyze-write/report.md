**Đã làm (phần máy chủ của Story 8.1)**
- Module `src/features/assistant/`: `schema.ts`, `logic.ts` (`resolveCommandItems`), `ai.ts` (`analyzeCommand`, `gemini-3.5-flash-lite`, 30 giây, gọi một lần), `actions.ts` (`runCommandAction`).
- Bảng `assistant_ai_attempts`, migration `0030_assistant_ai_attempts.sql` (chưa commit, chưa chạy `db:migrate` lên database dev).
- Chuỗi lý do bỏ qua và tóm tắt ở `vi.assistant`.
- `runCommandAction` trả `{ status: "ok", saved, skipped }` hoặc `{ status: "error", reason }`; `undo.type` là `transaction | event | todo | note | habitLog | habitCheck`.

**Kiểm thử**
- `pnpm test`: 472/472 đạt. `tsc --noEmit` và `pnpm lint` sạch.
- `pnpm test:db`: `assistant.test.ts` 11/11 đạt (ghi dữ liệu, giới hạn 50 lượt khi gọi đồng thời, cách ly hai người dùng, các mã lỗi). Chạy toàn bộ: các file khác đạt, trừ `search.test.ts` lỗi 5 ca do khóa ngoại khi chạy sau test Thực đơn; lỗi lặp lại cả khi không chạy `assistant.test.ts`, chạy riêng đạt 5/5.

**Lệch so với kế hoạch**
- Gọi thêm `ensureFinanceDefaults` để người dùng chưa mở trang Thu chi vẫn có Ví và Danh mục.
- Nêu tên ví không khớp thì dùng ví mặc định (tóm tắt có tên ví).
- Thói quen nói ngày khác hôm nay, hoặc ngày AI trả sai định dạng: bỏ mục kèm lý do.
- Số đứng cạnh "h", "giờ", "ngày", "tháng", "thứ" không được tính là số tiền trần.

**Việc còn lại**
- Chưa kiểm với Gemini thật: chất lượng hiểu tiếng Việt chưa được chứng minh.
- Xem mục "Từ feat-0098" trong `deferred-work.md`.
