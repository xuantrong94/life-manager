---
title: Life Manager
status: draft
created: 2026-11-22
updated: 2026-12-08
---

# PRD: Life Manager
*Tên làm việc — xác nhận sau.*

## 0. Mục đích tài liệu
PRD này dành cho PM, người duyệt (Kyle) và các workflow BMAD phía sau (UX, kiến trúc, epic/story). Cấu trúc: Từ điển thuật ngữ → các tính năng, mỗi tính năng có các FR đánh số toàn cục → NFR → phạm vi MVP → thước đo → câu hỏi mở. Đầu vào: [brief](../../briefs/brief-life-manager-2026-11-22/brief.md) và ảnh tham chiếu `docs/tham-khao/dashboard.webp`. Thiết kế giao diện và hành vi nằm ở [DESIGN.md](../../ux-designs/ux-life-manager-2026-11-22/DESIGN.md) và [EXPERIENCE.md](../../ux-designs/ux-life-manager-2026-11-22/EXPERIENCE.md); PRD này không nhắc lại.

## 1. Tầm nhìn
Life Manager là website tiếng Việt gom quản lý đời sống cá nhân vào một dashboard pastel: lịch, việc cần làm, thu chi và hóa đơn, thói quen (học tập, đọc sách), thực đơn, ghi chú. Các trang liên thông: một hóa đơn đến hạn tự xuất hiện trên Lịch và trong To-do; tick xong ở To-do thì hóa đơn được đánh dấu đã trả.

Giá trị với người dùng: mở một nơi, biết ngay hôm nay phải làm gì, chi bao nhiêu, học/đọc đến đâu, ăn gì — và thao tác nhanh bằng một tay trên điện thoại.

## 2. Người dùng mục tiêu

### 2.1 Jobs To Be Done
- Khi bắt đầu ngày, tôi muốn thấy mọi việc, hóa đơn, thói quen của hôm nay ở một chỗ để không bỏ sót.
- Khi vừa chi tiền, tôi muốn ghi lại trong vài giây để cuối tháng biết mình chi bao nhiêu so với ngân sách.
- Khi muốn duy trì thói quen học/đọc, tôi muốn thấy tiến độ tuần/năm và chuỗi ngày để có động lực.
- Khi lên kế hoạch ăn, tôi muốn lập thực đơn tuần hợp quỹ thời gian và nhận ngay danh sách đi chợ.
- Khi chưa biết nấu gì, tôi muốn được gợi ý tên món theo mục tiêu và nguyên liệu, rồi lưu công thức từ nguồn tôi chọn.
- Khi nấu ăn chung, tôi muốn cùng xem thực đơn và chia nhau đi chợ mà không mua trùng.
- Khi nảy ra ý tưởng, tôi muốn ghi nhanh mà không rời trang đang xem.

### 2.2 Không phải người dùng (v1)
Nhóm/gia đình dùng chung dữ liệu ngoài Thực đơn (Thực đơn chia sẻ qua phòng Nấu cùng nhau, FR-48); doanh nghiệp; người cần ứng dụng ngoại tuyến hoàn toàn.

### 2.3 Hành trình người dùng chính
Persona: **Mai**, 26 tuổi, nhân viên văn phòng, dùng điện thoại là chính, muốn quản lý tiền và thói quen đọc/học.

- **UJ-1. Mai xem ngày của mình lúc sáng.**
  - **Bối cảnh:** vừa thức dậy, đã đăng nhập từ trước, mở trang chủ trên điện thoại.
  - **Đường đi:** thấy lời chào + ngày; khối To-do hôm nay ("5/13 việc đã xong"); lướt thẻ tổng quan (chi tháng, giờ học tuần, bữa tối); chạm một việc để tick.
  - **Cao trào:** thanh tiến độ To-do nhích lên ngay khi tick.
  - **Kết quả:** biết rõ hôm nay làm gì mà không mở trang nào khác.
  - **Trường hợp biên:** chưa có dữ liệu nào → thẻ hiện trạng thái rỗng kèm nút "Thêm đầu tiên".

- **UJ-2. Mai trả hóa đơn tiền điện.**
  - **Bối cảnh:** hóa đơn định kỳ hằng tháng đã tạo từ trước, hôm nay đến hạn.
  - **Đường đi:** thấy việc "Hóa đơn tiền điện" trong To-do hôm nay (và trên Lịch); trả tiền ngoài app; tick việc.
  - **Cao trào:** hóa đơn chuyển "đã trả", app đề nghị ghi giao dịch chi tương ứng, Mai đồng ý.
  - **Kết quả:** giao dịch chi xuất hiện trong tháng; hạn kế tiếp tự đặt sang tháng sau.
  - **Trường hợp biên:** Mai trả trễ → hóa đơn hiện "quá hạn" ở Thu chi cho đến khi tick.

- **UJ-3. Mai ghi 30 phút học buổi tối.**
  - **Đường đi:** mở trang Thói quen → thói quen "Học tập" → "+30 phút".
  - **Cao trào:** thanh "x/10 giờ tuần này" và chuỗi ngày cập nhật; thẻ trên dashboard đổi theo.
  - **Kết quả:** việc "Học tập" của hôm nay được đánh dấu xong trong To-do.

- **UJ-4. Mai và bạn cùng phòng nấu ăn chung.**
  - **Đường đi:** mỗi người nhập mức calo khuyến nghị hoặc để app tính → xin gợi ý tên món → tìm công thức, dán link, kiểm tra rồi lưu → vào phòng Nấu cùng nhau, lập thực đơn tuần (Đơn giản hoặc Phức tạp) từ Công thức đã lưu → chỉnh và duyệt → mở tab Đi chợ.
  - **Cao trào:** danh sách nguyên liệu chính đã gộp; một người bấm "Để mình mua", người kia thấy ngay khi tải lại nên không mua trùng.
  - **Trường hợp biên:** link không đọc được → gửi ảnh, HTML, Markdown hoặc văn bản; không còn công thức phù hợp sau khi lọc dị ứng, kiêng ăn → quay lại bước tạo Công thức.

- **UJ-5. Mai đọc xong một cuốn sách.**
  - **Đường đi:** vào Thói quen → Đọc sách → kệ sách → cuốn đang đọc → cập nhật trang; thêm ghi chép; đánh dấu đã đọc.
  - **Cao trào:** thẻ dashboard "n/24 cuốn năm 2026" tăng 1.

