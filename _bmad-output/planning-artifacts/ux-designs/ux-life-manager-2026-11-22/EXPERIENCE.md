---
name: Life Manager
type: experience-spine
status: draft
created: 2026-11-22
updated: 2026-12-08
---

# Life Manager — Experience Spine

> Phần "trông thế nào" nằm ở [DESIGN.md](DESIGN.md). Tài liệu này mô tả **cách hoạt động**: cấu trúc điều hướng, hành vi, trạng thái, tương tác, trợ năng và các luồng chính. Dự thảo để Kyle duyệt.

## Foundation

- **Hình thức:** website responsive, **thiết kế điện thoại trước** (375px), mở rộng lên tablet và desktop. Không PWA, không ngoại tuyến.
- **Hệ giao diện:** Tailwind CSS v4 + shadcn/ui; token màu và chữ lấy từ DESIGN.md.
- **Thao tác chính:** một tay, ngón cái. Mọi hành động thường dùng nằm trong nửa dưới màn hình (thanh tab dưới, nút "+", bottom sheet).
- **Ngôn ngữ:** tiếng Việt; ngày dạng "Chủ nhật, 22 tháng 11, 2026"; tiền VND `17,6tr` / `17.600.000đ`; tuần bắt đầu thứ Hai.

## Information Architecture

Các **Khu vực** (mỗi khu vực là một trang):

```
/                 Dashboard (Trang chủ)
/calendar         Lịch
/todo             To-do
/finance          Thu chi & hóa đơn   (tab: Tổng quan · Giao dịch · Ngân sách · Hóa đơn · Tiết kiệm)
/habits           Thói quen           (Hôm nay · Danh sách · Chi tiết · Kệ sách · Bài tập)
/meals            Thực đơn            (Tuần · Công thức · Đi chợ · Chi tiết công thức · Nấu cùng nhau)
/notes            Ghi chú             (Ghi chú · Câu nói hay)
/search           Tìm kiếm chung
/settings         Hồ sơ, giao diện, xuất dữ liệu
/login, /register
```

**Điều hướng điện thoại:** thanh đầu dính (logo, ngày ngắn, tìm kiếm, Sáng/Tối, avatar mở ngăn kéo gồm Thói quen, Thực đơn, Ghi chú, nhóm Tiện ích, Cài đặt, Đăng xuất), thanh tab dưới 4 mục cố định (Trang chủ, Lịch, To-do, Thu chi) + mục "Thêm" (/more) và nút "+" tròn nổi mở menu thêm nhanh.
**Điều hướng tablet (768–1023px):** thanh bên gọn cố định 72px (chỉ biểu tượng kèm tooltip), thanh trên có ngày và nút tìm kiếm, nút "+" tròn nổi.
**Điều hướng desktop (≥ 1024px):** thanh bên trái 240px thu gọn còn 72px (7 khu vực, nhóm Tiện ích, Cài đặt, nút Sáng/Tối, thẻ tài khoản có email và menu Đăng xuất); thanh trên có ngày, lối vào tìm kiếm và nút "Thêm nhanh".

**Liên hệ giữa khu vực** (điều hướng chéo có chủ đích):
- Mục lịch từ khu vực khác → chạm mở khu vực gốc (hóa đơn → Thu chi/Hóa đơn; bài tập → Thói quen/Bài tập; đi chợ → Thực đơn/Đi chợ).
- Việc gộp trong To-do hiện nhãn nguồn nhỏ ("Hóa đơn", "Học tập"); chạm vào phần chữ mở khu vực gốc, chạm hộp kiểm để tick.
- Thẻ tổng quan trên Dashboard → khu vực tương ứng.

## Voice and Tone

Thân thiện, ngắn gọn, xưng "bạn". Ví dụ: "Chào buổi trưa, Mai", "Chưa có việc nào hôm nay — thêm việc đầu tiên nhé", "Đã chi 35,2tr / 17,6tr". Lỗi nói rõ việc cần làm tiếp ("Không lưu được. Thử lại"), không đổ lỗi, không dùng mã lỗi. Không dùng ngôn ngữ ép buộc ("Bạn sắp mất chuỗi!").

## Component Patterns

