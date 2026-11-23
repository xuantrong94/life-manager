---
title: Life Manager
status: draft
created: 2026-11-22
updated: 2026-11-22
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
- Khi lên kế hoạch ăn, tôi muốn lập thực đơn tuần và nhận ngay danh sách đi chợ.
- Khi nảy ra ý tưởng, tôi muốn ghi nhanh mà không rời trang đang xem.

### 2.2 Không phải người dùng (v1)
Nhóm/gia đình dùng chung dữ liệu; doanh nghiệp; người cần ứng dụng ngoại tuyến hoàn toàn.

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

- **UJ-4. Mai lập thực đơn tuần và đi chợ.**
  - **Đường đi:** chọn công thức vào các ô bữa của tuần; mở tab Đi chợ.
  - **Cao trào:** danh sách nguyên liệu đã gộp trùng; tick dần khi mua.
  - **Trường hợp biên:** bữa nhập tay (không có công thức) không sinh nguyên liệu.

- **UJ-5. Mai đọc xong một cuốn sách.**
  - **Đường đi:** vào Thói quen → Đọc sách → kệ sách → cuốn đang đọc → cập nhật trang; thêm ghi chép; đánh dấu đã đọc.
  - **Cao trào:** thẻ dashboard "n/24 cuốn năm 2026" tăng 1.

- **UJ-6. Mai ghi nhanh một ý tưởng.**
  - **Đường đi:** từ bất kỳ trang, chạm nút "+" → "Ghi chú" → gõ → đóng.
  - **Kết quả:** ghi chú tự lưu, tìm được ở Ghi chú.

## 3. Từ điển thuật ngữ
*Mọi tài liệu và code dùng đúng các thuật ngữ này, không dùng từ đồng nghĩa.*

- **Người dùng** — chủ một tài khoản; sở hữu toàn bộ dữ liệu của mình, không thấy dữ liệu của người khác.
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
- **Công thức** — món ăn với nguyên liệu và cách làm.
- **Thực đơn** — kế hoạch bữa ăn theo ngày và bữa (sáng/trưa/tối/phụ).
- **Danh sách đi chợ** — nguyên liệu cần mua của một tuần, sinh từ Thực đơn, có thể sửa tay.
- **Ghi chú** — văn bản markdown của người dùng, có thể ghim và gắn thẻ.
- **Câu nói hay** — một câu trích dẫn được lưu, có thể đánh dấu yêu thích.

## 4. Tính năng

### 4.1 Tài khoản
**Mô tả:** Website nhiều người dùng, đăng nhập bằng email và mật khẩu. Mọi dữ liệu thuộc về đúng một Người dùng.

#### FR-1: Đăng ký và đăng nhập
Người dùng có thể đăng ký, đăng nhập và đăng xuất bằng email + mật khẩu.

**Hệ quả (kiểm thử được):**
- Mật khẩu được băm, không lưu dạng rõ.
- Chưa đăng nhập mà vào bất kỳ Khu vực nào thì bị chuyển đến trang đăng nhập.
- Đăng nhập sai báo lỗi rõ ràng, không tiết lộ email có tồn tại hay không.

#### FR-2: Cách ly dữ liệu
Người dùng chỉ đọc/ghi được dữ liệu của chính mình.

**Hệ quả:**
- Với hai tài khoản A và B, không truy vấn hay đường dẫn nào của A trả về bản ghi của B (kể cả khi đoán id).

#### FR-3: Hồ sơ và cài đặt
Người dùng có thể đổi tên hiển thị, múi giờ (mặc định Asia/Ho_Chi_Minh) và giao diện sáng/tối.

### 4.2 Dashboard
**Mô tả:** Trang chủ gồm lời chào, các Thẻ tổng quan, khối To-do hôm nay và khối Lịch tháng. Thực hiện UJ-1.

#### FR-4: Lời chào và ngày
Hiển thị lời chào theo giờ trong ngày và ngày đầy đủ bằng tiếng Việt ("Chủ nhật, 22 tháng 11, 2026").

#### FR-5: Thẻ tổng quan
Mỗi Khu vực (trừ Lịch, To-do) có một Thẻ tổng quan:
- Thu chi: tổng chi / Ngân sách tháng + thanh tiến độ; thu nhập tháng.
- Thói quen: giờ Học tập tuần này / mục tiêu; số sách đã đọc / mục tiêu năm.
- Thực đơn: bữa tối hôm nay; số món đi chợ đã mua / tổng.
- Ghi chú: số ghi chú; số Câu nói hay yêu thích.

