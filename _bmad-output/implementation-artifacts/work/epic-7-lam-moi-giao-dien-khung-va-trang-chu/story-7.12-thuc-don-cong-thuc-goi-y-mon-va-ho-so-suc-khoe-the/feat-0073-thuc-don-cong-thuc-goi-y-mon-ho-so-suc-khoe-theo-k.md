---
id: feat-0073
type: feat
epic: "7"
story: "7.12"
title: "Thực đơn: Công thức, Gợi ý món, Hồ sơ sức khỏe theo kiểu mới"
description: "Làm mới giao diện Thư viện, Chi tiết, biểu mẫu Công thức, Gợi ý món và Hồ sơ sức khỏe theo mockup, giữ nguyên hành vi."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 15215c4d
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR10, UX-DR3, UX-DR10, UX-DR12]
created: 2026-12-03 18:05
closed: 2026-12-03 19:42
closed_by: agent
speckit_dir: specs/072-meals-ui-redesign
---

# feat-0073 — Thực đơn: Công thức, Gợi ý món, Hồ sơ sức khỏe theo kiểu mới

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Làm mới giao diện Thư viện, Chi tiết, biểu mẫu Công thức, Gợi ý món và Hồ sơ sức khỏe theo mockup, giữ nguyên hành vi.

## 2. Yêu cầu thô
> thực hiện task update giao diện trước các update tính năng này (giao diện mới đã bao gồm update về công thức)
> mockup đặt ở /Users/trong/Downloads/stitch_b_ng_i_u_khi_n_thanh_l_ch
> và mô tả userflow đặt ở /Users/trong/Projects/life-manager/docs/dac-ta-ui-thuc-don.md
> kiểm tra các mockup đã đủ chưa, chú ý xóa các text M1, M2,...

> Dựng theo đặc tả

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Duyệt thiết kế | Phần mockup còn thiếu xử lý thế nào? | Dựng theo đặc tả |
| 1 | Phụ thuộc và rủi ro | Giao diện Thực đơn gồm 8 màn và 13 hộp thoại. Chia task thế nào? | 3 task (Recommended) |
| 1 | Phạm vi và loại trừ | Chỉ đổi giao diện, giữ nguyên hành vi, dữ liệu và Server Action; ảnh công thức để task sau? | Đúng, chỉ giao diện (Recommended) |
| 1 | Tái sử dụng registry | Viết lại giao diện trong component Thực đơn hiện có, dùng shadcn và AppShell sẵn có, không tạo bảng hay Server Action mới? | Đồng ý (Recommended) |
| 1 | Phạm vi và loại trừ | Mockup lệch app ở loại món, mục tiêu AI, nút Thêm ảnh, chữ video, nút màu nhấn trên thẻ gợi ý. Xử lý thế nào? | Theo app (Recommended) |
| 2 | Dữ liệu và cách ly người dùng | Không đổi bảng, truy vấn, Server Action hay quyền; quyền theo người tạo và theo Phòng giữ như hiện tại? | Đúng (Recommended) |
| 2 | Lỗi và ca biên | Đặc tả nêu hành vi mà app chưa có thì làm gì? | Ghi lại, task riêng (Recommended) |
| 2 | Kiểm thử | tsc, lint, Vitest, test:db, build, e2e liên quan xanh; ảnh thật 390/768/1280 sáng và tối? | Đồng ý (Recommended) |
| 2 | Phụ thuộc và rủi ro | Thứ tự Công thức, Thực đơn tuần, Đi chợ và Phòng; task công thức có ảnh làm khi nào? | Sau cả 3 task (Recommended) |
| 3 | Bố cục | Theo mockup trong vùng nội dung, giữ khung app; chỗ thiếu dựng theo đặc tả; hộp thoại điện thoại mở từ dưới, desktop ở giữa hoặc cạnh phải? | Đồng ý (Recommended) |
| 3 | Trạng thái lỗi, rỗng, tải | Khung xương khi tải, nút khóa khi đang gửi, rỗng và lỗi theo đặc tả, mất mạng dùng dải báo chung, Hoàn tác như hiện tại? | Đồng ý (Recommended) |
| 3 | Truy cập | Vùng chạm 44px, bàn phím, nhãn cho nút icon, kéo thả có menu Chuyển sang thay thế, tôn trọng giảm chuyển động? | Đồng ý (Recommended) |
| 3 | Chế độ sáng tối | Dùng token màu dự án (DESIGN.md thắng), không chép mã màu mockup; sáng và tối đạt tương phản? | Đồng ý (Recommended) |
| 4 | Nội dung chữ | Giữ chuỗi vi.ts, chỉ thêm hoặc sửa chỗ bố cục mới cần; không đưa dữ liệu mẫu, nhãn M1/M2, chú thích mockup vào app? | Đồng ý (Recommended) |
| 4 | Tài nguyên và banner | Không tải ảnh, font, CSS ngoài; dùng font và icon dự án; không thêm banner hay ảnh minh họa? | Đồng ý (Recommended) |
| 4 | Duyệt thiết kế | Bộ 32 mockup đã xóa nhãn M là thiết kế đã duyệt, kèm các điều chỉnh trên? | Đúng, đã duyệt (Recommended) |