- **UJ-6. Mai ghi nhanh một ý tưởng.**
  - **Đường đi:** từ bất kỳ trang, chạm nút "+" → "Ghi chú" → gõ → đóng.
  - **Kết quả:** ghi chú tự lưu, tìm được ở Ghi chú.

## 3. Từ điển thuật ngữ
*Mọi tài liệu và code dùng đúng các thuật ngữ này, không dùng từ đồng nghĩa.*

- **Người dùng** — chủ một tài khoản; sở hữu dữ liệu của mình. Dữ liệu mặc định riêng tư; ngoại lệ duy nhất là Công thức (dùng chung) và dữ liệu của phòng Nấu cùng nhau (FR-2).
- **Khu vực** — một trang chính của website: Dashboard, Lịch, To-do, Thu chi, Thói quen, Thực đơn, Ghi chú.
- **Thẻ tổng quan** — ô pastel trên Dashboard tóm tắt một khu vực; chạm để mở khu vực đó.
- **Sự kiện** — mục trên Lịch do người dùng tạo (có giờ bắt đầu/kết thúc hoặc cả ngày, có thể lặp).
- **Mục lịch** — bất cứ thứ gì hiển thị trên Lịch: Sự kiện, Hóa đơn đến hạn, Hạn bài tập, Buổi đi chợ.
- **Việc** — một mục trong To-do (có hạn, thời lượng dự kiến, trạng thái xong).
- **Việc gộp** — Việc hiển thị trong To-do nhưng thuộc khu vực khác (hóa đơn đến hạn, thói quen hôm nay); tick sẽ cập nhật khu vực gốc.
- **Giao dịch** — một khoản thu hoặc chi, số tiền VND nguyên.
- **Danh mục** — nhóm phân loại Giao dịch (Ăn uống, Đi lại, Lương…).
- **Ví** — nơi giữ tiền (tiền mặt, tài khoản ngân hàng).
- **Ngân sách** — hạn mức chi của một tháng (tổng, hoặc theo Danh mục).
- **Hóa đơn** — khoản phải trả định kỳ (tuần/tháng/năm) với ngày đến hạn kế tiếp.
- **Mục tiêu tiết kiệm** — số tiền muốn tích lũy, có hạn tùy chọn.
- **Thói quen** — hành vi người dùng muốn duy trì, có kiểu theo dõi, kỳ và mục tiêu.
- **Kiểu theo dõi** — `check` (làm/chưa), `duration` (số phút), `count` (số lần/trang), `progress` (hoàn thành các mục).
- **Kỳ** — ngày, tuần, tháng hoặc năm; tuần bắt đầu thứ Hai.
- **Bản ghi** — một lần ghi nhận của Thói quen (ngày, giá trị, ghi chú).
- **Chuỗi ngày** — số ngày liên tiếp đạt mục tiêu của kỳ ngày.
- **Mẫu thói quen** — Thói quen dựng sẵn: *Học tập* (mặc định 10 giờ/tuần) và *Đọc sách* (mặc định 24 cuốn/năm).
- **Mục theo dõi** — phần tử con của Thói quen: Bài tập (Học tập) hoặc Cuốn sách (Đọc sách).
- **Ghi chép** — nội dung người dùng viết khi học/đọc, gắn với Thói quen hoặc Mục theo dõi.
- **Món ăn** — tên của món; **Công thức** — phần chi tiết của Món ăn (số suất, nguyên liệu, cách làm, thời gian). Công thức dùng chung cho mọi Người dùng.
- **Nguyên liệu chính / Gia vị** — mỗi nguyên liệu trong Công thức thuộc một trong hai loại; Danh sách đi chợ chỉ tự sinh nguyên liệu chính. Lượng có thể là "vừa đủ" (không kèm số).
- **Thực đơn** — kế hoạch bữa ăn theo tuần, theo ngày và bữa (trưa/tối/phụ; không có bữa sáng); một bữa chứa nhiều Công thức. Thuộc cá nhân hoặc một Phòng.
- **Danh sách đi chợ** — nguyên liệu cần mua của một tuần, sinh từ Thực đơn đã duyệt, có thể sửa tay.
- **Phòng (Nấu cùng nhau)** — nhóm Người dùng cùng dùng Thực đơn và Danh sách đi chợ; có một chủ phòng.
- **Mức calo khuyến nghị** — năng lượng một ngày của một người lớn, tự nhập hoặc do app tính; chỉ để tham khảo.
- **Ghi chú** — văn bản markdown của người dùng, có thể ghim và gắn thẻ.
- **Câu nói hay** — một câu trích dẫn được lưu, có thể đánh dấu yêu thích.
- **Ô nhập thông minh** — một ô ở đầu menu Thêm nhanh nhận một câu tiếng Việt (gõ hoặc nói); khi Người dùng bấm gửi, app hiểu câu thành một hay nhiều thao tác thêm dữ liệu và ghi ngay.
- **Tóm tắt kết quả** — danh sách những gì vừa được ghi (và chưa ghi được) sau một lần gửi, có liên kết tới Khu vực tương ứng và nút "Hoàn tác".

## 4. Tính năng

### 4.1 Tài khoản
**Mô tả:** Website nhiều người dùng, đăng nhập bằng email và mật khẩu. Dữ liệu mặc định thuộc về đúng một Người dùng; ngoại lệ khai ở FR-2.

#### FR-1: Đăng ký và đăng nhập
Người dùng có thể đăng ký, đăng nhập và đăng xuất bằng email + mật khẩu.

**Hệ quả (kiểm thử được):**
- Mật khẩu được băm, không lưu dạng rõ.
- Chưa đăng nhập mà vào bất kỳ Khu vực nào thì bị chuyển đến trang đăng nhập.
- Đăng nhập sai báo lỗi rõ ràng, không tiết lộ email có tồn tại hay không.

#### FR-2: Cách ly dữ liệu
Người dùng chỉ đọc/ghi được dữ liệu của chính mình, trừ hai loại được khai rõ: **dùng chung** (Công thức: mọi người đã đăng nhập đọc được, chỉ người tạo sửa) và **chia sẻ trong Phòng** (Thực đơn và Danh sách đi chợ của Phòng, mức calo khuyến nghị của thành viên). Mọi loại khác là **riêng tư**.

