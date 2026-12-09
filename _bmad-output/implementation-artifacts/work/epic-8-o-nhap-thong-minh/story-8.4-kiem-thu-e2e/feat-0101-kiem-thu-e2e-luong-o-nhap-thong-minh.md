---
id: feat-0101
type: feat
epic: "8"
story: "8.4"
title: "Kiểm thử e2e luồng ô nhập thông minh"
description: "Playwright với server Gemini giả cục bộ: gõ, gửi, tóm tắt, Hoàn tác cho 5 loại, câu nhiều thao tác và các ca lỗi."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: d9938842
blocked_by: [feat-0100]
blocked_reason: ""
related: []
fr: []
phu: [AR1]
created: 2026-12-08 14:38
closed: 2026-12-08 15:33
closed_by: agent
speckit_dir: specs/100-smart-input-e2e
---

# feat-0101 — Kiểm thử e2e luồng ô nhập thông minh

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Playwright với server Gemini giả cục bộ: gõ, gửi, tóm tắt, Hoàn tác cho 5 loại, câu nhiều thao tác và các ca lỗi.

## 2. Yêu cầu thô
"tạo phiên bản 3 của dự án với ý tưởng: tạo một input có tính năng voice to text, xử lý các thao tác nhanh" — Story 8.4: kiểm thử e2e luồng ô nhập thông minh.

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái sử dụng registry | Giả lập AI bằng cách nào khi Gemini được gọi từ máy chủ? | Server giả cục bộ (Recommended) |
| 1 | Phạm vi và loại trừ | E2e phủ tới đâu? | 5 loại + nhiều thao tác + lỗi (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Dữ liệu test và trình duyệt? | Tài khoản mới mỗi lần, DB local, Cốc Cốc (Recommended) |
| 1 | Lỗi và ca biên | Có phủ mục thiếu số tiền và AI lỗi không? | 5 loại + nhiều thao tác + lỗi (Recommended) |
| 2 | Kiểm thử | Thế nào là đạt? | Xanh 3 lần liên tiếp (Recommended) |
| 2 | Phụ thuộc và rủi ro | Test chập chờn và phụ thuộc ba task trước: thế nào là đạt? | Xanh 3 lần liên tiếp (Recommended) |

## 4. Phân tích và gợi ý
- `playwright.config.ts` đang `reuseExistingServer: true`: nếu có sẵn dev server không trỏ server giả, test sẽ gọi Gemini thật; test phải phát hiện (server giả không nhận yêu cầu) và dừng, hoặc chạy trên cổng riêng.
- Biến đổi địa chỉ AI là cửa có thể bị lạm dụng để chuyển câu người dùng đi nơi khác: chỉ nhận khi không phải production và chỉ địa chỉ localhost.
- Mỗi tài khoản mới có quỹ 50 lượt riêng nên chạy lặp không hết lượt.
- Không kiểm micro: trình duyệt tự động không có giọng nói thật.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

Không có: e2e, playwright, server giả, fake gemini, assistant

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- `tests/e2e/smart-input.spec.ts`: đăng ký tài khoản ngẫu nhiên như `compact-controls.spec.ts`, chạy ở 390px, trình duyệt Cốc Cốc (Chromium sẵn trên máy).
- Server giả Gemini trong thư mục `tests/e2e/`: chạy cục bộ, trả JSON dựng sẵn theo câu gửi tới, có chế độ trả lỗi.
- `src/features/assistant/ai.ts` đọc `ASSISTANT_GEMINI_BASE_URL` (đặt vào `httpOptions.baseUrl`), chỉ khi `NODE_ENV` khác `production` và địa chỉ là localhost; thêm vào `.env.example` kèm chú thích.
- `playwright.config.ts`: khởi động server giả cùng dev server và truyền biến; không dùng lại dev server không có biến.
- Kịch bản: mỗi loại trong 5 loại gõ → gửi → tóm tắt → Hoàn tác; một câu nhiều thao tác; mục thiếu số tiền còn lại trong ô; AI lỗi không ghi gì. Không dùng chờ cố định.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt d9938842 — nguyên văn người dùng: «duyệt d9938842» (2026-12-08 14:38)

## 8. Phạm vi và tiêu chí chấp nhận
- `pnpm test:e2e` xanh 3 lần liên tiếp.
- Không có yêu cầu nào tới Gemini thật khi chạy e2e.
- Production bỏ qua `ASSISTANT_GEMINI_BASE_URL`; địa chỉ không phải localhost bị bỏ qua (có Vitest).
- Phủ 5 loại, nhiều thao tác, mục thiếu số tiền, AI lỗi; hai test e2e cũ vẫn xanh.

## 9. Checklist
- [x] Biến đổi địa chỉ AI có chốt production và localhost, kèm Vitest
- [x] Server giả Gemini và cấu hình Playwright
- [x] smart-input.spec.ts đủ kịch bản
- [x] Xanh 3 lần liên tiếp; pnpm test, tsc, lint đạt

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

none: chỉ thêm kiểm thử, cấu hình và một biến môi trường trong module assistant đã đăng ký

## 11. Nhật ký task
- 2026-12-08 14:38 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-08 15:22 · started · ready → in-progress
- 2026-12-08 15:33 · review · in-progress → review
- 2026-12-08 15:33 · done · Kiểm thử e2e ô nhập thông minh với máy chủ Gemini giả và database riêng trên máy

## 12. Kết quả và Report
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

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát (không dùng subagent): sửa lệnh khởi động dev server bị treo; không còn phát hiện chặn.

