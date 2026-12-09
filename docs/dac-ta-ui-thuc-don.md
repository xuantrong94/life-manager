# Đặc tả Màn hình, Form/Modal & User Flow — Module Thực đơn (Meals)

> **Mục đích tài liệu:** Cung cấp cho bộ phận UI/Design toàn bộ danh mục màn hình, form, modal/hộp thoại, thành phần chức năng, trạng thái và luồng tương tác (user flow) của module **Thực đơn**.  
> **Nguyên tắc:** Tài liệu chỉ mô tả **thành phần, vai trò, dữ liệu và luồng thao tác** — không áp đặt hình thức hiển thị (modal, drawer, bottom sheet, tab, chip, dropdown, card, table...). Bộ phận Design toàn quyền lựa chọn giải pháp UI tối ưu.

---

## 1. Tổng quan bản đồ điều hướng

### Điểm vào từ ngoài module
- **Menu điều hướng chính** → mở `S1` (Thư viện Công thức).
- **Dashboard (`/`) — Thẻ Bữa tối hôm nay**:
  - Hiển thị: tên phòng (nếu dùng chung), danh sách món tối hôm nay, tiến độ đi chợ (`đã mua / tổng`).
  - Tương tác: click vào thẻ → mở thẳng `S5` (Thực đơn tuần) đúng phạm vi (*Cá nhân* hoặc *Phòng*).

### Sơ đồ liên kết màn hình

```mermaid
flowchart TD
    Dash["Dashboard: Thẻ Bữa tối"] --> S5["S5. Thực đơn tuần (/meals/plan)"]
    Nav["Menu chính: Thực đơn"] --> S1["S1. Thư viện Công thức (/meals)"]

    S1 --> S2["S2. Chi tiết Công thức (/meals/recipes/[id])"]
    S1 --> S5
    S1 --> S6["S6. Danh sách đi chợ (/meals/shopping)"]
    S1 --> S8["S8. Phòng nấu chung (/meals/room)"]
    S1 --> S4["S4. Hồ sơ sức khỏe (/meals/health)"]
    S1 --> S3["S3. AI Gợi ý món (/meals/suggest)"]

    S3 -- "Dán link lấy công thức" --> M1["M1. Form Công thức"]
    S3 -- "Tìm trong thư viện" --> S1
    S4 -- "Mục tiêu kcal/ngày" --> S5
    S8 -- "Phạm vi Phòng" --> S5
    S8 -- "Phạm vi Phòng" --> S6
    S5 -- "Duyệt tuần (Approved)" --> S6
    S5 -- "Bấm vào món" --> S2
    S6 --> S7["S7. Chi tiết đi chợ (/meals/shopping/[id])"]
```

### Bảng mục lục nhanh

| Mã | Tên màn hình / Form / Modal | Route / Nguồn mở |
|---|---|---|
| **S1** | Thư viện Công thức | `/meals` |
| **S2** | Chi tiết Công thức | `/meals/recipes/[id]` |
| **S3** | Gợi ý món ăn bằng AI | `/meals/suggest` |
| **S4** | Hồ sơ sức khỏe & Mục tiêu Calo | `/meals/health` |
| **S5** | Thực đơn tuần (Cả tuần / Hôm nay) | `/meals/plan` |
| **S6** | Danh sách các buổi đi chợ | `/meals/shopping` |
| **S7** | Chi tiết một Danh sách đi chợ | `/meals/shopping/[id]` |
| **S8** | Quản lý Phòng nấu cùng nhau | `/meals/room` |
| **M1** | Form Thêm / Sửa / Sao chép Công thức | Mở từ `S1`, `S2`, `S3` |
| **M2** | Hộp thoại xác nhận phụ của `M1` (Ghi đè / Rời form) | Mở từ `M1` |
| **M3** | Form Lập tuần / Lập lại tuần / Tùy chọn tuần | Mở từ `S5` |
| **M4** | Luồng 2 bước: AI lập bản nháp Thực đơn tuần | Mở từ `S5` |
| **M5** | Bộ chọn Công thức cho bữa ăn (Thêm / Đổi món) | Mở từ `S5` |
| **M6** | Form chỉnh Số suất món trong thực đơn | Mở từ `S5` |
| **M7** | Bộ chọn Chuyển món sang ngày / bữa khác | Mở từ `S5` |
| **M8** | Hộp thoại xác nhận trên Thực đơn tuần (Lập lại / Xóa tuần) | Mở từ `S5` |
| **M9** | Form Tạo Danh sách đi chợ mới | Mở từ `S6` |
| **M10** | Form Đổi tên Danh sách đi chợ | Mở từ `S6` |
| **M11** | Form Thêm / Sửa một món trong Danh sách đi chợ | Mở từ `S7` |
| **M12** | Hộp thoại xác nhận xóa món thừa sau khi Cập nhật đi chợ | Mở từ `S7` |
| **M13** | Form Tham gia Phòng & Các hộp thoại xác nhận hành động nguy hiểm | Mở từ `S8`, `S4` |

---

## 2. Đặc tả chi tiết 8 Màn hình (S1 – S8)

### S1. Thư viện Công thức (`/meals`)
**Nhiệm vụ:** Nơi tra cứu kho công thức dùng chung và là điểm điều hướng trung tâm của module Thực đơn.

