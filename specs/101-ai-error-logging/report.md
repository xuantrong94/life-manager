## Đã làm
- `src/lib/ai-log.ts`: `logAiFailure` ghi một dòng `[ai]`; production chỉ mã, dev thêm thông điệp, stack, câu AI trả; che khóa, câu nhập, `params` của database, các trường lặp lời người dùng.
- Gắn vào mọi nhánh lỗi của ô nhập thông minh và hai tính năng AI của Thực đơn. Giao diện và kết quả trả về không đổi.

## Kiểm chứng
- `pnpm test` 510/510; `tsc --noEmit` và `pnpm lint` sạch; test database (assistant, meal-ai, meal-ai-plan) 21/21 trên Postgres Docker, gồm ca thiếu bảng cho mã 42P01 ở chế độ production.
- Người dùng gửi lại ngày 2026-12-09 và ghi thành công; hai lượt gửi được ghi nhận, log không có dòng `[ai]`.

## Còn lại
- Nguyên nhân của lần lỗi lúc 20:18 ngày 2026-12-08 (sau migrate) không xác định được: lúc đó chưa có log và lỗi không lặp lại.
- Chưa thấy dòng `[ai]` nào từ một lỗi thật ngoài test.
- Log dev có thể còn đoạn câu nhập khi AI trả dữ liệu không phải JSON.
