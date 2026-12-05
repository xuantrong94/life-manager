---
id: bug-0086
type: bug
epic: "6"
story: "6.5"
title: "Nút + không dùng được khi trang còn đang tải"
description: "Khi ví và danh mục còn tải, nút + ở điện thoại không phản hồi, ở desktop sheet đã mở bị đóng; nút phải dùng được ngay."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: ffbe17bb
blocked_by: []
blocked_reason: ""
related: [feat-0085:relates]
fr: [FR-40]
phu: [UX-DR3]
created: 2026-12-05 21:54
closed: 2026-12-05 22:12
closed_by: agent
speckit_dir: specs/084-bug-quick-add-loading
---

# bug-0086 — Nút + không dùng được khi trang còn đang tải

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Khi ví và danh mục còn tải, nút + ở điện thoại không phản hồi, ở desktop sheet đã mở bị đóng; nút phải dùng được ngay.

## 2. Yêu cầu thô
Do this task here: “Sửa sheet '+' bị mất khi trang còn đang tải”

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | Dữ liệu ví, danh mục tải chậm: 1280 sheet "+" mở rồi tự đóng; 390, 768 nút nổi bấm không ăn. Sửa phạm vi nào? | Cả hai lỗi, mọi cỡ |
| 1 | Nguyên nhân | Nút "+" ở khung chờ bị thay bằng nút khác khi dữ liệu tới. Sửa theo hướng nào? | Một nút cố định, dữ liệu đổ vào sau |
| 1 | Phạm vi ảnh hưởng | Chọn "Giao dịch" khi ví và danh mục chưa tải xong thì sao? | Báo đang tải, mở khi xong |
| 2 | Kiểm thử hồi quy | Kiểm hồi quy thế nào? | Kịch bản trình duyệt + kiểm tự động |
| 2 | Phạm vi ảnh hưởng | Truy vấn ví và danh mục của nút "+" lỗi hẳn thì mong muốn gì? | Nút vẫn dùng được |
| 2 | Nguyên nhân | Nút nổi chưa được hydrate, nghi do Suspense lồng nhau, chưa chứng minh; đưa ra ngoài vẫn chưa hết thì sao? | Tìm đúng nguyên nhân rồi sửa |