**Các thành phần trên màn hình:**
1. **Đầu trang:**
   - Tiêu đề trang.
   - Nút **Thêm công thức** *(ẩn ở đầu trang nếu thư viện trống vì đã có nút hành động chính ở trạng thái trống)*.
2. **Nhóm lối tắt điều hướng nội bộ (5 mục):**
   - Thực đơn tuần (`S5`)
   - Danh sách đi chợ (`S6`)
   - Phòng nấu chung (`S8`)
   - Hồ sơ sức khỏe (`S4`)
   - Gợi ý món (`S3`)
3. **Khu vực Tìm kiếm & Lọc** *(ẩn khi thư viện chưa có công thức nào)*:
   - Ô tìm kiếm theo tên món (tự lọc sau 300ms khi gõ, hoặc submit ngay) nằm cùng hàng với nút **Bộ lọc** (hiện số tiêu chí đang lọc khi > 0; dưới 640px chỉ hiện icon + huy hiệu số).
   - **Bảng Bộ lọc** (Sheet bottom trên mobile, drawer phải trên desktop): cho phép chọn nhiều giá trị trong 3 nhóm *Loại món* (Cơm, tinh bột; Món mặn; Canh; Rau; Món một tô; Ăn phụ), *Công sức* (Nhanh, Vừa, Cầu kỳ), *Bảo quản* (Để dành được, Nên ăn ngay); có nút **Bỏ chọn hết** (chỉ bỏ chọn trên bản nháp) và **Áp dụng** (đóng bảng rồi cập nhật URL `?type=...&effort=...&keeps=...`; đóng không bấm Áp dụng sẽ hủy bản nháp).
   - Bộ lọc nhanh: *Tất cả*, *Của tôi*, và danh sách *Thẻ (Tags)* đang có (thẻ đang được lọc luôn phải hiển thị để user có thể bỏ chọn).
   - **Hàng chip đang lọc** *(chỉ hiện khi có ít nhất 1 giá trị trong 3 nhóm Bộ lọc)*: mỗi chip bấm để gỡ ngay giá trị đó, kèm nút **Xóa lọc** (chỉ xóa 3 nhóm Bộ lọc, giữ nguyên từ khóa tìm, *Của tôi* và *Thẻ*).
4. **Danh sách Công thức:** mỗi mục gồm:
   - Ảnh thu nhỏ đại diện (nếu có).
   - Tên món.
   - Dòng tóm tắt: *Loại món · Số suất · Thời gian tổng & đứng bếp · Độ cầu kỳ*.
   - Nhãn phụ: *Của tôi* (nếu do user tạo), *Khả năng bảo quản* (Để được / Ăn ngay), các *Thẻ*.
5. **Phân trang:** Nút **Xem thêm** *(hiển thị khi còn dữ liệu)*.
6. **Các trạng thái đặc biệt:**
   - *Đang tải*: làm mờ nhẹ danh sách kèm thông báo "Đang tải…".
   - *Thư viện trống*: thông báo + nút **Thêm công thức**.
   - *Không tìm thấy kết quả*: thông báo + nút **Xóa bộ lọc** (xóa toàn bộ tìm kiếm, *Của tôi*, *Thẻ* và 3 nhóm Bộ lọc).

**User Flow:**
- Click **Thêm công thức** → mở `M1` (chế độ thêm mới, có 2 chế độ *Nhập tay* & *Lấy từ link*).
- Click vào một **mục công thức** → chuyển sang `S2`.
- Click 1 trong **5 lối tắt** → chuyển sang `S3`, `S4`, `S5`, `S6`, hoặc `S8`.
- Gõ tìm kiếm / chọn bộ lọc → cập nhật danh sách. Click **Xóa bộ lọc** → reset tìm kiếm và bộ lọc về mặc định.

---

### S2. Chi tiết Công thức (`/meals/recipes/[id]`)
**Nhiệm vụ:** Xem đầy đủ thông tin để nấu ăn, kiểm tra ước tính calo, sao chép hoặc chỉnh sửa/xóa công thức.

**Các thành phần trên màn hình:**
1. **Thanh trên cùng:**
   - Nút **Quay lại Thư viện** (`S1`).
   - **Menu hành động** *(chỉ hiển thị nếu công thức do chính user tạo)*: *Sửa*, *Sao chép*, *Xóa*.
2. **Thông tin tổng quan:**
   - Tên món.
   - Tóm tắt: *Loại món · Số suất · Thời gian tổng & đứng bếp · Độ cầu kỳ*.
   - Nhãn bảo quản & danh sách *Thẻ*.
3. **Khối Calo ước tính:**
   - Hiển thị **Tổng calo cả món** và **Calo mỗi suất** (làm tròn đến hàng chục), kèm ghi chú tham khảo.
   - Nếu có nguyên liệu không tính được calo: liệt kê tên, lượng và lý do không tính được.
   - Mục **Xem chi tiết cách tính** (đóng/mở được): liệt kê từng nguyên liệu đã tính gồm *tên, lượng, số kcal, tên thực phẩm tham chiếu, khối lượng gam quy đổi, tỷ lệ thải bỏ*.
   - Nếu hoàn toàn không tính được calo: hiển thị thông báo & gợi ý.