**Hệ quả:**
- Với hai tài khoản A và B không cùng phòng, không truy vấn hay đường dẫn nào của A trả về bản ghi riêng tư hoặc của phòng của B (kể cả khi đoán id).
- B không sửa, xóa được Công thức do A tạo.
- Người đã rời phòng hoặc bị xóa khỏi phòng mất quyền đọc/ghi dữ liệu của phòng ngay lập tức; toàn bộ dữ liệu của phòng ở lại trong phòng (đã chốt ở FR-48).
- Dữ liệu sức khỏe (chiều cao, cân nặng, tuổi, giới tính, mức vận động, dị ứng, kiêng ăn) không chia sẻ với ai trong app.

#### FR-3: Hồ sơ và cài đặt
Người dùng có thể đổi tên hiển thị, múi giờ (mặc định Asia/Ho_Chi_Minh) và giao diện sáng/tối.

### 4.2 Dashboard
**Mô tả:** Trang chủ gồm lời chào, các Thẻ tổng quan, khối To-do hôm nay và khối Lịch tháng. Thực hiện UJ-1.

#### FR-4: Lời chào và ngày
Hiển thị lời chào theo giờ trong ngày kèm tên người dùng ("Chào buổi sáng, Lan" — 5 mốc giờ: 5–11 sáng, 11–14 trưa, 14–18 chiều, 18–22 tối, còn lại khuya, theo múi giờ người dùng) và ngày đầy đủ bằng tiếng Việt ("Chủ nhật, 22 tháng 11, 2026"). Khung trang chủ hỗ trợ 3 cỡ màn (điện thoại xếp dọc, tablet 2 cột, desktop Lịch trái + To-do phải) cùng khung chờ và khối lỗi độc lập có "Thử lại" cho từng khối.

#### FR-5: Thẻ tổng quan
Hàng 4 thẻ chỉ số pastel ở đầu Dashboard (cùng thẻ Thực đơn cũ đặt dưới cho đến Story 7.4):
- **Thu chi tháng này** (`card-green`): tổng chi tháng hiện tại + thanh tiến độ và dòng "Còn X" / "Vượt X" (chưa đặt ngân sách thì hiện "Chi tháng này", không thanh); chạm mở `/finance`.
- **Việc hôm nay** (`card-blue`): số việc đã xong / tổng (gồm cả hóa đơn gộp) + thanh tiến độ và dòng "Còn n việc"; chạm mở `/todo`.
- **Học tập** (`card-purple`): tiến độ kỳ hiện tại của thói quen mẫu Học tập đầu tiên + thanh tiến độ; chạm mở `/habits/<id>`.
- **Đọc sách & Nhắc** (`card-orange`): tiến độ kỳ hiện tại của thói quen mẫu Đọc sách đầu tiên và số hóa đơn quá hạn hoặc đến hạn trong 7 ngày; chỉ có hóa đơn thì chạm mở `/finance?tab=bills`, có thói quen Đọc sách thì mở `/habits/<id>`.

**Hệ quả:**
- Chạm Thẻ mở Khu vực tương ứng.
- **Ẩn thẻ rỗng (cập nhật 2026-12-02, feat-0061):** trong 4 thẻ chỉ số, thẻ chưa có dữ liệu được ẩn sau khi tải xong; nếu cả 4 thẻ đều rỗng thì ẩn cả hàng thẻ (hướng dẫn người mới làm ở Story 7.6). Thẻ lỗi hiển thị khung lỗi kèm nút "Thử lại" riêng. Thẻ Thực đơn cũ giữ nguyên hành vi cho đến Story 7.4.

#### FR-6: Khối To-do hôm nay trên Dashboard
Hiển thị tối đa 8 Việc của hôm nay (kể cả Việc gộp), tiến độ "x/y việc đã xong" kèm thanh tiến độ `role="progressbar"`, cho phép tick lạc quan ngay tại Dashboard (≤ 100ms), phần còn lại liên kết "Xem tất cả" sang `/todo`; khi rỗng mời thêm Việc đầu tiên.

#### FR-7: Khối Lịch tháng trên Dashboard
Hiển thị lưới lịch tháng hiện tại thu gọn 42 ô với chấm màu theo loại Mục lịch (Sự kiện, Hóa đơn), ô hôm nay được nhấn; chạm một ngày mở `/calendar?date=YYYY-MM-DD` (không chuyển tháng tại Dashboard). Khối có khung chờ và khung lỗi độc lập kèm nút "Thử lại".

### 4.3 Lịch
**Mô tả:** Lịch tháng/tuần, tổng hợp Sự kiện và Mục lịch của các Khu vực khác.

#### FR-8: Xem tháng và tuần
Có chế độ xem tháng (mặc định) và tuần; nút "Hôm nay"; chuyển tháng/tuần trước–sau; ngày hôm nay được đánh dấu.

#### FR-9: Tạo, sửa, xóa Sự kiện
Người dùng tạo Sự kiện với tiêu đề, giờ (hoặc cả ngày), màu, ghi chú; sửa và xóa.

#### FR-10: Sự kiện lặp
Sự kiện có thể lặp: không / hằng ngày / tuần / tháng / năm, có ngày kết thúc lặp tùy chọn.
**Hệ quả:** sửa một lần lặp không làm mất các lần khác (v1: sửa toàn bộ chuỗi, ghi rõ trong giao diện).

#### FR-11: Mục lịch từ Khu vực khác
Lịch hiển thị Hóa đơn đến hạn, Hạn bài tập, Buổi đi chợ như Mục lịch chỉ đọc; chạm để mở Khu vực gốc.
- **Ghi chú (2026-12-02, feat-0054):** Danh sách đi chợ sinh theo khoảng ngày không gắn ngày Buổi đi chợ ở v1; phần Buổi đi chợ trên Lịch (`listCalendarItems@meals`) hoãn sang việc để sau.

#### FR-12: Lọc theo loại
Người dùng bật/tắt từng loại Mục lịch bằng chip lọc; lựa chọn được giữ khi chuyển tháng.