## 4. Phân tích và gợi ý
- Tái hiện trên build local (`evidence/truoc-khi-sua.txt`, kịch bản `evidence/tai-hien.cjs.txt`). Lỗi hiện ra khi truy vấn ví và danh mục chậm (mạng hoặc database chậm, khởi động lạnh).
- Nguyên nhân phần sheet mất (đọc mã, khớp số đo): `AppShell` dựng `QuickAddButton` làm fallback rồi thay bằng `QuickAddSlot`; React gắn lại component nên trạng thái `open` mất.
- Phần nút nổi: đo được là chưa hydrate trong lúc chờ; nghi do `FabTrigger` nằm trong Suspense lồng bên trong fallback. Chưa chứng minh, phải xác minh khi sửa.
- Nguồn gốc: `QuickAddSlot` có từ khi nút "+" cần ví và danh mục cho biểu mẫu Giao dịch (Story 3.2).
- Rủi ro: Cache Components không cho đọc cookie hay đồng hồ ngoài Suspense; `FabTrigger` dùng `usePathname` (ẩn nút ở `/notes/…` trên điện thoại) phải giữ; `ensureFinanceDefaults` vẫn phải chạy ở mọi trang như cũ; sheet Giao dịch tự mở không được chen ngang khi người dùng đã mở sheet khác.
- Lỗi hydration ghi trong `deferred-work.md` chưa tái hiện được; không thuộc tiêu chí của task.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:AppShell | Đặt nút "+" cố định, tải dữ liệu riêng | Giống: cùng khung trang | Cần | Mở rộng | Sửa tại nguồn của lỗi | Một nút cố định, dữ liệu đổ vào sau (Recommended) |
| cmp:QuickAddButton, cmp:QuickAddSheet | Nhận dữ liệu đến sau, chờ khi chọn Giao dịch | Giống: cùng nút và menu | Cần | Mở rộng | Không tạo nút thứ hai | Một nút cố định, dữ liệu đổ vào sau (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `components/shared/QuickAddData.tsx` (mới): `QuickAddDataProvider` giữ trạng thái đang tải / có dữ liệu / lỗi của ví và danh mục; `QuickAddDataSync` (client) nhận dữ liệu từ server; hook `useQuickAddData`.
- `AppShell`: `QuickAddButton` đặt ngoài Suspense; `QuickAddSlot` chỉ tải dữ liệu rồi đưa vào provider, bắt lỗi bằng `unstable_rethrow` + trạng thái lỗi.
- `QuickAddButton` bỏ props `wallets`, `categories`; `QuickAddSheet` đọc từ hook và hoãn mở `TransactionSheet` cho tới khi có dữ liệu.
- Chuỗi toast ở `vi.ts`. Không đổi giao diện, không route, bảng, migration, thư viện. Đọc tài liệu Next trong `node_modules/next/dist/docs/` trước khi sửa Suspense.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt ffbe17bb — nguyên văn người dùng: «duyệt ffbe17bb» (2026-12-05 21:54)

## 8. Phạm vi và tiêu chí chấp nhận
- Khi dữ liệu ví và danh mục còn đang tải, nút "+" đang hiện ở 390, 768, 1280 mở được menu (FR-001).
- Menu hoặc biểu mẫu đã mở từ "+" vẫn còn, giữ nội dung đang nhập khi dữ liệu tới (FR-002).
- Chọn "Giao dịch" lúc chưa có dữ liệu: có toast đang tải, biểu mẫu tự mở với đủ ví và danh mục; nếu truy vấn lỗi thì toast mời tải lại trang, 4 mục kia vẫn chạy (FR-003).
- Cả 5 mục menu, Back, trả tiêu điểm, ẩn nút nổi ở `/notes/…` trên điện thoại và gieo Ví, Danh mục mặc định cho tài khoản mới không đổi.
- Console không có lỗi mới.

## 9. Checklist
- [x] Xác minh nguyên nhân nút nổi chưa hydrate
- [x] Nút "+" cố định, dữ liệu đổ vào qua provider; xử lý tải lỗi
- [x] Chọn Giao dịch khi chưa có dữ liệu: toast, tự mở
- [x] Kịch bản trình duyệt làm chậm database ở 390/768/1280, kèm tải lỗi
- [x] Hồi quy 5 mục menu, Back, tiêu điểm, /notes/…, tài khoản mới
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:QuickAddDataProvider
+ cmp:QuickAddDataSync
+ cmp:useQuickAddData
- fn:useQuickAddData
~ cmp:AppShell
~ cmp:QuickAddButton
~ cmp:QuickAddSheet

## 11. Nhật ký task
- 2026-12-05 21:54 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-05 21:55 · started · ready → in-progress
- 2026-12-05 22:12 · review · in-progress → review
- 2026-12-05 22:12 · done · Sửa nút + không dùng được khi trang còn đang tải (bug-0086)

## 12. Kết quả và Report
**Đã sửa:** `AppShell` dựng nút "+" một lần, ngoài Suspense của truy vấn; Ví và Danh mục tải riêng (`loadQuickAddData`, vẫn gieo mặc định) rồi đưa vào `QuickAddDataProvider` (`QuickAddData.tsx` mới). Chọn "Giao dịch" khi chưa có dữ liệu thì hiện toast đang tải và tự mở biểu mẫu khi có, không chen ngang nếu đã sang trang khác hoặc đang mở sheet khác; truy vấn lỗi thì toast mời tải lại trang.

**Nguyên nhân:** sheet mất vì nút ở fallback bị gắn lại khi thay bằng nút thật. Nút nổi không hydrate khi còn nằm trong fallback đang chờ (lồng thêm Suspense của `usePathname`); đưa ra ngoài thì hydrate ngay (`evidence/truoc-khi-sua.txt`, `evidence/sau-khi-sua.txt`).

**Kiểm thử:** vitest 370/370; test:db 175/175 trên Postgres local; tsc, eslint, build đạt; registry khớp. Playwright (Cốc Cốc, localhost, 390/768/1280): khóa bảng để làm chậm, menu và biểu mẫu mở sớm còn nguyên, Giao dịch chờ rồi tự mở, không chen ngang, 5 mục, Back, tiêu điểm, `/notes/new`, gieo mặc định, tải lỗi đều đạt (`evidence/hoi-quy.cjs.txt`). Chạy lại kịch bản feat-0085 ở 390 và 1280 đạt.

**Chưa kiểm:** lỗi hydration cũ trong `deferred-work.md` vẫn chưa tái hiện được, không thuộc task này.

**Việc còn lại:** chưa commit (chung cây làm việc với feat-0085).

**Lệch so với kế hoạch:** hook đăng ký là `cmp:useQuickAddData` (không phải `fn:`) theo cách phân loại của bộ kiểm registry; mục 10 đã sửa theo.

### Kết quả code-review
Xanh (0 phát hiện mở). Tự rà soát diff và kiểm trình duyệt; không chạy reviewer độc lập

