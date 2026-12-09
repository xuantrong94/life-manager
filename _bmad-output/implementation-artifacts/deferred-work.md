# Việc để sau

## Deferred from: code review of bug-0037 (2026-11-27)

- Hiến chương II-b, `.claude/skills/bmad-task/SKILL.md` và `agents/*.md` chưa nêu: lời duyệt phải đứng riêng một dòng; agent không được đặt dòng duyệt vào prompt hẹn giờ, brief hoặc tin gửi phiên khác. Hoãn vì là file ngữ cảnh agent; sửa hiến chương cần quy trình riêng.
- `Registry.test_scoped_rules` và `Registry.test_type_and_scoped_ids` trong `scripts/work/test_workflow.py` lỗi từ trước bug-0037.

Các mục dưới đây là lỗi **chưa sửa** của bản vá bug-0037; hoãn vì người dùng yêu cầu đóng task (2026-11-27):

- (medium) Khối `system-reminder` chứa thẻ đóng rồi thẻ mở giả tạo thành hai khối cân bằng: dòng duyệt ở giữa được nhận.
- (medium) Dòng duyệt bọc trong `teammate-message`, `scheduled-task`, `channel` được nhận; chưa kiểm ứng dụng có gửi các thẻ này qua hook không.
- (medium) Gỡ khối `system-reminder` chèn thêm xuống dòng (`common.approval_codes`), nên dòng có chữ khác nằm sát khối trở thành dòng duyệt riêng.
- (medium) `new_task.py` cắt 300 ký tự đầu của tin thô cho mục 7: tin dài có thể mất dòng duyệt, khối `system-reminder` bị trích như lời người dùng.
- (medium) U+2028/U+2029/U+0085: `find_approval` đọc bằng `splitlines()` nên bản ghi bị vỡ (mất lời duyệt thật); dòng duyệt nối chữ bằng U+2028 được nhận.
- (medium) Test thiếu: chữ chỉ ở một phía của dòng; bản ghi cũ có mã khác hợp lệ; hai mã và mã lặp; bản ghi không phải dict; tin dài.
- (low) Lời duyệt dạng Unicode tổ hợp (NFD) bị bỏ qua.
- (low) Thông báo "Chưa có phê duyệt" trong `new_task.py` không nêu luật dòng riêng và thẻ hệ thống.

## Deferred from: code review of feat-0038 (2026-11-27)

- Bảng `habits` chưa có CHECK và unique index; `listHabits` tin dữ liệu DB, một `icon` lạ làm sập danh sách. Cần thiết kế và migration riêng.
- Story 4.8: quyết định mục lưu trữ có tính vào trùng tên và mốc 100 không, và có sửa được không.
- Chuyển hàm chuẩn hóa và so trùng tên (finance, habits) sang `src/lib`.
- Focus rơi về `body` sau khi thêm mục đầu tiên từ trạng thái rỗng (cùng mẫu ở Thu chi).
- Dự án chưa có `error.tsx` cho lỗi tải danh sách.
- `IconPicker`/`ColorPicker` chưa có test bấm và phím mũi tên (cần môi trường DOM).
- `components/ui/badge.tsx` dùng chữ 12px, dưới mức 13px của DESIGN.
- Console báo lỗi hydration ở `QuickAddButton` khi mở sheet trước lúc phần này tải xong (thấy ở `/habits`, chưa kiểm trang khác). feat-0085 (2026-12-05) không tái hiện được; thấy lỗi khác: sheet "+" mở ở khung chờ trên desktop tự đóng khi dữ liệu tải xong, trên 390 nút "+" chưa phản hồi trong lúc chờ (`specs/083-quick-add-habit/evidence/hydration.md`). Hai lỗi này đã sửa ở bug-0086.

## Deferred from: code review of feat-0039 (2026-11-29)

