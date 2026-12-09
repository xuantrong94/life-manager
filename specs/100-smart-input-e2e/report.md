**Đã làm (Story 8.4)**
- `ASSISTANT_GEMINI_BASE_URL` trong `ai.ts`: chỉ nhận khi không phải production và là `http://` tới localhost, 127.0.0.1, [::1]; có Vitest; thêm vào `.env.example`.
- `tests/e2e/`: `fake-gemini.mjs`, `env.ts`, `global-setup.ts`, `smart-input.spec.ts` (8 ca: 5 loại có Hoàn tác, câu nhiều thao tác, mục thiếu số tiền, AI lỗi).
- `playwright.config.ts`: cổng riêng 3101, không dùng lại server đang chạy, database `life_manager_e2e` trên Docker, khóa AI giả, trình duyệt Cốc Cốc.

**Kiểm thử**
- `pnpm test:e2e`: 11/11 đạt, thêm 3 lần liên tiếp đều 11/11 (gồm hai file e2e cũ).
- `pnpm test`: 504/504. `tsc --noEmit` và `pnpm lint` sạch.
- Không có yêu cầu tới Gemini thật: khóa giả, và mỗi ca 5 loại kiểm câu đã tới máy chủ giả.

**Lệch so với kế hoạch**
- E2e chạy trên database riêng trong Docker thay vì `DATABASE_URL` của `.env` (đang trỏ Neon); global setup từ chối database ở xa.
- Lệnh khởi động dev server gọi Next bằng `node` thay vì `pnpm`.
- Thêm `/test-results`, `/playwright-report` vào `.gitignore`.

**Việc còn lại**
- Không kiểm micro và Gemini thật. Xem mục "Từ feat-0101" trong `deferred-work.md`.