4. **Danh sách Nguyên liệu chính:** từng dòng gồm *Tên* và *Số lượng + Đơn vị* (hoặc *"vừa ăn"*).
5. **Danh sách Gia vị:** tương tự nguyên liệu chính *(ẩn nếu không có)*.
6. **Các bước làm:** danh sách đánh số thứ tự.
7. **Link nguồn** *(nếu có)*: bấm vào mở tab mới.
8. **Nút "Sao chép công thức"** *(chỉ hiển thị ở cuối trang nếu KHÔNG phải công thức do user tạo)*.

**User Flow:**
- Click **Quay lại** → về `S1`.
- Click **Sửa** → mở `M1` (chế độ Sửa, điền sẵn dữ liệu hiện tại, không có chế độ *Lấy từ link*).
- Click **Sao chép** → mở `M1` (chế độ Sao chép, điền sẵn dữ liệu trừ link nguồn) → bấm Lưu → điều hướng sang `S2` của công thức bản sao vừa tạo.
- Click **Xóa** → xóa công thức → tự chuyển về `S1` + hiện thông báo có nút **Hoàn tác** (click Hoàn tác sẽ khôi phục lại công thức).

---

### S3. Gợi ý món ăn bằng AI (`/meals/suggest`)
**Nhiệm vụ:** Giúp người dùng tìm ý tưởng món ăn theo mục tiêu và nguyên liệu sẵn có, sau đó nối tiếp sang luồng thêm công thức.

**Các thành phần trên màn hình:**
1. **Tiêu đề & mô tả ngắn.**
2. **Form nhập nhu cầu** *(ẩn nếu AI bị tắt hoặc đã hết lượt trong ngày)*:
   - Bộ chọn nhiều **Mục tiêu bữa ăn** (các mục tiêu có sẵn).
   - Ô nhập **Mục tiêu khác** (văn bản ngắn).
   - Ô nhập **Nguyên liệu sẵn có** (văn bản ngắn).
   - Khối **Minh bạch dữ liệu & hạn mức**: nêu rõ dữ liệu gửi đi + số lượt hỏi AI còn lại trong ngày.
   - Nút **Gợi ý món** *(bắt buộc nhập ít nhất 1 trong 3 trường trên; nếu để trống hiện lỗi)*.
3. **Khu vực Kết quả** *(tối đa 6 món; tự lưu tạm trong phiên để không mất khi rời trang rồi quay lại)*:
   - Tiêu đề kết quả + dòng lưu ý miễn trừ trách nhiệm.
   - Mỗi thẻ món gồm: *Tên món*, *Lý do gợi ý*, *Nguyên liệu chính*, và **3 hành động**:
     - **Dán link lấy công thức**
     - **Tìm trên Google** (mở tab mới)
     - **Tìm trong Thư viện**
4. **Trạng thái đặc biệt:**
   - *Đang hỏi AI*: khóa form, hiển thị trạng thái đang xử lý.
   - *AI bị tắt* hoặc *Hết lượt trong ngày*: thông báo + 2 nút thay thế (**Dán link lấy công thức**, **Về thư viện nhập tay**).
   - *Không tìm thấy món phù hợp*: thông báo trạng thái trống.
   - *Lỗi kết nối/hệ thống*: thông báo lỗi + nút **Thử lại** và **Dán link lấy công thức**.

**User Flow:**
- Nhập nhu cầu → click **Gợi ý món** → hiển thị danh sách tối đa 6 món.
- Click **Dán link lấy công thức** (trên thẻ món hoặc ở trạng thái lỗi/hết lượt) → mở `M1` ở sẵn chế độ **Lấy từ link**.
- Click **Tìm trong Thư viện** → chuyển sang `S1` kèm từ khóa tìm kiếm là tên món đó.
- Click **Tìm trên Google** → mở tab mới tìm kiếm công thức món đó.

---

### S4. Hồ sơ sức khỏe & Mục tiêu Calo (`/meals/health`)
**Nhiệm vụ:** Thiết lập mức calo mục tiêu/ngày để đối chiếu trên Thực đơn tuần (`S5`).

**Các thành phần trên màn hình:**
1. **Đầu trang:** Nút **Quay lại Thư viện** (`S1`), Tiêu đề & mô tả.
2. **Thẻ tóm tắt hồ sơ hiện tại** *(chỉ hiển thị khi đã từng lưu)*: mức kcal mục tiêu/ngày, nguồn (*Tự tính* hoặc *Nhập tay*), ngày cập nhật gần nhất.
3. **Bộ chọn chế độ thiết lập:** *Tự tính theo chỉ số cơ thể* hoặc *Tự nhập mức calo*.
4. **Khu vực nhập liệu theo chế độ:**
   - *Chế độ Tự tính:*
     - Câu hỏi sàng lọc đối tượng loại trừ *(bắt buộc chọn "Không" mới cho tính; không lưu câu trả lời giữa các lần mở trang)*.
     - Năm sinh (yêu cầu ≥ 18 tuổi), Giới tính (Nam / Nữ), Chiều cao (cm), Cân nặng (kg), Mức độ vận động (5 mức).
     - Khối **Xem trước mức calo khuyến nghị** (tự động tính ngay khi điền đủ).
   - *Chế độ Nhập tay:*
     - Ô nhập trực tiếp số kcal mục tiêu/ngày (nằm trong ngưỡng hợp lệ).