### 4.4 To-do
**Mô tả:** Danh sách Việc theo ngày, kèm Việc gộp từ Khu vực khác. Thực hiện UJ-1, UJ-2, UJ-3.

#### FR-13: Tạo, sửa, xóa Việc
Việc có tiêu đề, ngày, giờ tùy chọn, thời lượng dự kiến tùy chọn, thẻ (ví dụ Routine).

#### FR-14: Tick hoàn thành và tiến độ
Tick/bỏ tick một Việc; tiến độ "x/y" cập nhật ngay (cập nhật lạc quan, hoàn tác nếu lưu lỗi).

#### FR-15: Chuyển ngày và lọc
Chuyển ngày bằng ‹ Hôm nay ›; trang đầy đủ lọc Hôm nay / Sắp tới / Quá hạn / Đã xong; sắp xếp thủ công.

#### FR-16: Việc gộp
To-do hôm nay gồm Hóa đơn đến hạn hôm nay (và trễ hạn chưa trả) và Thói quen cần làm hôm nay. Tick Việc gộp cập nhật khu vực gốc (đánh dấu Hóa đơn đã trả; ghi Bản ghi cho Thói quen).

#### FR-17: Việc lặp (Routine)
Việc có thể lặp hằng ngày/tuần; mỗi ngày là một lần hoàn thành độc lập.

### 4.5 Thu chi và hóa đơn
**Mô tả:** Quản lý tiền cá nhân. Thực hiện UJ-2.

#### FR-18: Giao dịch
Tạo, sửa, xóa Giao dịch thu/chi: số tiền (VND nguyên), Danh mục, Ví, ngày, ghi chú. Ghi nhanh ≤ 3 thao tác.
**Hệ quả:** số tiền không bao giờ là số thực; nhập bằng bàn phím số.

#### FR-19: Danh mục và Ví
Có bộ Danh mục mặc định; người dùng thêm/sửa/ẩn Danh mục và Ví.

#### FR-20: Ngân sách tháng
Đặt Ngân sách cho tháng (tổng và/hoặc theo Danh mục); hiển thị đã chi / hạn mức; chuyển trạng thái cảnh báo khi vượt.

#### FR-21: Tổng quan tháng
Hiển thị tổng thu, tổng chi, còn lại của tháng chọn; lọc Giao dịch theo tháng, Danh mục, Ví.

#### FR-22: Hóa đơn định kỳ
Tạo Hóa đơn với tên, số tiền, chu kỳ (tuần/tháng/năm), ngày đến hạn kế tiếp. Danh sách chia Sắp đến hạn / Quá hạn / Đã trả.

#### FR-23: Trả hóa đơn
Đánh dấu Hóa đơn đã trả ghi lại lần trả, tùy chọn tạo Giao dịch chi tương ứng, và dời hạn sang kỳ kế tiếp. Có thể thực hiện từ To-do (FR-16).

#### FR-24: Mục tiêu tiết kiệm
Tạo Mục tiêu tiết kiệm (tên, số tiền đích, hạn tùy chọn); cập nhật số đã tích lũy; hiển thị tiến độ.

#### FR-25: Định dạng tiền
Hiển thị tiền VND đầy đủ ("17.600.000đ") hoặc rút gọn ("17,6tr") tùy ngữ cảnh, nhất quán toàn website.

### 4.6 Thói quen (gộp Học tập + Đọc sách)
**Mô tả:** Một khung Thói quen chung; Học tập và Đọc sách là Mẫu thói quen. Thực hiện UJ-3, UJ-5.

#### FR-26: Tạo Thói quen tùy chỉnh
Tạo Thói quen với tên, Kiểu theo dõi, Kỳ, mục tiêu, đơn vị, màu — không cần sửa code.

#### FR-27: Ghi nhận nhanh
Thêm Bản ghi từ danh sách Hôm nay (chạm để check, hoặc +15/+30 phút, +1 lần), kèm ghi chú tùy chọn.

#### FR-28: Tiến độ kỳ và Chuỗi ngày
Hiển thị tiến độ trong Kỳ hiện tại, Chuỗi ngày hiện tại và dài nhất (tuần bắt đầu thứ Hai, theo múi giờ người dùng).

#### FR-29: Biểu đồ nhiệt
Chi tiết Thói quen có biểu đồ nhiệt 12 tuần gần nhất.

#### FR-30: Mẫu Học tập
Có sẵn Mẫu Học tập (Kiểu `duration`, mặc định 10 giờ/tuần) và danh sách Bài tập (tên, hạn, trạng thái cần làm/đang làm/xong). Hạn Bài tập hiện trên Lịch.

#### FR-31: Mẫu Đọc sách
Có sẵn Mẫu Đọc sách (Kiểu `progress`, mặc định 24 cuốn/năm) với kệ sách Đang đọc / Muốn đọc / Đã đọc; mỗi Cuốn sách có tác giả, tổng số trang, số trang đã đọc, đánh giá.
**Hệ quả:** đánh dấu một cuốn Đã đọc tăng số đếm mục tiêu năm.

#### FR-32: Ghi chép khi học và đọc
Thêm Ghi chép cho Thói quen hoặc cho một Mục theo dõi (Bài tập/Cuốn sách), xem lại theo thời gian.

#### FR-33: Lưu trữ Thói quen
Lưu trữ (ẩn) Thói quen không còn dùng mà vẫn giữ lịch sử.

### 4.7 Thực đơn
**Mô tả:** Công thức dùng chung, thực đơn tuần, danh sách đi chợ và nấu cùng nhau. Tạo Công thức và lập Thực đơn tuần là hai việc tách biệt. Thực hiện UJ-4. FR-43…48 được thêm ngày 2026-11-30; thứ tự làm và điểm chờ quyết ở `epics.md`.

#### FR-34: Công thức
Tạo, xem, sửa, xóa Công thức: tên Món ăn, số suất, nguyên liệu (tên, số lượng, đơn vị; loại chính hoặc gia vị), cách làm, thời gian nấu, thời gian đứng bếp, mức Nhanh/Vừa/Cầu kỳ, loại món, nhãn "Để dành được" hoặc "Nên ăn ngay", thẻ. Có trang chi tiết riêng và lọc theo thẻ.