- **Thêm/sửa nhanh:** bottom sheet trên điện thoại, hộp thoại giữa màn hình trên desktop. Ô đầu tiên tự lấy tiêu điểm; nút chính "Lưu" dính đáy; vuốt xuống hoặc "Hủy" để đóng, có hỏi lại nếu đã nhập dở.
- **Danh sách có hành động:** chạm vào hàng để mở chi tiết; hộp kiểm bên trái để tick; thao tác sửa/xóa ở menu "⋯" (vuốt ngang không phải cách duy nhất).
- **Chip lọc:** cuộn ngang, giữ lựa chọn khi chuyển tháng/ngày.
- **Chuyển kỳ (‹ Hôm nay ›):** dùng cho ngày (To-do), tháng (Lịch, Thu chi), tuần (Thực đơn).
- **Thanh tiến độ:** luôn kèm nhãn chữ ("5/13 việc đã xong") để không chỉ dựa vào màu.
- **Nhập tiền:** bàn phím số; hiển thị phân cách nghìn ngay khi gõ; chip gợi ý số tiền thường dùng.
- **Xóa:** xóa bằng hoàn tác (dòng phản hồi tại chỗ "Đã xóa · Hoàn tác" 6 giây, có vòng đếm ngược) thay vì hỏi xác nhận, trừ xóa nhiều dữ liệu cùng lúc (xóa Thói quen có lịch sử → hỏi xác nhận).

## State Patterns

| Trạng thái | Hành vi |
|---|---|
| Đang tải | Skeleton dựng theo giao diện đã tải xong (xem "Skeleton"); không spinner toàn trang. |
| Rỗng | Biểu tượng nhỏ + câu mời + nút hành động chính (ví dụ "Thêm việc đầu tiên"). Riêng hàng 4 thẻ chỉ số trên Dashboard ẩn thẻ chưa có dữ liệu sau khi tải xong (cả 4 rỗng thì ẩn hàng thẻ). Người dùng mới hoàn toàn chưa có dữ liệu (và không ở Phòng nào) thấy khối Hướng dẫn sử dụng (3 bước bắt đầu nhanh không nút CTA + accordion 6 khu vực) thay cho các khối dưới; khi có bất kỳ dữ liệu nào (kể cả xóa mềm) hoặc lỗi kiểm tra thì hiển thị trang chủ thường. |
| Lỗi tải | Khối lỗi ngay tại vị trí + nút "Thử lại"; phần còn lại của trang vẫn dùng được. |
| Lỗi lưu | Hoàn tác thay đổi lạc quan, báo lỗi tại chỗ (trong Sheet: nút Lưu thành "Thử lại" và dòng `role="alert"`, Sheet không đóng; ngoài Sheet: khe phản hồi dưới tiêu đề trang), giữ nguyên dữ liệu đã nhập trong biểu mẫu. |
| Mất mạng | Banner "Không có kết nối"; thao tác ghi bị chặn rõ ràng (v1 không ngoại tuyến). |
| Vượt ngân sách / quá hạn | Thanh/nhãn đổi `danger` kèm chữ ("Vượt 1,2tr"). |
| Chưa đăng nhập | Chuyển đến /login, sau khi đăng nhập quay lại trang đang muốn vào. |

### Skeleton

- Dựng theo giao diện đã tải xong: cùng bố cục, kích thước, khoảng cách và breakpoint, để không xê dịch khi dữ liệu tới.
- Số hàng, nội dung chưa biết trước: dựng theo trạng thái có dữ liệu điển hình với số hàng cố định.
- Phần tĩnh không cần chờ dữ liệu thì hiển thị thật.
- Mỗi tab hoặc view có bố cục khác nhau có skeleton riêng.
- Task đổi giao diện phải cập nhật skeleton trong cùng task.
- Kiểm: so ảnh lúc đang tải với lúc tải xong ở 390, 768, 1280px; khung bố cục và phần tĩnh không nhảy vị trí. Trạng thái rỗng và lỗi được miễn so ảnh.

## Interaction Primitives