- Chưa có test tự động cho logic phía client của tab Hôm nay (số lạc quan, Hoàn tác, khóa hàng, khôi phục ghi chú); cần tách hàm thuần hoặc e2e đã đăng nhập.
- Hai hàng lưu cùng lúc: React gộp các transition nên số lạc quan và trạng thái khóa của hàng xong trước còn tới khi hàng sau xong.
- Hoàn tác đánh dấu qua nửa đêm: bỏ đánh dấu thì báo không hoàn tác được; khôi phục đánh dấu thì ghi cho ngày mới. Trang để qua đêm còn hiện số của ngày cũ.
- Lưu ghi chú từ sheet không đổi số trước khi máy chủ trả lời.
- Chuyển tab bằng bàn phím có thể mất tiêu điểm vì tab nằm trong Suspense có key (chưa kiểm).
- `habit_logs` chưa có khóa ngoại ghép (habit_id, user_id); chủ sở hữu và "một đánh dấu mỗi ngày" chỉ được ép ở action. Chỉ mục chưa tối ưu cho truy vấn theo khoảng ngày.
- Bộ đếm và `maxLength` của ghi chú tính trước khi chuẩn hóa NFC.
- Ghi chú của Kiểu thời lượng, đếm, tiến độ chưa có nơi xem lại; sửa ghi chú đánh dấu không Hoàn tác được.

## Deferred from: code review of feat-0040 (2026-11-29)

- Bảng thuật ngữ PRD còn định nghĩa "Chuỗi ngày" chỉ cho kỳ ngày; sản phẩm đã chốt đếm theo Kỳ cho mọi Thói quen. Cần task docs.
- Khung chờ trang chi tiết vẽ khối xám cho nhãn cố định và nút Sửa (đúng mockup đã duyệt), lệch mục "Skeleton" của EXPERIENCE (phần tĩnh hiện thật).
- Ở route động, thanh tab dưới và thanh bên chưa tô mục đang chọn cho đến khi đọc được đường dẫn; mục đang focus lúc đó có thể mất tiêu điểm (chưa kiểm).
- Chạy dev, trang không tìm thấy in lỗi console "Performance measure … negative time stamp" của `HabitDetailContent` (chưa kiểm bản production).

## Deferred from: self review of feat-0041 (2026-11-30)

- Ô biểu đồ nhiệt cách nhau 4px (đúng mockup đã duyệt), dưới mức 8px giữa các vùng chạm của EXPERIENCE; ở màn 375px ô rộng khoảng 41px.
- Ở chữ 200%, số trong ô không phóng theo để khỏi lấn ô bên; dòng chi tiết và chú giải vẫn phóng đủ.
- Mỗi lần vẽ lại biểu đồ tạo nhãn cho mọi ô bằng `Intl.DateTimeFormat` mới (chưa đo, chưa thấy chậm).

## Deferred from: self review of feat-0042 (2026-11-30)

- Đổi trạng thái lỗi trên máy chủ: hàng trả về nhóm cũ nhưng tiêu điểm bàn phím có thể mất (chưa tái hiện).
- Khung chờ riêng của thẻ Bài tập chưa được chụp và so với bố cục thật; skeleton chung của trang chi tiết không có chỗ cho thẻ này nên biểu đồ bị đẩy xuống khi thẻ hiện ra.
- Ngày hạn hiện dạng "Thứ Sáu, 04/12" (hàm ngày sẵn có), khác "T6, 4/12" trong mockup.
- `habit_items` chưa có khóa ngoại ghép (habit_id, user_id); chủ sở hữu và mốc 200 chỉ được ép ở action (cùng giới hạn với `habit_logs`).
- Logic phía client của thẻ Bài tập chưa có test tự động trong kho mã (mới kiểm bằng kịch bản Playwright chạy tay).

## Deferred from: self review of feat-0044 (2026-11-30)