**Hệ quả:**
- Lượng "vừa đủ" (không số) được chấp nhận, kể cả khi người dùng nhập tay.
- Mọi người đã đăng nhập xem được; chỉ người tạo sửa; người khác tạo bản sao.
- Công thức đang nằm trong một Thực đơn thì chỉ ẩn khỏi thư viện, không xóa hẳn.
- Công thức trùng link nguồn bị phát hiện trước khi lưu; có cách ẩn nội dung sai hoặc rác.
- Công thức không đổi theo số người; app nhân lượng khi lập Thực đơn. Số suất lấy theo nguồn; nguồn không ghi thì người dùng nhập khi lưu.
- **Quyết định (2026-12-03, feat-0076):** Cách làm lưu theo từng bước có cấu trúc (`title`, `text`, `imageIds`) kèm ảnh đại diện (`thumbnail_image_id`); người dùng thêm, sửa, xóa (có Hoàn tác) và đổi thứ tự bước bằng nút lên/xuống; không tải ảnh từ máy, ảnh chỉ lấy từ link công thức.

#### FR-35: Thực đơn tuần
Lập Thực đơn tuần từ Công thức đã lưu, theo hai phương án:
- **Phức tạp:** nấu bữa nào ăn xong bữa đó.
- **Đơn giản:** bữa trưa và tối dùng chung món, nấu một lần. Chọn **nấu tối** (ăn tối hôm đó và trưa hôm sau) hoặc **nấu sáng** (ăn trưa và tối cùng ngày). Cuối tuần mặc định như Phức tạp, đổi được. Món "Nên ăn ngay" (canh rau lá, rau xào, món cần giòn) chỉ xếp vào bữa ăn ngay sau khi nấu; app gợi ý rau "Để dành được" cho hộp trưa.

**Hệ quả:**
- Nhãn "Để dành được" hoặc "Nên ăn ngay" chỉ để xếp món, không bảo đảm an toàn; lời khuyên bảo quản phải kiểm nguồn trước khi đưa vào app.
- Một bữa chứa nhiều Công thức, theo khuôn bữa (ví dụ mặn + canh + cơm, hoặc một món). Không có văn bản tự do, không có bữa sáng.
- Người dùng nhập số người; số suất mỗi lần nấu chỉnh được (phương án Đơn giản: số người × số bữa dùng chung).
- Thứ Hai–Sáu ưu tiên món Nhanh, cuối tuần cho phép Cầu kỳ; người dùng đổi được ngày bận hoặc rảnh.
- Tránh trùng món trong tuần; món kèm cơ bản (cơm) được lặp, cặp bữa dùng chung không tính là trùng. Không đủ món thì báo chỗ phải lặp và mời thêm Công thức.
- Chỉ sau khi lọc dị ứng, kiêng ăn mà không còn món nào mới yêu cầu quay lại bước tạo Công thức.
- Thực đơn có trạng thái nháp và đã duyệt; xem được hôm nay và cả tuần.
- **Quyết định (2026-12-02):** phương án Đơn giản nấu tối không nối tối Chủ nhật sang trưa Thứ Hai tuần sau (trưa Thứ Hai tự nấu); bữa phụ chỉ xếp tay, không tự đề xuất.

#### FR-36: Danh sách đi chợ
Sinh từ Thực đơn đã duyệt: nhân lượng theo (số suất cần nấu ÷ số suất của Công thức), gộp theo tên và đơn vị; cho sửa tay, thêm, xóa, tick đã mua; Buổi đi chợ hiện trên Lịch.

**Hệ quả:**
- Chỉ tự sinh nguyên liệu chính; gia vị không vào danh sách (vẫn thêm tay được).
- Nguyên liệu chính "vừa đủ" hiện tên, không có số. Đơn vị đếm làm tròn lên. Khác đơn vị mà không đổi được thì để riêng.
- Sửa Thực đơn sau khi duyệt thì duyệt lại; mục đã mua và thêm tay được giữ, phần còn thiếu được hiện.
- **Quyết định (2026-12-02, feat-0054):** sinh danh sách theo khoảng ngày chọn (tối đa 14 ngày, tối đa 10 danh sách) chỉ từ các tuần đã duyệt; gộp g↔kg, ml↔l và tên bỏ dấu; phân 6 nhóm thực phẩm có icon SVG; không có ngày Buổi đi chợ trên Lịch ở v1; cập nhật bằng nút "Cập nhật từ thực đơn" và hỏi trước khi xóa dòng không còn; có nút Sao chép dạng chữ.

#### FR-43: Lấy Công thức từ link hoặc tệp
Người dùng dán link; app lấy thông tin thành bản nháp Công thức. Link lỗi thì nhận ảnh, HTML, Markdown hoặc văn bản.

**Hệ quả:**
- Người dùng kiểm tra bản nháp rồi mới lưu; link nguồn được giữ.
- HTML tải lên không được chạy hay hiển thị nguyên trạng.
- App và AI không tự sáng tác Công thức.
- Bản quyền: người dùng quyết định tạm bỏ qua vì app phi thương mại; phải xem lại trước khi mở cho người ngoài.
- **Quyết định (2026-12-03, feat-0076):** Lấy từ link giữ tên bước (bỏ số thứ tự lặp), tách đoạn, ảnh từng bước và ảnh đại diện; ảnh xem trước ở bản nháp đi qua route máy chủ có ký HMAC (trình duyệt không gọi trang gốc); khi Lưu mới tải và lưu ảnh JPEG/PNG/WebP trong Postgres (≤ 2 MB/ảnh, ≤ 40 ảnh và 10 MB/công thức), ảnh lỗi thì vẫn lưu và báo số ảnh thiếu; nguyên liệu dạng "1 ít" được đọc thành "vừa đủ".

#### FR-44: Ước tính calo
Code tính calo cả món và mỗi suất từ nguyên liệu và Bảng thành phần thực phẩm Việt Nam (Viện Dinh dưỡng, 2007), có trừ tỷ lệ thải bỏ; không dùng calo ghi ở trang nguồn. Người tạo Công thức chọn được nguyên liệu tương ứng trong bảng, chọn không tính hoặc nhập số gam.