- **Tick:** cập nhật lạc quan ngay, tiến độ nhích tức thì; thất bại thì hoàn lại + phản hồi lỗi tại chỗ.
- **Thêm nhanh "+":** menu 5 lựa chọn (Việc, Sự kiện, Giao dịch, Ghi nhận thói quen, Ghi chú) mở thẳng biểu mẫu; mặc định ngày = hôm nay hoặc ngày đang xem.
- **Ô nhập thông minh (phiên bản 3):** nằm trên cùng của menu "+", trên 5 lựa chọn; trên điện thoại không tự bật bàn phím khi mở menu. Người dùng tự bấm gửi (Enter hoặc nút gửi) → đang xử lý (khóa nút gửi) → **Tóm tắt kết quả** thay chỗ 5 lựa chọn: mỗi mục một dòng có loại, thông tin đã ghi và liên kết tới khu vực; có "Hoàn tác". Không có bước xác nhận. Mục chưa ghi nêu lý do và giữ đoạn đó trong ô; AI lỗi thì giữ nguyên câu.
- **Micro:** bấm để nói, bấm lần nữa để dừng; chữ hiện dần trong ô, nối vào chữ đã có, không tự gửi; trạng thái *đang nghe* (có nhãn chữ), *chưa cấp quyền*, *lỗi*; trình duyệt không hỗ trợ thì ẩn nút. Đóng sheet thì dừng nghe.
- **Trợ năng ô nhập:** nút micro có `aria-label` và `aria-pressed`; trạng thái nghe, xử lý và tóm tắt kết quả được đọc qua vùng `aria-live`.
- **Chọn ngày trên lịch (điện thoại):** chạm ô ngày → danh sách mục của ngày hiện ở nửa dưới màn hình; chạm "+" để thêm vào ngày đó.
- **Kéo thả (chỉ desktop và nơi cần):** sắp xếp Việc, gán công thức vào ô Thực đơn; trên điện thoại có cách thay thế bằng nút "Chọn công thức".
- **Tự lưu Ghi chú:** lưu sau 800ms ngừng gõ, hiện "Đã lưu" nhỏ.
- **Pull-to-refresh** không bắt buộc; dữ liệu tự làm mới khi quay lại trang.

## Accessibility Floor

- Tương phản chữ ≥ 4.5:1 (AA) ở cả hai chế độ sáng/tối; trạng thái không chỉ biểu thị bằng màu.
- Vùng chạm ≥ 36×36px dưới 640px và ≥ 44×44px từ 640px (quy ước `feat-0077`); khoảng cách giữa các vùng chạm ≥ 8px (ngoại lệ: các mục trong tabs và lưới của nhóm chọn một cách nhau 4px, xem DESIGN.md "Nhóm chọn một").
- Mọi chức năng dùng được bằng bàn phím: lưới lịch di chuyển bằng phím mũi tên, Enter mở ngày; hộp kiểm bằng Space.
- Nhãn `aria-label` cho nút chỉ có biểu tượng; thanh tiến độ có `role="progressbar"` + giá trị.
- Tôn trọng `prefers-reduced-motion` (tắt toàn bộ fade, stagger, vạch trượt `layoutId` và vẽ biểu đồ/đồng hồ) và cỡ chữ hệ thống; bố cục không vỡ khi chữ to 200%.
- Bottom sheet giữ tiêu điểm trong sheet, đóng bằng Esc, trả tiêu điểm về nút mở.

## Responsive & Platform

| Thành phần | Điện thoại | Tablet | Desktop |
|---|---|---|---|
| Điều hướng | Thanh đầu + ngăn kéo tài khoản + Tab bar dưới + "+" tròn nổi | Thanh bên gọn 72px + thanh trên + "+" tròn nổi | Thanh bên 240↔72px + thanh trên có "Thêm nhanh" |
| Thẻ tổng quan | Lưới 2×2 (ẩn thẻ rỗng) | Lưới 2×2 (ẩn thẻ rỗng) | 4 thẻ một hàng (tự co khi ẩn thẻ rỗng) |
| Dashboard | Ảnh theo buổi → Lời chào & tóm tắt → Thẻ → Tab (Hôm nay: To-do + Thực đơn tối · Thu chi: Đồng hồ + Biểu đồ · Lịch tháng) | Lời chào + ảnh → Thẻ → Biểu đồ & Ngân sách (1 cột) → To-do + Thực đơn tối → Lịch tháng | Lời chào + ảnh → Thẻ → Biểu đồ (8/12) + Đồng hồ (4/12) → Lịch (7/12) + To-do & Thực đơn tối (5/12) |
| Lịch | Lưới tháng chấm màu + danh sách ngày bên dưới | Lưới tháng nhãn ngắn | Lưới tháng nhãn đầy đủ |
| Biểu mẫu | Bottom sheet | Bottom sheet/hộp thoại | Hộp thoại |
| Thực đơn tuần | Chọn ngày (dải 7 ngày), danh sách bữa trưa, tối, phụ; mỗi bữa nhiều món | Lưới 7 ngày cuộn ngang | Lưới 7 ngày |