- **Phải làm trước khi mở app cho người ngoài:** chưa có cách ẩn Công thức sai hoặc rác của người khác (ý này của FR-34 chưa đạt dù FR-34 hiện active; người dùng chọn "Chưa làm ở 5.1").
- Hoàn tác xóa Công thức không kiểm lại mốc 500.
- Trang chi tiết gọi `listRecipes` chỉ để lấy thẻ gợi ý, nên đọc thừa tối đa 30 công thức.
- Khung chờ và khối lỗi tải của /meals và trang chi tiết chưa được ép hiện và chụp trên trình duyệt.
- Logic phía client của sheet và thư viện chưa có test tự động trong kho mã (kiểm bằng kịch bản Playwright chạy tay, ngoài kho mã).
- Chạy dev, trang chi tiết in lỗi console "Performance measure … negative time stamp" (`DetailContent`), cùng loại với trang Thói quen.
- "Xem thêm" tải lại cả danh sách đã hiện; thư viện chưa có chỉ mục cho tìm theo tên và lọc thẻ.

## Deferred from: self review of feat-0045 (2026-11-30)

- Nhóm chọn một đo chỗ trống sau khi tải: trước khi đo, 2–4 mục là tabs, từ 5 mục là dropdown, nên có thể đổi dạng sau lần vẽ đầu (chưa đo hiện tượng nháy).
- Bộ lọc To-do ở 390px thành lưới 2×2, cao hơn hàng chip trước đây; giảm đệm ngang của tabs thì có thể vừa một hàng.
- Ở 390px cụm Tháng/Tuần xuống hàng riêng dưới ‹ Hôm nay ›.
- Radio trong nhóm (Radix) chỉ đổi lựa chọn bằng phím mũi tên khi phím được giữ một nhịp như người gõ thật; cú nhấn tức thời của công cụ tự động chỉ chuyển tiêu điểm.
- Khung chờ đã chỉnh theo bố cục mới nhưng chưa được ép hiện và chụp để so.
- Logic phía client của SegmentedNav, SegmentedField mới kiểm bằng kịch bản Playwright chạy tay; chỉ `segmentLayout` có Vitest.

## Deferred from: self review of feat-0046 (2026-11-30)

- **FR-43 mới xong một phần** (dù hiện active): chưa nhận ảnh, HTML, Markdown, văn bản qua AI; cần task riêng sau khi cấu hình API key và thử mẫu đạt.
- Chỉ đọc nhãn JSON-LD, chưa đọc microdata. Chưa thử với trang công thức thật nào; chưa biết trang nào cho máy chủ tải.
- Địa chỉ nội bộ chỉ kiểm bằng test và trên máy dev; chưa kiểm trên hạ tầng production.
- Giới hạn 20 lượt tính theo tài khoản; tạo nhiều tài khoản thì vượt được, chưa có giới hạn theo máy chủ hay theo trang đích.
- Đơn vị ngoài danh sách (ví dụ "chiếc", "mớ") bị coi là không tách được.
- Sheet thêm mới không có nút Hủy như mockup (dùng nút đóng như sheet 5.1); nút ở trạng thái lỗi và link trùng nằm ở chân sheet.

## Deferred from: self review of feat-0047 (2026-11-30)

- Gam của đơn vị đếm và khối lượng 1 ml là ước lượng không có nguồn; 38 tên trong bảng là ghép gần đúng. Chưa có công thức thật nào để đo sai lệch.
- Calo tính trên nguyên liệu trước khi nấu: không tính hao hụt, dầu ngấm vào món hay nước kho bỏ lại.
- Bảng chỉ có 181 mục; "lạng", "chiếc", "mớ" (với phần lớn mục) chưa đổi được ra gam, người tạo phải nhập số gam. Chưa thêm được mục mới từ giao diện.
- Chưa tìm thấy dòng cho phép hay cấm sao chép trong bản PDF nguồn: xem lại quyền sử dụng trước khi mở app cho người ngoài.
- `compareDayCalories` chưa có nơi dùng; phần hiển thị làm ở Story 5.2.
- Chọn mục trong danh sách 181 dòng bằng `select` gốc, chưa có ô tìm.
- Đổi tên nguyên liệu vẫn giữ mục đã chọn (chỉ xóa số gam); mục đang dùng hiện ngay dưới dòng.
- Script đối chiếu dữ liệu với bản PDF chạy tay ở thư mục tạm, không nằm trong repo vì file gốc không vào repo.
- Ô số gam và ô số lượng đọc "1.500" là 1,5, trong khi app hiện số nghìn bằng dấu chấm; dòng calo dưới ô hiện ngay giá trị đã hiểu.