5. **Khối tổng hợp lỗi** *(hiển thị khi submit có trường sai/thiếu)*.
6. **Hành động:**
   - Nút **Lưu hồ sơ**.
   - Nút **Xóa hồ sơ** *(chỉ hiển thị khi đã có hồ sơ)*.

**User Flow:**
- Chọn chế độ → điền thông tin → click **Lưu hồ sơ** → cập nhật thẻ tóm tắt + hiện thông báo đã lưu.
- Click **Xóa hồ sơ** → mở `M13 (Xác nhận xóa hồ sơ)` → xác nhận → xóa dữ liệu và đưa form về trạng thái trống.

---

### S5. Thực đơn tuần (`/meals/plan`)
**Nhiệm vụ:** Lập kế hoạch bữa ăn theo tuần, chỉnh sửa món, duyệt chốt tuần để đi chợ, và xem nhanh món nấu hôm nay.

**Các thành phần trên màn hình:**
1. **Thanh đầu trang:**
   - Nút **Quay lại Thư viện** (`S1`).
   - Tiêu đề trang.
   - Lối tắt **Danh sách đi chợ** (`S6`, giữ nguyên phạm vi hiện tại) và **Phòng nấu chung** (`S8`).
   - Nhãn trạng thái tuần *(khi đã có thực đơn)*: **Nháp** hoặc **Đã duyệt**.
2. **Bộ chuyển phạm vi (Scope):** *Cá nhân* ↔ *Phòng nấu chung* *(nếu chưa có phòng mà mở phạm vi phòng thì hiện banner thông báo + nút mở `S8`)*.
3. **Thanh điều hướng thời gian & Góc nhìn:**
   - Điều hướng tuần: *Tuần trước* / *Tuần này* / *Tuần sau* + chuỗi khoảng ngày *(ẩn khi đang ở góc nhìn Hôm nay)*.
   - Bộ chuyển góc nhìn: **Cả tuần** ↔ **Hôm nay**.
   - Banner **Chỉ xem** *(khi xem tuần quá khứ hoặc quá xa tương lai)*.
4. **Nội dung chính — Trường hợp tuần chưa có thực đơn:**
   - *Thư viện chưa có công thức nào*: thông báo + nút **Thêm công thức** (chuyển sang `S1`).
   - *Đã có công thức* (và tuần cho phép sửa): thông báo + 2 nút **Lập thực đơn tuần** và **AI lập bản nháp** *(kèm ghi chú nếu AI tắt)*.
5. **Nội dung chính — Góc nhìn "Hôm nay"** *(khi đã có thực đơn)*:
   - Danh sách các khung bữa trong ngày (*Trưa, Tối, Phụ*):
     - Tiêu đề bữa + nút **Thêm món** *(nếu tuần được sửa)*.
     - Danh sách món trong bữa: Tên món, số suất (click vào mở `S2`). Nếu công thức đã bị xóa → hiện cảnh báo *"Công thức đã xóa"* + nút **Đổi món**.
   - Dòng **Tổng calo hôm nay** + nhận xét so với mục tiêu cá nhân (từ `S4`).
   - **Khối so sánh Calo thành viên** *(chỉ hiển thị khi đang ở phạm vi Phòng)*: danh sách thành viên kèm so sánh *calo hôm nay / mục tiêu của từng người* (hoặc *Chưa đặt mục tiêu*).
6. **Nội dung chính — Góc nhìn "Cả tuần"** *(khi đã có thực đơn)*:
   - **Lưới 7 ngày × các khung bữa** *(hỗ trợ xem gọn từng ngày trên màn hình nhỏ; hiển thị cả 7 ngày và hỗ trợ kéo thả món trên màn hình lớn)*:
     - Mỗi ngày hiển thị tổng calo ngày & đánh giá so với mục tiêu.
     - Mỗi ô bữa có nút **Thêm món** *(nếu được sửa)*.
     - Mỗi thẻ món gồm: Tên món (click mở `S2`), Số suất, nhãn cảnh báo nếu có (*Công thức đã xóa*, *Món lặp trong tuần*, *Nấu gộp chung cặp bữa*), và **Menu hành động của món**:
       - *Đổi món*
       - *Chỉnh số suất* *(ẩn nếu công thức đã xóa)*
       - *Chuyển sang ngày/bữa khác* *(ẩn nếu là món nấu gộp hoặc công thức đã xóa)*
       - *Xóa món*
   - **Thanh hành động cấp tuần** *(nếu tuần được phép sửa)*:
     - Nút **Duyệt thực đơn** (hoặc **Chuyển về Nháp** nếu đang ở trạng thái Đã duyệt).
     - Nút **AI lập bản nháp**.
     - Nút **Lập lại tuần**.
     - Nút **Tùy chọn tuần**.
     - Nút **Xóa thực đơn tuần**.