**Hệ quả:**
- App chỉ hiện tổng (món, bữa, ngày, tuần), ghi là ước tính; không chia phần theo người.
- Gia vị chỉ được tính khi là dầu, mỡ, bơ, đường hoặc mật ong; gia vị khác bỏ qua. Nguyên liệu "vừa đủ" (gồm cả dầu, mỡ, bơ, đường, mật ong), chưa có trong bảng, chưa biết gam của đơn vị hoặc được chọn không tính thì được nêu kèm lý do.
- Gam của đơn vị đếm và khối lượng 1 ml là ước lượng, giao diện ghi rõ; không dòng nào tính được thì không hiện số.
- Calo là thông số tham khảo. Mục tiêu các bữa trong Thực đơn của một ngày là 80% mức khuyến nghị (20% dành cho bữa sáng không lên thực đơn); lệch trong khoảng 90–110% mục tiêu là đạt. Ngoài khoảng chỉ ghi chú, không chặn duyệt. Tổng còn thiếu thì ghi chưa đủ dữ liệu để so.
- Trong Phòng, mục tiêu là tổng mức khuyến nghị của các thành viên × 80%, so với tổng calo của ngày theo số suất.

#### FR-45: Hồ sơ sức khỏe và mức calo khuyến nghị
Người lớn tự nhập mức calo, hoặc để app tính theo Mifflin–St Jeor từ chiều cao, cân nặng, năm sinh, giới tính và mức vận động.

**Hệ quả:**
- Không gợi ý mức calo cho trẻ em (dưới 18 tuổi), phụ nữ đang mang thai hoặc cho con bú, người có bệnh nền cần chế độ ăn riêng; nhóm này vẫn có thể tự nhập mức do bác sĩ hoặc chuyên gia dinh dưỡng đưa ra.
- Dữ liệu sức khỏe riêng tư; trong Phòng chỉ mức calo khuyến nghị được chia sẻ.

#### FR-46: AI gợi ý tên món
Người dùng mô tả mục tiêu và nguyên liệu; AI tư vấn **tên món** để người dùng tự tìm Công thức (FR-43).

**Hệ quả:**
- Gọi là "gợi ý món theo mục tiêu", không phải tư vấn sức khỏe; không chẩn đoán, điều trị.
- AI chỉ nhận mục tiêu và nguyên liệu người dùng nhập, không nhận tên, email hay hồ sơ sức khỏe; màn hình báo dữ liệu nào được gửi.
- Mỗi người 10 lượt hỏi trong 24 giờ; kết quả tối đa 6 món, không lưu vào DB (chỉ giữ lần cuối trong phiên trình duyệt).
- Không có bộ lọc dị ứng hay kiêng ăn: kết quả ghi rõ "app không lọc dị ứng, hãy tự kiểm tra nguyên liệu".
- Nhà cung cấp mặc định: Google Gemini (`gemini-3.5-flash-lite`) qua gói trả phí.

#### FR-47: AI lập bản nháp thực đơn
AI đề xuất bản nháp Thực đơn tuần chỉ từ Công thức đã lưu, theo ràng buộc của FR-35 và mục tiêu calo của FR-44.

**Hệ quả:**
- Code loại mọi món không có trong danh sách Công thức được gửi; người dùng chỉnh rồi mới duyệt.
- Cùng quy tắc dữ liệu gửi đi như FR-46 (mục tiêu nhập tay, không hồ sơ sức khỏe); dị ứng và kiêng ăn không tính, giống FR-46.
- **Quyết định (2026-12-02):** chọn tay 3–60 Công thức ngay trong `/meals/plan`; dùng chung bộ đếm 10 lượt/24 giờ với FR-46; bữa sai luật bị bỏ kèm lý do, dưới 50% hợp lệ thì báo lỗi và không lưu; xem trước có nhãn "AI đề xuất", Áp dụng có Hoàn tác 6 giây.

#### FR-48: Nấu cùng nhau
Người dùng chia sẻ Thực đơn qua Phòng. Chủ phòng quản lý Phòng; Thực đơn và Danh sách đi chợ của Phòng thuộc phạm vi Phòng, tách biệt với bản Riêng tư qua công tắc `Riêng tư | Phòng`.

**Hệ quả:**
- Mọi thành viên xem, sửa Thực đơn và đi chợ của Phòng như nhau; số người ăn mặc định bằng số thành viên (sửa được).
- "Để mình mua" là thao tác nguyên tử, hiện chip tên người nhận; chỉ người nhận mới tick "Đã mua" hoặc "Bỏ nhận"; chủ phòng có thể bỏ nhận thay khi chưa mua.
- Thẻ calo thành viên chỉ chia sẻ tên hiển thị và `target_kcal` (so với calo ngày), tuyệt đối không lộ số đo sức khỏe cá nhân.
- Mất mạng vẫn chặn ghi.
- **Quyết định (2026-12-02):** mỗi người thuộc tối đa một Phòng; tối đa 8 thành viên một Phòng; chủ phòng tạo và đổi mã mời 8 ký tự (hiệu lực 7 ngày), xóa thành viên, chuyển quyền chủ phòng, xóa Phòng (phải gõ đúng tên Phòng để xác nhận) và không thể rời Phòng trước khi chuyển quyền; thành viên rời hoặc bị xóa mất quyền ngay, dữ liệu Phòng ở lại trong Phòng.

### 4.8 Ghi chú
**Mô tả:** Ghi chú markdown và Câu nói hay. Thực hiện UJ-6.

#### FR-37: Soạn Ghi chú
Tạo, sửa, xóa Ghi chú markdown có xem trước; tự lưu khi ngừng gõ.

#### FR-38: Ghim, thẻ và tìm kiếm
Ghim Ghi chú, gắn thẻ, lọc theo thẻ, tìm theo nội dung và tiêu đề.

#### FR-39: Câu nói hay
Lưu Câu nói hay (nội dung, nguồn), đánh dấu yêu thích, hiển thị một câu ngẫu nhiên.

### 4.9 Chức năng toàn cục

#### FR-40: Thêm nhanh
Nút "+" hiển thị ở mọi Khu vực; mở lựa chọn thêm Việc, Sự kiện, Giao dịch, Bản ghi thói quen, Ghi chú mà không rời trang hiện tại.

#### FR-41: Tìm kiếm chung
Một ô tìm kiếm trả kết quả từ Ghi chú, Việc, Sự kiện, Giao dịch, Công thức (thư viện chung, trừ công thức đã ẩn), Cuốn sách.