## Deferred from: feat-0048 (2026-11-30)

- Dị ứng (`allergies`), kiêng ăn (`diet_restrictions`) và mục tiêu tăng/giảm cân chưa thêm vào `meal_health_profiles` (Story 5.9 chỉ làm mức calo khuyến nghị).
- `getTargetKcal` chưa có nơi gọi; phần so sánh thực đơn ngày, AI lập bản nháp thực đơn và chia sẻ mức calo trong Phòng Nấu cùng nhau làm ở Story 5.2, 5.11, 5.12.
- FR-42 (tải dữ liệu cá nhân) sau này phải bao gồm bảng `meal_health_profiles`.
- Số đo sức khỏe chưa mã hóa riêng ở tầng ứng dụng (mới bảo vệ qua cách ly `user_id`, không ghi log/URL và không trả `userId` ra client).

## Từ feat-0050 (Story 5.10, AI gợi ý tên món)
- Dị ứng và kiêng ăn đã bỏ khỏi 5.10 theo yêu cầu của người dùng (2026-12-01) và cũng không tính ở 5.11; nếu sau này cần, phải thêm cột `allergies`, `diet_restrictions` ở `meal_health_profiles` và chốt lại quy tắc dữ liệu gửi AI.
- Khung chung `AppShell` ném `UNAUTHENTICATED` khi còn cookie nhưng phiên đã mất (proxy chỉ kiểm cookie): nên tự chuyển về `/login` thay vì hiện màn hình lỗi.
- Chưa xác minh Google có lưu lượt hỏi theo mặc định khi gọi `generateContent` trên gói trả phí hay không; kiểm lại trước khi mở cho người dùng thật.
- Người dùng cần chạy `db:migrate` (migration 0020) trên mọi cơ sở dữ liệu trước khi dùng /meals/suggest.

## Từ feat-0051 (Story 5.2, Thực đơn tuần)
- Chưa nối tối Chủ nhật sang trưa Thứ Hai tuần sau (quyết định 2026-12-02: trưa Thứ Hai tự nấu).
- Chia sẻ Thực đơn tuần qua Phòng Nấu cùng nhau làm ở Story 5.12 (`room_id` trên `meal_plans`).
- Sinh Danh sách đi chợ từ Thực đơn đã duyệt làm ở Story 5.3; thẻ Thực đơn trên Dashboard làm ở Epic 6.
- Người dùng cần chạy `db:migrate` (migration 0021) trên mọi cơ sở dữ liệu trước khi dùng `/meals/plan`.

## Từ feat-0053 (Story 5.11, AI lập bản nháp Thực đơn)
- Bộ 10 mẫu thật (`scripts/meals/try-ai-plan.sample.ts`) cần người dùng chạy thủ công bằng `GEMINI_API_KEY` thật và chấm tỉ lệ đạt ≥ 8/10 mẫu.
- Người dùng cần chạy `db:migrate` (migration 0022) trên mọi cơ sở dữ liệu trước khi dùng luồng AI lập nháp.

## Từ feat-0054 (Story 5.3, Danh sách đi chợ)
- Buổi đi chợ trên Lịch (`fn:listCalendarItems@meals` và phần FR-11 của Thực đơn) hoãn vì người dùng chọn danh sách theo khoảng ngày, không gắn ngày đi chợ ở v1.
- Chia sẻ danh sách đi chợ và cột `claimed_by` ("Để mình mua") làm ở Story 5.12 (Phòng Nấu cùng nhau).
- Người dùng cần chạy `db:migrate` (migration 0023) trên mọi cơ sở dữ liệu trước khi dùng `/meals/shopping`.