## 4. Phân tích và gợi ý
- Làm đầu tiên.
- Hồ sơ 071 (công thức tách bước, có ảnh) làm sau cả 3 task giao diện.
- `RecipeSheet` (khoảng 1.150 dòng) còn được mở từ Gợi ý món; giữ bảo vệ dữ liệu nhập dở và lịch sử Back.
- Mockup biểu mẫu trên điện thoại chia 4 tab: tóm tắt lỗi phải chuyển đúng tab và đưa tiêu điểm tới ô sai.
- Mockup chi tiết có ảnh bước: dựng bố cục không ảnh.
- Thiếu trong mockup: Góc nhìn không phải người tạo ở trang chi tiết trên điện thoại.
- Thiếu trong mockup: Thư viện rỗng; đang tải và đang xử lý.
- Thiếu trong mockup: Gợi ý món: đang hỏi, AI tắt, hết lượt, không có kết quả, lỗi.
- Thiếu trong mockup: Hồ sơ trống, tóm tắt lỗi, xác nhận xóa hồ sơ; tóm tắt lỗi biểu mẫu Công thức.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:RecipeLibrary, cmp:RecipeDetail, cmp:CalorieCard | Kiểu mới cho Thư viện và Chi tiết | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Đồng ý (Recommended) |
| cmp:RecipeSheet, cmp:RecipeImportPanel, cmp:IngredientCalorie | Kiểu mới cho biểu mẫu Công thức | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Đồng ý (Recommended) |
| cmp:DishSuggest, cmp:HealthProfileForm | Kiểu mới cho Gợi ý món và Hồ sơ sức khỏe | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Đồng ý (Recommended) |
| cmp:Sheet, cmp:Skeleton, cmp:EmptyState, cmp:OfflineBanner, cmp:FormErrorSummary | Dùng cho trạng thái và hộp thoại | Giống | Cần | Tái sử dụng | Thành phần dùng chung đã có | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Component sửa: `RecipeLibrary`, `RecipeDetail`, `CalorieCard`, `IngredientCalorie`, `RecipeSheet`, `RecipeImportPanel`, `DishSuggest`, `HealthProfileForm` trong `src/features/meals/components/`; trang `/meals`, `/meals/recipes/[id]`, `/meals/suggest`, `/meals/health` trong `src/app/(site)/meals/`.
- Dùng `src/components/ui/*` (shadcn) và `src/components/shared/*` sẵn có. Không đổi hành vi thành phần dùng chung đang phục vụ trang khác.
- Đọc hướng dẫn trong `node_modules/next/dist/docs/` trước khi thêm khung chờ (Suspense hoặc `loading.tsx`).
- Không migration, không đổi Server Action, truy vấn hay logic thuần.
- Component nhỏ mới (nếu cần) đặt trong thư mục trên và đăng ký registry.
- Chỉ đổi giao diện: giữ nguyên hành vi, dữ liệu, truy vấn, Server Action, quyền theo người tạo và theo Phòng (AD-1). Không migration.
- Vùng nội dung theo mockup trong `design/`; giữ `AppShell` (thanh bên, thanh trên, tab điện thoại) hiện có. Chỗ mockup thiếu dựng theo `docs/dac-ta-ui-thuc-don.md` cùng phong cách.
- Mỗi màn có khung xương khi tải; nút gửi bị khóa kèm chỉ báo khi đang xử lý; có trạng thái rỗng và lỗi theo đặc tả; mất mạng dùng dải báo chung và chặn ghi; Hoàn tác như hiện tại.
- Chỉ dùng token màu dự án, sáng và tối đạt tương phản 4,5:1; vùng chạm ≥ 44px; dùng được bằng bàn phím; nút chỉ có icon có nhãn; tôn trọng giảm chuyển động.
- Một nút chính mỗi màn; hành động trong thẻ là liên kết chữ gọn.
- Chuỗi giao diện ở `src/lib/i18n/vi.ts`, giữ chuỗi hiện có; không đưa dữ liệu mẫu, nhãn M1/M2 hay chú thích dành cho người xem mockup vào app.
- Không tải ảnh, font, CSS từ nguồn ngoài của mockup; không thêm banner hay ảnh minh họa; không chép mã mockup (CDN Tailwind, script nội tuyến).
- Hành vi có trong đặc tả mà app chưa có: không làm ở task này, liệt kê trong report để lập task riêng.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0073/](design/feat-0073/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0073/ui-ux-pro-max.md](design/feat-0073/ui-ux-pro-max.md)
- Mã duyệt: `15215c4d` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0073/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 15215c4d — nguyên văn người dùng: «duyệt 15215c4d» (2026-12-03 18:05)

