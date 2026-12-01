# Changelog

Định dạng theo [Keep a Changelog](https://keepachangelog.com/vi/1.1.0/). Mỗi dòng gắn mã task; do `scripts/work/close_task.py` thêm khi đóng task.

## [Chưa phát hành]

### Thêm
- Thực đơn: thêm trang hồ sơ sức khỏe riêng tư /meals/health để tính mức calo khuyến nghị theo Mifflin–St Jeor hoặc tự nhập, không gợi ý cho nhóm loại trừ, xóa hẳn được. (feat-0048)
- Thực đơn: ước tính calo cả món và mỗi suất theo Bảng thành phần thực phẩm Việt Nam, nêu phần chưa tính, người tạo chọn nguyên liệu tương ứng hoặc nhập số gam (feat-0047)
- Thực đơn: lấy công thức từ link có JSON-LD (tải trang chống SSRF, robots.txt, 20 lượt/24 giờ, migration 0018); tabs toàn app bo tròn. (feat-0046)
- Giao diện: nhóm chọn một dạng tabs, lưới icon hoặc dropdown (SegmentedNav, SegmentedField) ở toàn app. (feat-0045)
- Thực đơn: Công thức dùng chung (bảng meal_recipes, migration 0017, tìm và lọc, trang chi tiết, xóa kèm Hoàn tác, tạo bản sao, chống trùng link). (feat-0044)
- Thói quen: mẫu Học tập khi tạo và danh sách Bài tập ở trang chi tiết (thêm, đổi trạng thái, sửa, xóa kèm Hoàn tác, báo quá hạn); bảng habit_items (feat-0042)
- Thói quen: biểu đồ nhiệt 12 tuần ở trang chi tiết, chọn ô để xem số của ngày (feat-0041)
- Thói quen: trang chi tiết với tiến độ kỳ, chuỗi hiện tại và dài nhất; lối vào từ hai tab (feat-0040)
- Thói quen: tab Hôm nay ghi nhận nhanh một chạm, tiến độ kỳ, Hoàn tác, ghi chú; bảng habit_logs (feat-0039)
- Thói quen: tạo, sửa và xem danh sách Thói quen tùy chỉnh; bộ chọn biểu tượng, màu dùng chung; link tóm tắt lỗi không còn đóng sheet (feat-0038)
- Giao diện: tab, chip, nút, TabBar, thanh bên theo rule trạng thái active và chữ một dòng (nền accent đặc, bỏ ✓, ring offset, forced-colors); hết tràn ngang ở chữ 200% trên các trang đã kiểm. (feat-0036)
- Hóa đơn đến hạn hiện trên Lịch (chỉ đọc) và To-do hôm nay; tick mở luồng trả hóa đơn (feat-0034)
- Story 3.7 (FR-24): Thu chi — Mục tiêu tiết kiệm (bảng fin_savings_goals, tab Tiết kiệm, thêm/sửa/xóa kèm Hoàn tác 6 giây, Góp thêm cộng dồn nguyên tử, thanh tiến độ có nhãn chữ, nhóm Đang thực hiện / Đã đạt) (feat-0033)
- Story 3.6 (FR-23): Thu chi — Trả hóa đơn (bảng fin_bill_payments, nút Đã trả, BillPaySheet tùy chọn Ghi giao dịch chi hoặc Bỏ qua, dời hạn đúng 1 kỳ nguyên tử, nhóm Đã trả trong tháng, Hoàn tác 6 giây) (feat-0032)
- Story 3.5 (FR-22, AR8): Thu chi — Hóa đơn định kỳ (bảng fin_bills, tab Hóa đơn, thêm/sửa/xóa kèm Hoàn tác 6 giây, nhóm Quá hạn / Sắp đến hạn / Đã trả, hàm thuần nextDueDate) (feat-0031)
- Story 3.4 (FR-20, UX-DR7, UX-DR10): Thu chi — Ngân sách tháng (bảng fin_budgets, tab Ngân sách, đặt/sửa/bỏ hạn mức Tổng và Danh mục chi kèm Hoàn tác, cảnh báo vượt danger, Sao chép từ tháng trước) (feat-0030)
- Story 3.3 (FR-21, UX-DR6): Thu chi — Tổng quan tháng (3 thẻ Tổng thu/Tổng chi/Còn lại, nhãn Vượt thu, phân rã Chi theo danh mục kèm ProgressBar), điều hướng tháng ‹ Hôm nay › và bộ lọc Danh mục/Ví (feat-0029)
- Hoàn thành Story 3.2 (FR-18): tạo bảng fin_transactions có deleted_at (migration 0009); bổ sung formatAmountInput, signedAmount, groupTransactionsByDate, categoryMatchesKind, pickDefaultWalletId, transactionSchema, listTransactions và 4 Server Action create/update/delete/restoreTransactionAction; dựng TransactionSheet (ghi nhanh <= 3 thao tác từ nút +), TransactionList, TransactionRowMenu trên tab Giao dịch của /finance. (feat-0028)
- Hoàn thành Story 3.1 (FR-19, FR-25): hiện thực src/lib/money.ts (formatVnd, formatVndShort, parseVnd bằng số học nguyên BigInt); tạo bảng fin_accounts và fin_categories (migration 0008); gieo lười Ví Tiền mặt và 11 Danh mục mặc định qua ensureFinanceDefaults có advisory lock; dựng trang /finance với 2 tab Ví và Danh mục (thêm, sửa, ẩn/hiện, kiểm trùng tên, chặn ẩn Ví hoạt động cuối cùng). (feat-0027)
- Hoàn thành phần còn lại của Story 2.3 (FR-15): thêm cột sort_order cho bảng todos (migration 0007) và thư viện @dnd-kit; bổ sung sortTodosManual, reorderIds, moveTodoIds, describeTodoMove, reorderTodosSchema và reorderTodosAction; dựng TodoSortableList, TodoRow (tay cầm ⋮⋮ 44px từ 768px) và mở rộng TodoList, TodoRowMenu (Chuyển lên/Chuyển xuống, phản hồi lạc quan, thông báo aria-live). (feat-0026)
- Hoàn thành Story 2.7 (FR-10): bổ sung cột repeat, repeat_days, repeat_until cho bảng events (migration 0006); mở rộng eventSchema và các hàm thuần expandEventOccurrences, minRepeatGapDays, validateEventRepeat, describeEventRepeat; cập nhật listEventsInRange, createEventAction, updateEventAction; mở rộng RepeatField dùng chung 5 mức cho EventSheet, hiển thị biểu tượng và tóm tắt lặp trên EventList, sửa/xóa cả chuỗi kèm Hoàn tác 6 giây trên EventRowMenu. (feat-0025)
- Hiện thực Lịch tháng và tuần (Story 2.6, FR-8, FR-12): lưới tháng 6×7 và tuần 7 ngày trên /calendar, thanh công cụ ‹ Hôm nay › + Tháng/Tuần, chip lọc theo loại Mục lịch giữ trên URL (?view=&date=&types=), chấm màu trên điện thoại, nhãn trên desktop và điều hướng bàn phím. (feat-0024)
- Hiện thực Sự kiện (Story 2.5, FR-9): tạo, sửa, xóa mềm kèm Hoàn tác 6 giây cho Sự kiện một hoặc nhiều ngày (tối đa 366 ngày, cả ngày hoặc có giờ, 6 màu token, ghi chú), xem danh sách theo ngày trên /calendar và mở EventSheet từ QuickAddSheet. (feat-0023)
- Hiện thực Việc lặp (Story 2.4, FR-17): lặp hằng ngày/tuần có ngày kết thúc tùy chọn, mở rộng khi đọc bằng todoOccursOn, tick độc lập từng ngày qua todo_completions, sửa/xóa cả chuỗi kèm Hoàn tác. (feat-0022)
- Tối ưu header /todo cố định chiều cao không nhảy bố cục (TodoDayHeader, formatWeekdayShort, TodoDateNav giữ chỗ khi lọc, chip 44px, khung trống nét đứt, Main Content full width). (feat-0021)
- To-do (Story 2.3 phần 1): chuyển ngày ‹ Hôm nay › (TodoDateNav), chip lọc Hôm nay/Sắp tới/Quá hạn/Đã xong qua tham số URL (TodoFilterChips, parseTodoView, listTodosForView) và addDays (feat-0019)
- To-do (Story 2.2): tick/bỏ tick Việc lạc quan (useOptimistic), cột done/done_at, tiến độ x/y (TodoProgress + ProgressBar) và bảng ánh xạ aggregate.ts (feat-0018)
- To-do (Story 2.1): bảng todos, trang /todo Việc hôm nay, TodoSheet nối nút +, menu ⋯ Sửa/Xóa mềm kèm Hoàn tác 6 giây và kiểu TodoItem/CalendarItem (feat-0017)
- Trang /settings (đổi tên hiển thị, giao diện Sáng/Tối/Hệ thống, bảng user_settings + cookie không nháy màu, UserBadge ở SideNav và /more) (feat-0016)
- Card, Chip, ProgressBar, Skeleton, Sheet, Toast, QuickAddSheet, chặn ghi khi mất mạng (requiresOnline) và trang /dev/components (feat-0015)
- Khung điều hướng (tab bar, thanh bên, /more, nút +), token DESIGN.md sáng/tối, EmptyState, trang giữ chỗ và banner mất mạng (feat-0014)
- Khuôn truy vấn/Server Action (requireUser, ownedBy, ActionResult), test cách ly hai tài khoản trên Postgres thật, luật ESLint cấm db ngoài queries/actions (feat-0013)
- Refactor giao diện đăng nhập/đăng ký: banner, ô nhập viền 3:1, lỗi theo ô, tóm tắt lỗi, sáng/tối (feat-0012)
- Cổng thiết kế UI, phỏng vấn đủ sâu và phê duyệt kiểm chứng được qua hook (feat-0011)
- DB Postgres + Drizzle, đăng ký/đăng nhập email (Better Auth), proxy bảo vệ route, requireUser, đăng xuất (feat-0010)
- Chuỗi giao diện t(key) và hàm ngày giờ nền tảng (múi giờ VN, tuần thứ Hai, định dạng vi-VN) (feat-0009)
- Khởi tạo dự án Next.js 16 (TS strict, Tailwind 4, ESLint+Prettier, Vitest, Playwright, cn(), font Be Vietnam Pro, trang giữ chỗ) (feat-0008)
- Luật phủ yêu cầu: trường phu, mã thuộc story theo bảng phủ, kiểm epics.md trong validate.py (feat-0007)
- validate.py so tập mã hex DESIGN.md với MASTER.md (feat-0005)
- Tra cứu task (tasks.py), INDEX theo epic/story, trường fr và features.md cấp FR có kiểm lệch (feat-0003)

### Sửa
- Hook phê duyệt bỏ tin có thẻ liên phiên/thông báo tự động và chỉ nhận dòng duyệt riêng; còn các kẽ hở đã ghi ở deferred-work.md (bug-0037)
- Sửa lỗi modal desktop kéo xuống đáy viewport và đóng hai nhịp trong src/components/ui/drawer.tsx kèm unit test hồi quy và bộ bằng chứng trước/sau. (bug-0020)
- Mục giữ chỗ registry hợp lệ: loại type:, hậu tố @feature, kiểm tra kiểu type (bug-0002)

### Tài liệu
- Cập nhật kế hoạch Thực đơn: Công thức dùng chung, thực đơn tuần hai phương án, AI gợi ý món, Nấu cùng nhau; hiến chương 1.4.0. (docs-0043)
- Rule dự án có 5 quy ước giao diện (shadcn, class gốc, trạng thái active, nowrap, skeleton) và agent được cấu hình để nạp (docs-0035)
- Thay epics.md bằng bản đã rà soát (7 epic, 51 story, tiêu chí Cho/Khi/Thì, kho AR/UX-DR) (docs-0006)
- Chuyển 7 skill thừa sang skills-disabled, link bảng màu về DESIGN.md, thêm mục Thuật ngữ và Story 0.4 (docs-0004)
- Nguồn luật duy nhất (constitution), sửa mục lục, gỡ thư mục thuyết trình, thêm Epic 0 (docs-0001)