## Deferred from: self review of feat-0055 (2026-12-02)

- Giới hạn số lần thử sai mã mời (`ROOM_INVITE_MAX_FAILS_PER_HOUR = 10` theo `userId`) lưu trong bộ nhớ tiến trình máy chủ; nếu triển khai nhiều instance hoặc khởi động lại máy chủ thì bộ đếm reset (chuyển sang bảng DB hoặc Redis khi mở rộng).
- Chưa có cập nhật thời gian thực (SSE/WebSocket) khi hai thành viên cùng mở một Danh sách đi chợ của Phòng; khi hai người bấm "Để mình mua" cùng lúc, máy chủ vẫn đảm bảo nguyên tử và client tự `router.refresh()` sau khi báo lỗi.

## Deferred from: self review of feat-0057 (2026-12-02)

- **Thẻ Ghi chú trên Dashboard (`fn:getSummary@notes`)**: chưa hiển thị vì Story 5.4–5.6 (Ghi chú) chưa triển khai; sẽ bổ sung bằng task phụ ngay sau khi hoàn thành Ghi chú.
- **Dòng "số sách đã đọc / mục tiêu năm" trong thẻ Thói quen**: chưa hiển thị vì Story 4.6 (Sách) chưa triển khai; sẽ bổ sung bằng task phụ ngay sau khi hoàn thành Story 4.6.

## Từ feat-0076 (Story 5.13, Cách làm tách bước, có ảnh)
- **Bản quyền ảnh lấy từ trang ngoài:** cần rà soát điều khoản trang nguồn và quyền sao chép ảnh trước khi mở app cho người dùng ngoài (hiện luôn giữ và hiển thị link nguồn trên trang chi tiết).
- **Dung lượng Postgres:** lưu ảnh nhị phân (`bytea`) trong bảng `meal_recipe_images` làm DB và bản sao lưu lớn dần (đã chặn trần 2 MB/ảnh, 40 ảnh và 10 MB/công thức, 500 công thức/người); cân nhắc chuyển sang object storage (S3/R2) khi số công thức tăng mạnh.
- **Migration 0026 phá hủy dữ liệu công thức cũ:** đã được người dùng xác nhận; cần chạy `db:migrate` (hoặc `drizzle-kit migrate`) trên DB dev/production trước khi dùng tính năng mới.

## Từ feat-0091 (Story 7.5, code review 2026-12-06)
- **Test tích hợp chiều prop của icon động:** chưa có test render `ThemeToggle` (`SunMoon showMoon={!dark}`), `PasswordField` (`EyeIcon off={visible}`), `WalletList`/`CategoryList` (`off={!isArchived}`), `NoteRowMenu` (`PinIcon off={pinned}`) để khóa chiều đúng. Rủi ro thấp vì icon `aria-hidden`, nghĩa nằm ở nhãn và `aria-pressed`; cần dựng test render component client.
- **Kiểm `EyeIcon`/`ProgressRing` trên iOS Safari thật:** con ngươi đã đổi sang `transform: scale()` (thay thuộc tính CSS `r`), chưa thử trên thiết bị iOS.