## 8. Phạm vi và tiêu chí chấp nhận
- Các màn `/meals`, `/meals/recipes/[id]`, `/meals/suggest`, `/meals/health` và hộp thoại của chúng đúng bố cục mockup ở 390, 768, 1280, sáng và tối; không cuộn ngang.
- Mọi luồng trong đặc tả mà app đang có vẫn chạy đúng như trước.
- Đủ trạng thái tải, đang xử lý, rỗng, lỗi, mất mạng.
- tsc, eslint, Vitest, test:db, build và e2e liên quan đều xanh; không bỏ ca kiểm thử.
- Loại trừ: đổi nghiệp vụ, dữ liệu, ảnh công thức, khung app, thẻ Bữa tối ở trang chủ.

## 9. Checklist
- [x] RecipeLibrary theo mockup, đủ rỗng và không có kết quả
- [x] RecipeDetail, CalorieCard theo mockup, đúng góc nhìn người tạo và người khác
- [x] RecipeSheet, RecipeImportPanel, IngredientCalorie theo mockup; kiểm tóm tắt lỗi, ghi đè, rời biểu mẫu, trùng link
- [x] DishSuggest đủ các trạng thái; thẻ dùng liên kết chữ
- [x] HealthProfileForm theo mockup; kiểm lưu, xóa, lỗi
- [x] Khung xương, đang xử lý, rỗng, lỗi, mất mạng cho các màn của task
- [x] className gốc mang tên component (AD-10); chuỗi ở vi.ts; chỉ dùng token màu
- [x] Vùng chạm >= 44px; bàn phím và trình đọc màn hình dùng được; chữ 200% không vỡ; giảm chuyển động
- [x] Cách ly người dùng: test:db hiện có xanh, quyền người tạo và Phòng không đổi
- [x] tsc, eslint, vitest, test:db, build, e2e liên quan đạt
- [x] Ảnh 390/768/1280 sáng và tối trong design/<id>/screens/
- [x] Report liệt kê hành vi trong đặc tả mà app chưa có
- [x] Cập nhật registry; validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