**User Flow:**
- Click **Lập thực đơn tuần** → mở `M3` (tạo mới).
- Click **AI lập bản nháp** → mở `M4` (luồng 2 bước).
- Click **Tùy chọn tuần** → mở `M3` (chỉnh tùy chọn).
- Click **Lập lại tuần** → mở `M8 (Xác nhận lập lại)` → xác nhận → mở `M3` (ghi đè tuần).
- Click **Xóa thực đơn tuần** → mở `M8 (Xác nhận xóa)` → xác nhận → xóa thực đơn và về trạng thái tuần trống.
- Click **Thêm món** hoặc **Đổi món** → mở `M5` → chọn công thức → cập nhật ngay vào bữa *(nếu tuần đang Đã duyệt sẽ tự chuyển về Nháp + thông báo)*.
- Click **Chỉnh số suất** → mở `M6` → lưu số suất mới.
- Click **Chuyển sang...** (hoặc kéo thả trên desktop) → mở `M7` → chọn ngày/bữa đích → chuyển món.
- Click **Xóa món** → xóa ngay + hiện phản hồi tại chỗ có nút **Hoàn tác**.
- Click **Duyệt thực đơn** ↔ **Chuyển về Nháp** → đổi trạng thái ngay + hiện thông báo.

---

### S6. Danh sách các buổi đi chợ (`/meals/shopping`)
**Nhiệm vụ:** Quản lý các danh sách đi chợ được tổng hợp từ thực đơn đã duyệt (tối đa 10 danh sách mỗi phạm vi).

**Các thành phần trên màn hình:**
1. **Thanh đầu trang:** Nút **Quay lại Thư viện** (`S1`), Tiêu đề, Lối tắt **Phòng nấu chung** (`S8`).
2. **Bộ chuyển phạm vi:** *Cá nhân* ↔ *Phòng nấu chung* *(kèm banner nếu chưa có phòng)*.
3. **Danh sách các buổi đi chợ:** mỗi thẻ gồm:
   - Tên danh sách, khoảng ngày (`dd/mm – dd/mm`), tổng số món.
   - Thanh tiến độ + số lượng `đã mua / tổng số`.
   - **Menu hành động:** *Đổi tên*, *Xóa danh sách*.
4. **Nút "Tạo danh sách đi chợ"** *(khóa lại và hiện ghi chú khi đã đạt giới hạn 10 danh sách hoặc chưa có tuần đã duyệt)*.
5. **Trạng thái trống:**
   - *Chưa có tuần thực đơn nào được duyệt*: thông báo + nút **Mở Thực đơn tuần** (`S5`).
   - *Đã có tuần duyệt nhưng chưa có danh sách*: thông báo + nút **Tạo danh sách đi chợ**.

**User Flow:**
- Click **Tạo danh sách đi chợ** → mở `M9` → lưu → tự chuyển thẳng sang `S7` của danh sách vừa tạo.
- Click vào một **thẻ danh sách** → chuyển sang `S7`.
- Click **Đổi tên** → mở `M10` → nhập tên mới → lưu.
- Click **Xóa danh sách** → xóa ngay + hiện phản hồi tại chỗ có nút **Hoàn tác**.

---

### S7. Chi tiết Danh sách đi chợ (`/meals/shopping/[id]`)
**Nhiệm vụ:** Màn hình sử dụng thực tế khi đi chợ — đánh dấu đã mua, phân công mua chung trong phòng, thêm đồ mua ngoài và đồng bộ từ thực đơn.

**Các thành phần trên màn hình:**
1. **Thanh đầu trang:** Nút **Quay lại Danh sách đi chợ** (`S6`), Tên danh sách, nhãn Tên phòng *(nếu là danh sách phòng)*.
2. **Thanh tiến độ tổng:** hiển thị `đã mua / tổng` và phần trăm hoàn thành.
3. **Banner cảnh báo đồng bộ** *(chỉ hiển thị khi có)*: báo số bữa có công thức đã bị xóa hoặc số bữa chưa duyệt trong khoảng ngày.
4. **Thanh hành động nhanh:**
   - Nút **Cập nhật từ thực đơn** (Refresh).
   - Nút **Sao chép danh sách** (copy văn bản phân nhóm vào clipboard).
5. **Khu vực "Cần mua":** gom thành tối đa 6 nhóm (*Rau củ, Thịt, Hải sản, Trứng & sữa, Lương thực/đồ khô, Khác* — chỉ hiện nhóm có món). Mỗi dòng món gồm:
   - Ô đánh dấu **Đã mua**.
   - Tên món, nhãn *Thêm tay* (nếu user tự thêm ngoài thực đơn), số lượng & đơn vị cần mua.
   - *(Riêng danh sách Phòng)*: nhãn trạng thái phân công (*Tôi nhận mua* / *Tên người đang nhận mua* / *Ai đã mua*), nút **Nhận mua** (nếu chưa ai nhận) hoặc **Hủy nhận** (nếu mình đang nhận, hoặc Chủ phòng có thể thu hồi của thành viên khác).
   - **Menu hành động:** *Sửa*, *Xóa*.
6. **Khu vực "Đã mua"** *(đóng/mở được, ẩn nếu chưa mua món nào)*:
   - Tiêu đề kèm số lượng món đã mua.
   - Mỗi dòng hiển thị tương tự trên (trạng thái hoàn thành); nếu có ghi nhận *số lượng thực mua* nhỏ hơn *cần mua* thì hiện nhãn cảnh báo **Còn thiếu X**.
7. **Nút "Thêm món mua ngoài"** (ở cuối trang).