## Inspiration & Anti-patterns

**Tham chiếu:** dashboard Notion trong `docs/tham-khao/dashboard.webp` (thẻ pastel, lịch tháng, To-do bên phải).
**Tránh:** menu ẩn sau hamburger cho điều hướng chính trên điện thoại; bảng dữ liệu rộng buộc cuộn ngang; popup chào mừng/quảng cáo; streak gây áp lực.

## Key Flows

### Flow 1 — Buổi sáng của Mai (UJ-1)
Mai mở trang chủ trên iPhone. Thấy "Chào buổi sáng, Mai" và ngày. Ngay dưới, To-do hôm nay: "2/9 việc đã xong". Cô chạm hộp kiểm "Skincare tối" ở dưới để lướt xem, rồi tick "Ôn tài liệu" — thanh tiến độ nhích lên 3/9 ngay lập tức. Lướt xuống thấy thẻ Thu chi "Đã chi 4,2tr / 12tr", thẻ Thói quen "0,5/10 giờ tuần này". Chạm thẻ Thói quen để vào trang đó.
**Cao trào:** tick và thấy tiến độ đổi tức thì. **Biên:** tài khoản mới → các thẻ hiện "Chưa có dữ liệu" kèm nút thêm.

### Flow 2 — Trả hóa đơn (UJ-2)
Trong To-do hôm nay có "Hóa đơn tiền điện · 650.000đ" gắn nhãn "Hóa đơn". Mai trả qua ứng dụng ngân hàng, quay lại tick hộp kiểm. Hiện bottom sheet "Ghi giao dịch chi 650.000đ vào Điện nước?" với nút "Ghi" và "Bỏ qua". Mai chạm "Ghi". Toast "Đã trả · hạn kế tiếp 05/12".
**Cao trào:** một lần tick xử lý cả To-do, Hóa đơn và Giao dịch. **Biên:** chọn "Bỏ qua" → chỉ đánh dấu đã trả.

### Flow 3 — Ghi nhanh một khoản chi (SM-2)
Từ bất kỳ trang, chạm "+" → "Giao dịch". Bàn phím số mở sẵn, gõ "45000", chọn chip danh mục "Ăn uống", nút "Lưu". Tổng ≤ 3 thao tác.
Cách khác (phiên bản 3): chạm "+" → bấm micro, nói "ăn trưa 45 nghìn" → dừng → gửi; khoản chi được ghi ngay.

### Flow 4 — Học 30 phút (UJ-3)
Thói quen → "Hôm nay" → hàng "Học tập · 0,5/10 giờ" → chạm "+30 phút". Thanh tiến độ tuần và chuỗi ngày cập nhật; Việc "Học tập" trong To-do tự đánh dấu xong.

### Flow 5 — Thực đơn và đi chợ (UJ-4)
Thực đơn → Công thức → "Chưa biết nấu gì?" → mô tả mục tiêu và nguyên liệu (màn hình ghi rõ dữ liệu sẽ gửi cho AI) → chọn một tên món → tự tìm công thức, dán link → kiểm tra bản nháp → Lưu. Sang Tuần → chọn phương án Đơn giản hoặc Phức tạp, số người, khuôn bữa, ngày bận → chạm ô "Tối thứ Ba" → "Chọn công thức" (thêm được nhiều món) hoặc nhờ AI lập bản nháp → chỉnh → "Duyệt thực đơn". Tab Đi chợ hiện nguyên liệu chính đã gộp. Trong phòng Nấu cùng nhau, Mai bấm "Để mình mua" rồi "Đã mua"; người cùng phòng thấy tên Mai khi tải lại. Thẻ Dashboard "đi chợ 6/22 món".
**Cao trào:** hai người đi chợ mà không mua trùng. **Biên:** link lỗi → gửi ảnh, HTML, Markdown hoặc văn bản; AI lỗi hoặc hết lượt → giữ dữ liệu đã nhập, cho thử lại hoặc làm tay; calo lệch khoảng tham khảo → chỉ ghi chú; không còn món sau khi lọc dị ứng, kiêng ăn → mời tạo Công thức; mất mạng → chặn ghi.