**Hệ quả:**
- Chạm Thẻ mở Khu vực tương ứng.
- Chưa có dữ liệu → hiện trạng thái rỗng thay vì số 0 gây hiểu nhầm.

#### FR-6: Khối To-do hôm nay trên Dashboard
Hiển thị Việc của hôm nay (kể cả Việc gộp), tiến độ "x/y việc đã xong", cho phép tick ngay tại Dashboard.

#### FR-7: Khối Lịch tháng trên Dashboard
Hiển thị lịch tháng hiện tại với dấu các Mục lịch; chạm một ngày mở Lịch ở ngày đó.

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
**Mô tả:** Lên kế hoạch ăn tuần và danh sách đi chợ. Thực hiện UJ-4.

#### FR-34: Công thức
Tạo, sửa, xóa Công thức (tên, nguyên liệu kèm số lượng/đơn vị, cách làm, thời gian nấu, thẻ).

#### FR-35: Thực đơn tuần
Gán Công thức hoặc văn bản tự do vào ô (ngày × bữa); đánh dấu đã ăn; xem hôm nay/tuần.

#### FR-36: Danh sách đi chợ
Tự sinh nguyên liệu từ Thực đơn của tuần, gộp trùng, cho sửa tay/thêm/xóa và tick đã mua; Buổi đi chợ hiện trên Lịch.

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
Một ô tìm kiếm trả kết quả từ Ghi chú, Việc, Sự kiện, Giao dịch, Công thức, Cuốn sách.

#### FR-42: Xuất dữ liệu
Người dùng tải về toàn bộ dữ liệu của mình dưới dạng JSON.

## 5. Phi mục tiêu (Non-Goals)
- Không phải nền tảng plugin hay mini-app độc lập; chỉ là một website nhiều khu vực.
- Không làm ứng dụng gốc iOS/Android, không PWA, không hỗ trợ ngoại tuyến.
- Không kết nối ngân hàng, không tự đồng bộ giao dịch từ bên ngoài.
- Không chia sẻ/cộng tác dữ liệu giữa người dùng.
- Không gợi ý đầu tư hay tư vấn tài chính.

## 6. Phạm vi MVP

### 6.1 Trong phạm vi
Tài khoản (FR-1–3); Dashboard (FR-4–7); Lịch (FR-8–12); To-do (FR-13–17); Thu chi & hóa đơn (FR-18–25); Thói quen (FR-26–33); Thực đơn (FR-34–36); Ghi chú (FR-37–39); chức năng toàn cục (FR-40–42). Giao hàng theo các epic trong `epics.md`.

### 6.2 Ngoài phạm vi MVP
- Social, Travel, Writing, Speaking, Wishlist — để v2 nếu cần.
- Đăng nhập Google, thông báo nhắc việc, nhập dữ liệu từ Notion, chia sẻ — v2.
- Sửa một lần lặp riêng lẻ của Sự kiện lặp — v2.

## 7. Cross-Cutting NFR

- **NFR-1 Mobile-first:** mọi chức năng dùng được trọn vẹn ở 375px; vùng chạm ≥ 44px; không phụ thuộc hover.
- **NFR-2 Hiệu năng:** Dashboard hiển thị nội dung có nghĩa ≤ 2,5 giây (LCP) trên 4G; tick/ghi nhanh phản hồi thấy được ≤ 100ms (cập nhật lạc quan).
- **NFR-3 Bảo mật:** mọi truy vấn lọc theo `userId` từ phiên đăng nhập; mật khẩu băm; đầu vào kiểm tra bằng Zod; cookie phiên `HttpOnly`, `Secure`, `SameSite`.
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

## 10. Chỉ mục giả định
- `[ASSUMPTION]` Tuần bắt đầu thứ Hai, múi giờ mặc định Asia/Ho_Chi_Minh — mục 3 (Kỳ) và FR-28.
- `[ASSUMPTION]` Mẫu Học tập mặc định 10 giờ/tuần, Đọc sách 24 cuốn/năm — lấy từ ảnh tham chiếu, FR-30/31.
- `[ASSUMPTION]` Chỉ email + mật khẩu ở MVP — FR-1.
- `[ASSUMPTION]` Người dùng thử ban đầu là nhóm nhỏ quen biết — SM-1.