**User Flow:**
- Click **Ô đánh dấu Đã mua**:
  - *Danh sách Cá nhân*: chuyển món giữa *Cần mua* ↔ *Đã mua*.
  - *Danh sách Phòng*: chỉ cho phép nếu mình đã *Nhận mua* hoặc là *Chủ phòng*; nếu không sẽ hiện thông báo món đang do ai phụ trách / cần nhận mua trước.
- Click **Nhận mua** / **Hủy nhận** *(Phòng)* → cập nhật trạng thái phân công ngay + hiện phản hồi tại chỗ.
- Click **Thêm món mua ngoài** hoặc **Sửa** trên một món → mở `M11`.
- Click **Xóa** trên một món → xóa ngay + hiện phản hồi tại chỗ.
- Click **Cập nhật từ thực đơn** → đồng bộ lại nguyên liệu từ thực đơn đã duyệt; nếu phát hiện món cũ không còn trong thực đơn → mở `M12` để hỏi giữ lại hay xóa.
- Click **Sao chép danh sách** → copy nội dung vào clipboard + hiện phản hồi tại chỗ xác nhận.

---

### S8. Quản lý Phòng nấu cùng nhau (`/meals/room`)
**Nhiệm vụ:** Tạo hoặc tham gia nhóm nấu chung để dùng chung Thực đơn tuần và Danh sách đi chợ.

**Trạng thái 1 — Chưa có phòng (2 lối đi song song):**
1. **Khối Tạo phòng mới:** Ô nhập Tên phòng (có báo lỗi nếu sai) + nút **Tạo phòng**.
2. **Khối Tham gia phòng:** Mô tả ngắn + nút **Nhập mã mời**.

**Trạng thái 2 — Đã ở trong phòng:**
1. **Thanh đầu trang:** Nút **Quay lại Thư viện** (`S1`), Tên phòng, nhãn số lượng thành viên (`hiện tại / tối đa`), nhãn *Chủ phòng* (nếu đúng).
2. **Khối Lối tắt nhanh:** nút **Mở Thực đơn phòng** (`S5` scope phòng) và nút **Mở Danh sách đi chợ phòng** (`S6` scope phòng).
3. **Khối Mã mời** *(chỉ hiển thị cho Chủ phòng)*:
   - Mã mời 8 ký tự, ngày hết hạn (hoặc nhãn *Đã hết hạn*).
   - Nút **Sao chép mã** và nút **Tạo mã mời mới**.
4. **Danh sách Thành viên:**
   - Tên thành viên, nhãn *Chủ phòng* / *Tôi*.
   - *(Chỉ Chủ phòng thấy trên dòng thành viên khác)*: nút **Chuyển quyền chủ phòng** và nút **Xóa khỏi phòng**.
5. **Khu vực Rời / Xóa phòng:**
   - *Chủ phòng*: ghi chú (muốn rời cần chuyển quyền trước) + nút **Xóa phòng**.
   - *Thành viên*: nút **Rời phòng**.

**User Flow:**
- Nhập tên phòng → click **Tạo phòng** → chuyển sang Trạng thái 2 (vai trò Chủ phòng).
- Click **Nhập mã mời** → mở `M13 (Form tham gia phòng)` → nhập mã 8 ký tự → xác nhận → chuyển sang Trạng thái 2.
- Click **Sao chép mã** → copy mã vào clipboard + hiện phản hồi tại chỗ.
- Click **Tạo mã mời mới** / **Chuyển quyền chủ phòng** / **Xóa khỏi phòng** / **Rời phòng** / **Xóa phòng** → đều mở hộp thoại xác nhận tương ứng trong `M13`.

---

## 3. Đặc tả chi tiết 13 Form / Modal / Hộp thoại (M1 – M13)

### M1. Form Thêm / Sửa / Sao chép Công thức
*Mở từ: `S1` (Thêm), `S2` (Sửa / Sao chép), `S3` (Dán link lấy công thức).*

- **Chế độ 1 — Lấy từ link** *(chỉ có khi Thêm mới)*:
  - Ô nhập URL công thức.
  - Ghi chú số lượt lấy còn lại trong ngày.
  - Trạng thái lỗi (không đọc được dữ liệu, lỗi tải trang, trang chặn bot, hết lượt) → hiện nút **Thử lại** *(nếu lỗi tải)* và nút **Chuyển sang nhập tay**.
  - Trạng thái trùng URL → hiện cảnh báo tên công thức đã có + nút **Mở công thức đã có**.
  - Nút chính: **Lấy thông tin**.
