| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi ảnh hưởng | Chia việc tối ưu P0 trang Thu chi (key Suspense, bỏ ensureFinanceDefaults khỏi lúc render, React.cache) thành task thế nào? | 1 task bug gộp (Recommended) |
| 1 | Phạm vi ảnh hưởng | Thêm loading.tsx cho các route chính hay chỉ thêm key cho Suspense ở /finance dùng lại FinancePageSkeleton? | Chỉ key Suspense (Recommended) |
| 1 | Nguyên nhân | Gieo Ví "Tiền mặt" và 11 Danh mục mặc định ở đâu sau khi bỏ khỏi lúc render? | Fallback khi rỗng (Recommended) |
| 1 | Tái hiện | Tái hiện và đo trước/sau bằng cách nào (khảo sát cũ đo trên next dev)? | Bản production (Recommended) |
| 2 | Nguyên nhân | Chốt ba nguyên nhân: ensureFinanceDefaults ~186 ms mỗi lần render; requireUser gọi 5–6 lần mỗi request; Suspense thiếu key nên đổi tab/tháng/lọc đứng hình? | Đồng ý (Recommended) |
| 2 | Phạm vi ảnh hưởng | Sửa AppShell và requireUser tác động mọi trang. Loại trừ gì? | Loại P1/P2 + cookieCache (Recommended) |
| 2 | Phạm vi ảnh hưởng | Gom QuickAddSlot bản bar + fab trong AppShell thế nào? | React.cache các truy vấn (Recommended) |
| 2 | Kiểm thử hồi quy | Kiểm thử hồi quy gì (task sửa queries.ts)? | Vitest + test:db + kiểm tay (Recommended) |