#### FR-42: Xuất dữ liệu
Người dùng tải về toàn bộ dữ liệu của mình dưới dạng JSON. Với Thực đơn: gồm Công thức do chính họ tạo, hồ sơ sức khỏe của họ, Thực đơn cá nhân và Thực đơn của Phòng họ đang tham gia; không gồm dữ liệu sức khỏe của người khác.

#### FR-49: Ô nhập thông minh
Ở đầu menu Thêm nhanh (FR-40) có một ô nhập câu tiếng Việt, ví dụ "ăn trưa 45k ví momo", "họp 3h chiều mai". Năm lựa chọn của FR-40 giữ nguyên bên dưới; không thêm nút mới vào khung trang. Người dùng gõ (hoặc nói, FR-50), sửa chữ nếu cần, rồi tự bấm gửi.
- Chỉ chữ được gửi lên máy chủ; máy chủ dùng AI phân tích mọi câu thành các thao tác. Loại thao tác: Giao dịch (chi hoặc thu), Sự kiện, Việc, Bản ghi thói quen, Ghi chú.
- Ghi ngay, **không hỏi lại, không yêu cầu xác nhận**; chỉ tạo dữ liệu mới, không sửa hay xóa dữ liệu đã có.
- Sau khi ghi hiện Tóm tắt kết quả: từng mục với thông tin đã ghi (kể cả giá trị mặc định), liên kết để sửa ở Khu vực tương ứng và nút "Hoàn tác".
- Không nêu Ví: dùng Ví dùng gần nhất; Danh mục: AI chọn trong danh sách của Người dùng; không nêu ngày: hôm nay hoặc ngày đang xem (FR-40). Bản ghi thói quen chỉ ghi cho hôm nay.
- Mục thiếu thông tin bắt buộc (ví dụ khoản chi không có số tiền) thì không ghi, báo lý do và giữ đoạn đó trong ô; các mục còn lại vẫn ghi.
- AI không dùng được (chưa cấu hình, mất mạng, lỗi, hết lượt) thì không ghi gì và giữ nguyên câu. Giới hạn 50 lượt gửi mỗi Người dùng mỗi 24 giờ.

#### FR-50: Nhập bằng giọng nói
Nút micro cạnh ô nhập dùng khả năng nhận dạng giọng nói tiếng Việt của trình duyệt; chữ hiện trong ô để Người dùng xem, sửa rồi tự bấm gửi.
- Chỉ nghe khi Người dùng bấm micro; có trạng thái đang nghe, bị từ chối quyền, lỗi.
- App không nhận và không lưu âm thanh (trình duyệt có thể gửi âm thanh cho nhà cung cấp của nó để nhận dạng).
- Trình duyệt không hỗ trợ thì ẩn micro, vẫn gõ được.

#### FR-51: Nhiều thao tác trong một câu
Một câu có thể chứa nhiều thao tác ("cafe 30k và mai gọi mẹ"); mỗi thao tác được ghi thành một mục riêng và liệt kê trong Tóm tắt kết quả; "Hoàn tác" áp dụng cho các mục của lần gửi đó. Mục ghi lỗi được báo riêng, không làm mất các mục đã ghi.

#### FR-52: Thông báo nhắc việc qua Telegram
Người dùng liên kết một cuộc trò chuyện Telegram với tài khoản để nhận nhắc việc trên điện thoại, miễn phí; mỗi tài khoản một cuộc trò chuyện, một cuộc trò chuyện chỉ gắn một tài khoản.
- Liên kết bằng mã dùng một lần (hết hạn sau 10 phút) mở bot Telegram; có thể gửi tin thử và ngắt liên kết; bot bị chặn thì tạm tắt kênh và báo ở trang Thông báo.
- Trang Cài đặt › Thông báo liệt kê **danh mục loại thông báo**; người dùng tự bật/tắt từng loại (mặc định tắt) và chỉnh tùy chọn của loại đó. Danh mục mở rộng được: loại mới chỉ cần thêm một mục. Ban đầu có: Sự kiện sắp tới (nhắc trước 5/15/30/60 phút), Việc đến hạn hoặc quá hạn (giờ nhắc), Thói quen chưa làm (giờ cuối ngày).
- Có giờ yên lặng; mốc lỡ do bộ kích hoạt trễ được gửi bù trong 30 phút, quá thì bỏ; mỗi mốc gửi tối đa một lần.
- Tin hiện tiêu đề đầy đủ của Việc, Sự kiện; không bao giờ gửi Thu chi, Ghi chú hay dữ liệu sức khỏe.
- Giờ theo múi giờ Việt Nam. Nếu Telegram hoặc bộ kích hoạt lỗi thì app vẫn dùng bình thường, không gửi gì.

#### FR-53: Thông báo đẩy qua trình duyệt (Web Push)
Cùng danh mục loại thông báo và giờ yên lặng của FR-52, thêm kênh Web Push để nhận thông báo gốc của trình duyệt trên điện thoại. Cần service worker tối thiểu (chỉ xử lý thông báo, không bộ nhớ đệm trang, không ngoại tuyến). Android và máy tính nhận thông báo ngay trong trình duyệt; iPhone (iOS 16.4 trở lên) phải Thêm vào Màn hình chính và mở từ biểu tượng đó (trang cần manifest tối thiểu `display: standalone`), khi đó thông báo hiện như của một app. Người dùng bật hoặc tắt kênh này riêng trong Cài đặt › Thông báo.

## 5. Phi mục tiêu (Non-Goals)
- Không phải nền tảng plugin hay mini-app độc lập; chỉ là một website nhiều khu vực.
- Không làm ứng dụng gốc iOS/Android, không PWA, không hỗ trợ ngoại tuyến. *(Bổ sung phiên bản 3: riêng FR-53 được dùng service worker tối thiểu chỉ để nhận Web Push và một manifest tối thiểu để iPhone cho phép thông báo; vẫn không bộ nhớ đệm trang, không ngoại tuyến.)*
- Không kết nối ngân hàng, không tự đồng bộ giao dịch từ bên ngoài.
- Không chia sẻ/cộng tác dữ liệu giữa người dùng, trừ Công thức dùng chung và Nấu cùng nhau (FR-2, FR-48).
- Không tư vấn y tế; AI không tự sáng tác Công thức.
- Không gợi ý đầu tư hay tư vấn tài chính.

