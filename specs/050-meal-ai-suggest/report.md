**Đã làm:** trang `/meals/suggest` hỏi Gemini (`gemini-3.5-flash-lite`, gói trả phí) gợi ý tối đa 6 tên món theo 4 mục tiêu, ô Mục tiêu khác và nguyên liệu; mỗi món có Dán link công thức (mở thẳng tab Lấy từ link), Tìm trên Google, Tìm trong thư viện; kết quả giữ trong sessionStorage theo người dùng. Lớp gọi AI `features/meals/ai.ts` (30 giây, một lần thử, kiểm bị chặn, bị cắt, sai định dạng bằng Zod); hạn mức 10 lượt mỗi 24 giờ bằng bảng `meal_ai_attempts` (migration 0020); script 10 mẫu `scripts/meals/try-ai-suggest.sample.ts`; sửa PRD FR-46/47, epics, AD-11, data-model, deferred-work, registry.

**Kiểm thử:** Vitest (`suggest.test.ts`, `ai.test.ts`) và `test:db` (`meal-ai.test.ts`: trừ lượt, đồng thời ở lượt cuối, thiếu key, cách ly hai tài khoản) đạt; `tsc`, `eslint` đạt ở lần chạy cuối của agent. Người dùng tự test trang bằng key thật và báo đạt.

**Lệch kế hoạch:** thêm `listTagChips` (tách từ `listRecipes`); `pnpm-workspace.yaml` thêm `protobufjs: false`. Agent không chạy lại build, vitest và test:db đầy đủ sau khi người dùng báo xong; không có ảnh chụp 390/768/1280; `ai-samples.md` chưa được tạo (bộ 10 mẫu chưa chạy và chấm trong hệ thống) nên SC-001 chưa có số liệu.

**Việc còn lại:** chạy và chấm bộ 10 mẫu, đổi sang `gemini-3.8-flash` nếu không đạt; xác minh Google có lưu lượt hỏi trên `generateContent` gói trả phí không; `AppShell` nên tự chuyển về `/login` khi phiên hết hạn (ghi ở deferred-work).
- Ảnh chụp trang thật bằng tài khoản thử trên máy cục bộ (trạng thái ban đầu); không chụp trạng thái có kết quả AI.