## Từ feat-0092 (Story 7.5, code review 2026-12-07)
- **Test DOM/e2e cho phản hồi tại chỗ:** chưa có test render `FeedbackSlot` (chỉ khe ưu tiên cao nhất hiện, khe trang giữ chỗ 36px, nổi lên khi khuất) và test luồng xóa ở `TodoRowMenu`/`TransactionRowMenu`/`NoteList`. Repo chưa có jsdom/testing-library; logic đã tách thành hàm thuần có Vitest (`feedback-store`, `saveLabelState`, `runRowRemoval`). Đã kiểm tay bằng Playwright.
- **Khe trong Sheet nằm dưới nút Lưu ở BillSheet, BudgetSheet:** hai Sheet này đặt nút submit trong thân form (không dùng `footer`), nên khe Sheet (đặt sau thân, trước footer) hiện dưới nút. Cân nhắc chuyển nút vào `footer` hoặc cho Sheet nhận vị trí khe.
- **Đọc trùng ở vài nơi tự có `aria-live`:** `BillList`/`BillPayHost` (`setLiveMessage`) và `HabitToday` (`announce`) vẫn tự đọc cùng nội dung với khe phản hồi (có từ thời toast).
- **Tên khóa i18n `*.toasts.*`, `common.offlineToast`:** giữ nguyên để không đổi hàng trăm chỗ gọi; đổi tên khi tiện.
- **Ghi chú mới/sửa trong NoteEditor chưa nháy thẻ khi quay về danh sách:** hiện chỉ nháy khi Hoàn tác xóa.

## Từ feat-0098 (Story 8.1, tự rà soát 2026-12-08)
- **`tests/db/search.test.ts` phụ thuộc thứ tự chạy (có từ trước):** chạy sau các test Thực đơn thì `db.delete(mealRecipes)` vướng khóa ngoại `meal_plan_items`, 5 ca lỗi. Chạy riêng đạt 5/5.
- **Chưa kiểm với Gemini thật:** chất lượng hiểu câu tiếng Việt và JSON schema mới chỉ kiểm bằng client giả (người dùng chọn).
- **Số tiền đọc theo cả câu, không theo từng mục:** AI gán nhầm số của mục này cho mục khác vẫn qua được bước kiểm; số đếm như "một tô" vẫn có thể được hiểu là 1.000đ nếu AI trả đúng số đó.
- **Hoàn tác Bản ghi thói quen chỉ trong 10 phút** (`undoHabitLogAction`): story 8.2 cần báo lỗi khi quá hạn.

## Từ feat-0099 (Story 8.2, tự rà soát 2026-12-08)
- **`.env` trỏ `DATABASE_URL` tới Neon:** `pnpm test:db` vì vậy tạo và xóa database `life_manager_test` trên máy chủ từ xa (chạy toàn bộ mất hơn 7 phút), không dùng Postgres trong Docker.
- **Câu báo "Đã ghi n mục" hiện hai lần** trong vài giây khi mở lại menu ngay sau khi gửi rồi đóng sớm (tiêu đề tóm tắt và khe phản hồi của sheet).
- **Chưa thử trên điện thoại thật:** bàn phím ảo che sheet và Enter của bộ gõ tiếng Việt mới kiểm trên trình duyệt máy tính.

## Từ feat-0100 (Story 8.3, tự rà soát 2026-12-08)
- **Chưa kiểm với micro thật** (người dùng chọn "Chỉ giả lập"): Chrome, Cốc Cốc, Safari iOS và Chrome Android chưa được thử; cần HTTPS hoặc localhost.
- **Ghép đoạn lặp của Chrome Android** (`joinHeard`) viết theo hành vi đã biết, chưa kiểm trên thiết bị.

## Từ feat-0101 (Story 8.4, 2026-12-08)
- **Cảnh báo hydration khi mở menu "+" quá sớm:** trang còn đang tải mà sheet đã mở thì Radix gắn `aria-hidden` trước khi React hydrate, dev server in cảnh báo (nút dùng được khi đang tải từ bug-0086). Test vẫn đạt.
- **`pnpm test:e2e` cần tắt dev server đang chạy của dự án:** Next chỉ cho một dev server mỗi thư mục.
- **`pnpm` trong PATH của máy này bị treo** khi gọi từ tiến trình con; cấu hình Playwright gọi Next bằng `node`, các lệnh khác dùng `/opt/homebrew/bin/pnpm`.