## 6. Phạm vi MVP và phiên bản 3

### 6.1 Trong phạm vi
Tài khoản (FR-1–3); Dashboard (FR-4–7); Lịch (FR-8–12); To-do (FR-13–17); Thu chi & hóa đơn (FR-18–25); Thói quen (FR-26–33); Thực đơn (FR-34–36, FR-43–48); Ghi chú (FR-37–39); chức năng toàn cục (FR-40–42). Giao hàng theo các epic trong `epics.md`.

**Phiên bản 3 (Epic 8, thêm ngày 2026-12-08):** Ô nhập thông minh có giọng nói (FR-49–51). Không thêm Khu vực mới; chỉ thêm một bảng đếm lượt gọi AI. Ngoài phạm vi: sửa hoặc xóa dữ liệu bằng câu lệnh, hỏi đáp về dữ liệu, trò chuyện nhiều lượt, nghe liên tục hoặc từ đánh thức, hỏi lại hoặc xác nhận trước khi ghi.

**Phiên bản 3 (Epic 9, thêm ngày 2026-12-10):** Thông báo nhắc việc trên điện thoại qua Telegram (FR-52) rồi Web Push (FR-53). Thêm trang con Cài đặt › Thông báo, ba bảng `notification_*` và một route cho bộ kích hoạt ngoài. Ngoài phạm vi: Messenger, Zalo, SMS, email; thông báo cho Thu chi, Ghi chú, Hóa đơn, tóm tắt buổi sáng (để mở rộng danh mục sau); thông báo giữa người dùng.

### 6.2 Ngoài phạm vi MVP
- Social, Travel, Writing, Speaking, Wishlist — để v2 nếu cần.
- Đăng nhập Google, nhập dữ liệu từ Notion, chia sẻ ngoài phạm vi FR-48 — v2.
- Sửa một lần lặp riêng lẻ của Sự kiện lặp — v2.

## 7. Cross-Cutting NFR

- **NFR-1 Mobile-first:** mọi chức năng dùng được trọn vẹn ở 375px; vùng chạm ≥ 44px; không phụ thuộc hover.
- **NFR-2 Hiệu năng:** Dashboard hiển thị nội dung có nghĩa ≤ 2,5 giây (LCP) trên 4G; tick/ghi nhanh phản hồi thấy được ≤ 100ms (cập nhật lạc quan).
- **NFR-3 Bảo mật:** mọi truy vấn kiểm quyền theo `userId` từ phiên đăng nhập (lọc theo chủ sở hữu; ngoại lệ dùng chung và theo Phòng ở FR-2); dữ liệu gửi dịch vụ AI chỉ gồm phần cần thiết (Ô nhập thông minh: câu chữ, ngày, múi giờ và tên Danh mục, Ví, Thói quen của chính Người dùng; không gửi tên, email, không gửi âm thanh); app không nhận và không lưu âm thanh, không ghi log câu nhập; mật khẩu băm; đầu vào kiểm tra bằng Zod; cookie phiên `HttpOnly`, `Secure`, `SameSite`.
- **NFR-4 Trợ năng:** tương phản WCAG 2.1 AA; thao tác bàn phím cho lịch và hộp kiểm; nhãn cho trình đọc màn hình.
- **NFR-5 Tiếng Việt:** toàn bộ giao diện tiếng Việt có dấu; font hỗ trợ đầy đủ dấu; chuỗi văn bản tách khỏi code để mở rộng ngôn ngữ sau.
- **NFR-6 Thời gian và tiền:** thời gian lưu UTC, hiển thị theo múi giờ người dùng; tiền là số nguyên VND.
- **NFR-7 Giao diện:** sáng và tối; theo hệ thống theo mặc định.
- **NFR-8 Trình duyệt:** Safari iOS 16+, Chrome Android/desktop hai bản mới nhất.
- **NFR-9 Di chuyển dữ liệu:** có thể xuất toàn bộ dữ liệu của một người dùng (FR-42).

## 8. Thước đo thành công

**Chính**
- **SM-1**: Tỷ lệ người dùng hoạt động ≥ 4 ngày/tuần sau 4 tuần đầu — mục tiêu ≥ 50% nhóm thử. Kiểm chứng FR-6, FR-14.
- **SM-2**: Thời gian ghi một Giao dịch trên điện thoại — ≤ 10 giây, ≤ 3 thao tác. Kiểm chứng FR-18, FR-40.

**Phụ**
- **SM-3**: Tỷ lệ tuần có ít nhất một Bản ghi Thói quen. Kiểm chứng FR-27, FR-28.
- **SM-4**: LCP Dashboard ≤ 2,5s ở phân vị 75. Kiểm chứng NFR-2.

**Chỉ số đối trọng (không tối ưu hóa)**
- **SM-C1**: Số thông báo/nhắc phiền — không đẩy người dùng quay lại bằng ép buộc; đối trọng SM-1.

## 9. Câu hỏi mở
1. Đăng nhập Google có cần ngay MVP không (hiện để v2)?
2. Sự kiện lặp: v1 chỉ sửa cả chuỗi có chấp nhận được không?
3. Ví có cần chuyển tiền giữa các ví (loại `transfer`) trong MVP không?
4. Có cần nhập dữ liệu từ Notion hiện có (CSV) không?
5. Nơi deploy và tên miền chính thức.
6. Các điểm chờ quyết của Thực đơn: xem mục "Chờ quyết" của Epic 5 trong `epics.md`.

## 10. Chỉ mục giả định
- `[ASSUMPTION]` Tuần bắt đầu thứ Hai, múi giờ mặc định Asia/Ho_Chi_Minh — mục 3 (Kỳ) và FR-28.
- `[ASSUMPTION]` Mẫu Học tập mặc định 10 giờ/tuần, Đọc sách 24 cuốn/năm — lấy từ ảnh tham chiếu, FR-30/31.
- `[ASSUMPTION]` Chỉ email + mật khẩu ở MVP — FR-1.
- `[ASSUMPTION]` Người dùng thử ban đầu là nhóm nhỏ quen biết — SM-1.
