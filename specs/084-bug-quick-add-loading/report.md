**Đã sửa:** `AppShell` dựng nút "+" một lần, ngoài Suspense của truy vấn; Ví và Danh mục tải riêng (`loadQuickAddData`, vẫn gieo mặc định) rồi đưa vào `QuickAddDataProvider` (`QuickAddData.tsx` mới). Chọn "Giao dịch" khi chưa có dữ liệu thì hiện toast đang tải và tự mở biểu mẫu khi có, không chen ngang nếu đã sang trang khác hoặc đang mở sheet khác; truy vấn lỗi thì toast mời tải lại trang.

**Nguyên nhân:** sheet mất vì nút ở fallback bị gắn lại khi thay bằng nút thật. Nút nổi không hydrate khi còn nằm trong fallback đang chờ (lồng thêm Suspense của `usePathname`); đưa ra ngoài thì hydrate ngay (`evidence/truoc-khi-sua.txt`, `evidence/sau-khi-sua.txt`).

**Kiểm thử:** vitest 370/370; test:db 175/175 trên Postgres local; tsc, eslint, build đạt; registry khớp. Playwright (Cốc Cốc, localhost, 390/768/1280): khóa bảng để làm chậm, menu và biểu mẫu mở sớm còn nguyên, Giao dịch chờ rồi tự mở, không chen ngang, 5 mục, Back, tiêu điểm, `/notes/new`, gieo mặc định, tải lỗi đều đạt (`evidence/hoi-quy.cjs.txt`). Chạy lại kịch bản feat-0085 ở 390 và 1280 đạt.

**Chưa kiểm:** lỗi hydration cũ trong `deferred-work.md` vẫn chưa tái hiện được, không thuộc task này.

**Việc còn lại:** chưa commit (chung cây làm việc với feat-0085).

**Lệch so với kế hoạch:** hook đăng ký là `cmp:useQuickAddData` (không phải `fn:`) theo cách phân loại của bộ kiểm registry; mục 10 đã sửa theo.