~ cmp:RecipeLibrary
~ cmp:RecipeDetail
~ cmp:CalorieCard
~ cmp:IngredientCalorie
~ cmp:RecipeSheet
~ cmp:RecipeImportPanel
~ cmp:DishSuggest
~ cmp:HealthProfileForm

## 11. Nhật ký task
- 2026-12-03 18:05 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-03 18:42 · started · ready → in-progress
- 2026-12-03 19:41 · review · in-progress → review
- 2026-12-03 19:42 · done · Thực đơn: làm mới giao diện Thư viện, Chi tiết, biểu mẫu Công thức, Gợi ý món và Hồ sơ sức khỏe theo mockup

## 12. Kết quả và Report
### Đã làm
- **Thư viện Công thức (`/meals`, `RecipeLibrary`)**: Chuyển sang bố cục toàn chiều rộng theo mockup mới, giữ nguyên `AppShell`; bổ sung tiêu đề phụ, nhóm 5 thẻ lối tắt điều hướng (2 cột trên điện thoại, thẻ Gợi ý món trải 2 cột; 5 cột trên desktop), khung tìm kiếm có icon + hàng chip lọc `Tất cả`, `Của tôi` và các thẻ, lưới danh sách công thức 2 cột trên màn hình rộng kèm nhãn `Của tôi`, nhãn bảo quản có icon và trạng thái rỗng/không có kết quả/xem thêm có spinner; cập nhật `LibrarySkeleton` khớp bố cục mới.
- **Chi tiết Công thức (`/meals/recipes/[id]`, `RecipeDetail`, `CalorieCard`)**: Bố cục 2 cột (trái 5/12: thẻ `CalorieCard` 2 ô chỉ số `cả món` và `mỗi suất` + mục `Xem cách tính` đóng/mở + danh sách nguyên liệu chính và gia vị; phải 7/12: các bước làm đánh số không ảnh + link nguồn); thanh trên có nút hành động trực tiếp (`Sửa`, `Tạo bản sao`, `Xóa`) trên desktop và menu `⋯` trên điện thoại cho người tạo, nút `Tạo bản sao` cho người không phải tác giả; cập nhật `DetailSkeleton`.
- **Biểu mẫu Công thức (`RecipeSheet`, `RecipeImportPanel`, `IngredientCalorie`)**: Mở rộng hộp thoại desktop 2 cột (`md:w-[56rem]`) chia thẻ `Thông tin cơ bản`, `Nguyên liệu` (kèm badge ước tính calo trực tiếp), `Cách làm`, `Thời gian & Đặc tính`, `Thẻ & Link nguồn`; điện thoại chia 4 tab phần kèm chấm báo lỗi và tự động chuyển đúng tab + đưa tiêu điểm tới ô sai khi bấm vào `FormErrorSummary` hoặc khi trùng link nguồn; giữ nguyên bảo vệ dữ liệu nhập dở, lịch sử Back, hộp thoại ghi đè và rời biểu mẫu.
- **Gợi ý món (`/meals/suggest`, `DishSuggest`)**: Bố cục 2 cột (trái 5/12: form chọn mục tiêu theo app, mục tiêu khác, nguyên liệu đang có, hộp minh bạch dữ liệu/lượt còn lại và 1 nút chính duy nhất `Gợi ý món`; phải 7/12: kết quả tối đa 6 món với 3 liên kết chữ gọn trong mỗi thẻ, khung xương khi đang hỏi AI, trạng thái chờ/rỗng/hết lượt/AI tắt/lỗi); cập nhật `SuggestSkeleton`.
- **Hồ sơ sức khỏe (`/meals/health`, `HealthProfileForm`)**: Bố cục 2 cột (trái 4/12: thẻ tóm tắt mức calo đã lưu hoặc thẻ trạng thái trống; phải 8/12: chuyển chế độ `App tính`/`Tự nhập`, khung sàng lọc đối tượng loại trừ, lưới chỉ số cơ thể 2 cột, khối xem trước calo và thanh hành động `Xóa hồ sơ`/`Lưu` kèm hộp thoại xác nhận xóa); cập nhật `HealthSkeleton`.
- **Chuỗi và token**: Chỉ bổ sung chuỗi cần thiết trong `src/lib/i18n/vi.ts`, dùng hoàn toàn token màu dự án (`DESIGN.md`), giữ `className` gốc mang tên component (AD-10), vùng chạm ≥ 44px và tôn trọng `prefers-reduced-motion`.

