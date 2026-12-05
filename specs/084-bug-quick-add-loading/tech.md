Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `components/shared/QuickAddData.tsx` (mới): `QuickAddDataProvider` giữ trạng thái đang tải / có dữ liệu / lỗi của ví và danh mục; `QuickAddDataSync` (client) nhận dữ liệu từ server; hook `useQuickAddData`.
- `AppShell`: `QuickAddButton` đặt ngoài Suspense; `QuickAddSlot` chỉ tải dữ liệu rồi đưa vào provider, bắt lỗi bằng `unstable_rethrow` + trạng thái lỗi.
- `QuickAddButton` bỏ props `wallets`, `categories`; `QuickAddSheet` đọc từ hook và hoãn mở `TransactionSheet` cho tới khi có dữ liệu.
- Chuỗi toast ở `vi.ts`. Không đổi giao diện, không route, bảng, migration, thư viện. Đọc tài liệu Next trong `node_modules/next/dist/docs/` trước khi sửa Suspense.