- **Chế độ 2 — Nhập tay** *(dùng cho Thêm mới, Sửa, Sao chép)*:
  - Khối tổng hợp lỗi đầu form (nếu submit bị lỗi).
  - Banner thông báo *(khi vừa điền từ link)*: tên miền nguồn, danh sách trường còn thiếu cần bổ sung, cảnh báo nếu dữ liệu bị cắt ngắn.
  - Dòng lưu ý công thức được chia sẻ chung trong thư viện.
  - **Thông tin cơ bản:** Tên món, Số suất ăn, Loại món (6 loại — chọn loại món tự gợi ý *Khả năng bảo quản*).
  - **Danh sách Nguyên liệu** *(thêm/xóa từng dòng)*:
    - Mỗi dòng gồm: Tên nguyên liệu, Số lượng, Đơn vị (kèm gợi ý đơn vị phổ biến), Checkbox *"Vừa ăn"* (bật lên sẽ khóa số lượng & đơn vị), Loại nguyên liệu (*Nguyên liệu chính* / *Gia vị* — tự gợi ý theo tên), Nút xóa dòng.
    - Cảnh báo trực tiếp trên dòng nếu là dòng lấy từ link nhưng tách thiếu số lượng/đơn vị.
    - **Khối Trạng thái Calo của dòng nguyên liệu** (hiển thị thực phẩm & gam đang tính) + mục **Đổi** (đóng/mở được) để: chọn lại thực phẩm trong bảng dinh dưỡng (*Tự nhận / Không tính calo / Danh sách ~200 thực phẩm*) và nhập đè số gam thực tế.
    - Nút **Thêm nguyên liệu**.
  - **Cách làm:** Ô nhập nhiều dòng cho các bước thực hiện.
  - **Thời gian & Đặc tính:** Tổng thời gian (phút), Thời gian đứng bếp (phút, không vượt quá tổng thời gian), Độ cầu kỳ (*Nhanh / Vừa / Cầu kỳ*), Khả năng bảo quản (*Để được / Ăn ngay*).
  - **Thẻ (Tags):** Ô nhập thẻ mới (nhấn Enter để thêm), danh sách thẻ đã gắn (có nút xóa từng thẻ), danh sách thẻ gợi ý từ các thẻ đã dùng.
  - **Link nguồn:** Ô nhập URL *(nếu khi Lưu bị trùng link nguồn đã có → hiện cảnh báo + nút **Mở công thức đã có**)*.
- **Bảo vệ dữ liệu nhập dở:** Nếu đã có thay đổi mà người dùng đóng form → hỏi xác nhận *Tiếp tục sửa* hoặc *Bỏ thay đổi*.

### M2. Hộp thoại xác nhận phụ của M1
- **Xác nhận ghi đè khi lấy từ link:** xuất hiện nếu đang nhập dở ở *Nhập tay* rồi quay sang *Lấy từ link* bấm lấy → chọn *Giữ nội dung cũ* hoặc *Thay thế*.
- **Xác nhận rời form để mở công thức trùng:** xuất hiện nếu đang nhập dở và bấm *Mở công thức đã có* → chọn *Tiếp tục sửa* hoặc *Bỏ nội dung & mở*.

### M3. Form Lập tuần mới / Lập lại tuần / Chỉnh tùy chọn Thực đơn tuần
*Mở từ: `S5`.*
- **Các trường nhập liệu:**
  - Phương án nấu (3 lựa chọn kèm mô tả: *Nấu tối ăn cả trưa hôm sau*, *Nấu sáng*, *Nấu riêng từng bữa*).
  - Mẫu bữa ăn *(ẩn khi ở chế độ Chỉnh tùy chọn)*: *Đủ món* hoặc *1 món*.
  - Số người ăn *(mặc định là số thành viên nếu đang ở phạm vi Phòng)*.
  - Bật/tắt tùy chọn *Cuối tuần nấu cầu kỳ hơn*.
  - Bộ chọn nhiều **Ngày bận** trong tuần (T2–CN).
- **Hành động:** **Hủy** / **Lưu** (hoặc **Lập thực đơn**).

### M4. Luồng 2 bước: AI lập bản nháp Thực đơn tuần
*Mở từ: `S5` (nút AI lập bản nháp).*
- **Bước 1 — Cấu hình & Chọn công thức:**
  - Các tùy chọn tương tự `M3` (Phương án nấu, Mẫu bữa, Số người, Cuối tuần cầu kỳ, Ngày bận).
  - Danh sách công thức trong thư viện để tích chọn làm nguồn cho AI (có giới hạn tối thiểu / tối đa).
  - Hiển thị số lượt AI còn lại trong ngày.
  - Khi lỗi / hết lượt / bản nháp không đạt chất lượng → hiện banner lỗi + nút **Chuyển sang tự lập** (mở `M3`) và nút **Thử lại** *(ẩn nếu hết lượt)*.
  - Hành động: **Hủy** / **Tạo bản nháp**.
- **Trạng thái Loading:** hiển thị tiến trình chờ AI + nút **Hủy**.
- **Bước 2 — Xem trước bản nháp:**
  - Bộ chuyển từng ngày trong tuần để duyệt danh sách món AI xếp theo từng bữa.
  - Nếu có bữa bị bỏ qua (do ngày bận hoặc thiếu món phù hợp) → hiển thị lý do cụ thể.
  - Hành động: **Hủy**, **Tạo lại** *(kèm số lượt còn lại)*, **Áp dụng**.
- **Hộp thoại xác nhận ghi đè** *(khi tuần hiện tại đã có món)*: bấm **Áp dụng** sẽ hỏi xác nhận trước khi thay thế. Áp dụng xong đóng modal, cập nhật `S5` và hiện phản hồi tại chỗ có nút **Hoàn tác**.