### Kiểm thử & Ảnh chụp thật
- `./node_modules/.bin/tsc --noEmit`: xanh (0 lỗi).
- `./node_modules/.bin/eslint` trên toàn bộ file sửa: xanh (0 lỗi, 0 cảnh báo).
- `./node_modules/.bin/vitest run`: xanh (36/36 file, 336/336 test).
- `./node_modules/.bin/vitest run -c vitest.db.config.mts` (`test:db`): xanh (18/18 file, 160/160 test, bao gồm `meals.test.ts`, `meal-import.test.ts`, `meal-health.test.ts`, `meal-ai.test.ts`, `isolation.test.ts`).
- `node ./node_modules/next/dist/bin/next build --webpack`: xanh (compile + TypeScript + 24/24 trang tĩnh).
- `./node_modules/.bin/playwright test`: xanh (1/1 smoke e2e).
- Ảnh chụp thật lưu tại `design/feat-0073/screens/`: `390-light.png`, `390-dark.png`, `768-light.png`, `768-dark.png`, `1280-light.png`, `1280-dark.png` (và ảnh bổ sung `detail-1280-light.png`, `detail-390-dark.png`, `sheet-1280-light.png`, `sheet-390-light.png`, `suggest-1280-light.png`, `suggest-390-dark.png`, `health-1280-light.png`, `health-390-dark.png`). Kiểm tra `scrollWidth <= innerWidth` đạt ở mọi độ rộng 390, 768, 1280 cả sáng và tối.

### Lệch so với kế hoạch / mockup (đã thống nhất)
- Không dựng tách bước làm, nút thêm ảnh, ảnh bước, ảnh đại diện công thức (thuộc hồ sơ 071, làm sau cả 3 task giao diện Thực đơn).
- Giữ loại món, mục tiêu AI và hạn mức lượt (20 lượt nhập link, 10 lượt AI) theo logic hiện tại của app; bỏ chữ "video" ở tab nhập link; dùng liên kết chữ gọn trong thẻ Gợi ý món thay vì nút màu nhấn để đảm bảo mỗi màn 1 nút chính.
- Không thêm truy vấn mới ở `/meals` cho số đếm đi chợ, tên phòng hay mục tiêu calo trên 5 thẻ lối tắt; dùng mô tả ngắn tĩnh từ `vi.ts`.

### Hành vi trong đặc tả mà app chưa có (để lập task riêng)
1. Tách bước làm thành từng bước có tiêu đề, đổi thứ tự bước và đính kèm ảnh bước / ảnh đại diện công thức từ link (hồ sơ 071).
2. Hiển thị dữ liệu tóm tắt động (tiến độ đi chợ tuần này, tên Phòng nấu chung, mức kcal mục tiêu/ngày) ngay trên các thẻ lối tắt ở trang `/meals` (cần mở rộng truy vấn `/meals`).
3. Nút xóa nhanh từng thẻ/bộ lọc riêng lẻ trên thanh tìm kiếm ngoài nút `Xóa lọc`.

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát diff, kiểm tra AD-1..10, i18n, token màu, vùng chạm >= 44px, ảnh chụp thật 390/768/1280 sáng/tối không cuộn ngang; đã xử lý 2 điểm nhỏ về truncate thẻ lối tắt và legend trong fieldset. 0 phát hiện mở.