### M5. Bộ chọn Công thức cho bữa ăn
*Mở từ: `S5` (Thêm món hoặc Đổi món trong một bữa).*
- **Tiêu đề ngữ cảnh:** nêu rõ đang Thêm hay Đổi món cho bữa nào, ngày nào.
- **Thành phần:** Ô tìm kiếm theo tên món + Bộ lọc theo Loại món *(khi Đổi món tự lọc sẵn theo loại món cũ)* + Danh sách công thức (hiển thị *Tên món, Độ cầu kỳ, Bảo quản, Calo/suất*).
- **Flow:** Click vào 1 công thức → đóng bộ chọn, cập nhật ngay vào `S5` và hiện phản hồi tại chỗ.

### M6. Form chỉnh Số suất của một món trong thực đơn
*Mở từ: `S5` (menu món → Chỉnh số suất).*
- **Thành phần:** Tên món *(kèm ghi chú nếu là món nấu gộp chung cặp bữa)*, Ô nhập số suất nguyên dương (trong giới hạn cho phép).
- **Hành động:** **Hủy** / **Lưu**.

### M7. Bộ chọn Chuyển món sang ngày / bữa khác
*Mở từ: `S5` (menu món → Chuyển sang...).*
- **Thành phần:** Tên món đang chuyển + Danh sách 7 ngày trong tuần, mỗi ngày có các nút khung bữa (*Trưa / Tối / Phụ*); vị trí hiện tại được đánh dấu và khóa.
- **Flow:** Click 1 ô ngày/bữa đích → chuyển món ngay, đóng modal, cập nhật `S5` và hiện phản hồi tại chỗ.

### M8. Hộp thoại xác nhận trên Thực đơn tuần
*Mở từ: `S5`.*
- **Xác nhận Lập lại tuần:** cảnh báo khoảng ngày bị ghi đè → *Giữ nguyên* / *Lập lại* (bấm Lập lại mở `M3`).
- **Xác nhận Xóa thực đơn tuần:** cảnh báo khoảng ngày bị xóa → *Giữ nguyên* / *Xóa tuần*.

### M9. Form Tạo Danh sách đi chợ mới
*Mở từ: `S6`.*
- **Thành phần:** Ô nhập Tên danh sách, Bộ chọn *Từ ngày* và *Đến ngày* (mặc định T2–CN tuần này, tối đa 14 ngày), dòng ghi chú chỉ tổng hợp nguyên liệu từ tuần đã duyệt.
- **Hành động:** **Hủy** / **Tạo danh sách** → thành công chuyển thẳng sang `S7`.

### M10. Form Đổi tên Danh sách đi chợ
*Mở từ: `S6` (menu danh sách → Đổi tên).*
- **Thành phần:** Ô nhập tên mới (điền sẵn tên hiện tại).
- **Hành động:** **Hủy** / **Lưu**.

### M11. Form Thêm / Sửa một món trong Danh sách đi chợ
*Mở từ: `S7` (Thêm món mua ngoài hoặc menu món → Sửa).*
- **Thành phần:** Ô nhập Tên món *(khi thêm mới, gõ tên sẽ tự gợi ý Nhóm hàng)*, Ô Số lượng, Ô Đơn vị, Bộ chọn Nhóm hàng (6 nhóm).
- **Hành động:** **Hủy** / **Lưu**.

### M12. Hộp thoại xác nhận xóa món thừa khi Cập nhật đi chợ
*Mở từ: `S7` (khi bấm Cập nhật từ thực đơn và có món cũ không còn trong thực đơn).*
- **Thành phần:** Tiêu đề nêu số lượng món thừa + danh sách tên các món đó.
- **Hành động:** **Giữ lại** / **Xóa các món này**.

### M13. Form Tham gia Phòng & Các hộp thoại xác nhận hành động nguy hiểm
*Mở từ: `S8` và `S4`.*
- **Form Tham gia Phòng:** Ô nhập mã mời 8 ký tự (tự viết hoa), báo lỗi inline nếu mã sai / hết hạn / phòng đầy + nút **Hủy** / **Tham gia**.
- **Hộp thoại xác nhận tiêu chuẩn** *(Tiêu đề + mô tả tác động + Hủy / Xác nhận)*: dùng cho *Đổi mã mời*, *Xóa thành viên*, *Chuyển quyền chủ phòng*, *Rời phòng*, và *Xóa hồ sơ sức khỏe* (`S4`).
- **Hộp thoại xác nhận có nhập lại tên:** dùng riêng cho **Xóa phòng** (bắt buộc nhập chính xác tên phòng mới kích hoạt nút *Xóa phòng*).

---

## 4. Các trạng thái chung xuyên suốt hệ thống

1. **Mạng ngoại tuyến (Offline):** Mọi thao tác ghi dữ liệu, gọi AI, import link đều cần có trạng thái bị vô hiệu hóa hoặc thông báo khi mất mạng.
2. **Thông báo phản hồi (phản hồi tại chỗ `FeedbackSlot`, thay toast từ feat-0092):** Cần thiết kế 3 dạng:
   - *Thông báo thường* (lưu, sao chép, nhận mua, duyệt tuần...).
   - *Thông báo lỗi*.
   - *Thông báo kèm nút Hoàn tác (Undo)* — dùng cho: xóa công thức (`S2`), xóa món trong thực đơn (`S5`), áp dụng bản nháp AI (`M4`), xóa danh sách đi chợ (`S6`).
3. **Loading / Pending:** Cả 8 màn hình đều cần trạng thái tải ban đầu (skeleton/loading) và trạng thái đang xử lý (pending/busy) trên nút khi gửi form.
