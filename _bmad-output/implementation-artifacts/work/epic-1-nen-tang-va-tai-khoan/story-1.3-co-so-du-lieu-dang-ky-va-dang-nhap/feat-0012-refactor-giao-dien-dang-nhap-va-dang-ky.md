---
id: feat-0012
type: feat
epic: "1"
story: "1.3"
title: "Refactor giao diện đăng nhập và đăng ký"
description: "Thiết kế lại form đăng ký/đăng nhập theo mockup Stitch và banner, token dự án, ô nhập viền 3:1, báo lỗi rõ, sáng/tối, mobile-first."
status: ready
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: 7c958173
blocked_by: [feat-0011]
blocked_reason: ""
related: [feat-0010:follows]
fr: [FR-1]
phu: [UX-DR14]
created: 2026-11-23 15:22
closed:
closed_by:
speckit_dir: specs/009-redesign-auth-forms
---

# feat-0012 — Refactor giao diện đăng nhập và đăng ký

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Thiết kế lại form đăng ký/đăng nhập theo mockup Stitch và banner, token dự án, ô nhập viền 3:1, báo lỗi rõ, sáng/tối, mobile-first.

## 2. Yêu cầu thô
Tôi đã cung cấp mockup và banner, tạo task refactor (thiết kế lại form đăng ký đăng nhập bằng skill ui-ux-pro-max).

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Duyệt thiết kế | Màu và token cho 2 màn lấy nguồn nào: Stitch (nút #256441, nền #FDF9F5) hay token dự án (accent #3F7D58, nền #FFFFFF)? | Giữ token dự án |
| 1 | Bố cục | Kiểu ô nhập: nền đặc như Stitch (#F7F3EF, không viền, focus vòng 2px) hay viền hairline 1px nền trắng theo MASTER? | Nền đặc như Stitch, thêm viền hairline mờ (đính chính ở vòng 4: viền đủ 3:1) |
| 1 | Tài nguyên và banner | Dùng ảnh banner nào khi mới có một ảnh sáng ngang 1024x474? | Dùng ảnh bạn gửi; desktop cắt object-cover; chế độ tối giảm sáng bằng CSS |
| 1 | Bố cục | Banner mobile tràn viền hay thụt lề; chia đôi ở màn rộng; màn /login suy từ /register? | Tràn viền mobile, chia đôi từ 768px, login suy từ register |
| 2 | Trạng thái lỗi, rỗng, tải | Chốt hành vi trạng thái: lỗi từng ô, tóm tắt lỗi, đang gửi, lỗi mạng, banner chưa tải? | Cả bốn: lỗi từng ô khi rời ô cộng khối tóm tắt có link; nút đang gửi vô hiệu có spinner; lỗi mạng có nút thử lại; banner chưa tải có nền pastel giữ chỗ |
| 2 | Truy cập | Những cam kết truy cập nào đưa vào tiêu chí chấp nhận? | Cả bốn: nhãn hiển thị, autocomplete đúng, cho dán và trình quản lý mật khẩu; focus vào khối tóm tắt role=alert, nút mắt aria-label và aria-pressed; vùng chạm từ 44px, vòng focus rõ, tương phản từ 4.5 tới 1 sáng và tối; tôn trọng prefers-reduced-motion, chữ phóng 200 phần trăm không vỡ |
| 2 | Chế độ sáng tối | Chế độ sáng tối cho hai màn này? | Theo cài đặt hệ thống, không có nút chuyển |
| 2 | Nội dung chữ | Nội dung chữ dùng thế nào? | Dùng chữ của Stitch cho /register; /login giữ Chào bạn quay lại |
| 3 | Tái sử dụng registry | Cấu trúc UI mới so với AuthForm, actions, route hiện có? | Mở rộng: shadcn Input, Button, Label cộng PasswordField, FormErrorSummary, AuthShell |
| 3 | Phạm vi và loại trừ | Xác nhận các mục phạm vi và loại trừ? | Thêm ô nhập lại mật khẩu kiểm khớp ở server (Zod) không đổi DB; bỏ khỏi sản phẩm thanh xem trước, bảng token, mã xuất mẫu, Tailwind CDN, Material Symbols (dùng Lucide); bỏ bóng đổ trên nút và gradient chữ trên banner; không thêm quên mật khẩu, ghi nhớ tôi, đăng nhập mạng xã hội, không đổi phạm vi backend |
| 3 | Dữ liệu và cách ly người dùng | Có đụng DB, migration hay cách ly người dùng không? | Không áp dụng: không đổi DB, migration, cookie, proxy, AD-1; người dùng xác nhận ở câu Phạm vi chọn không đổi DB và không đổi phạm vi backend |
| 3 | Lỗi và ca biên | Ca biên nào phải xử lý và có kiểm? | Cả bốn: email trùng thông báo chung; mật khẩu có dấu cách hoặc rất dài tối đa 128, tên toàn dấu cách, email hoa thường; link chuyển trang giữ next, đã đăng nhập vào /login thì về trang chủ, bấm hai lần; banner lỗi tải hoặc không có ảnh form vẫn dùng được không dịch bố cục |
| 3 | Kiểm thử | Kiểm thử chấp nhận các mục nào? | Vitest cho Zod (confirmPassword, chuẩn hóa) cộng ảnh chụp thật 390/768/1280 sáng tối cả login và register; không chọn script đo tương phản riêng (đo tương phản ghi trong ui-ux-pro-max.md) |
| 3 | Phụ thuộc và rủi ro | Cho phép cài phụ thuộc và tối ưu banner không? | Cho phép cài shadcn (Label, Button, Input) và phụ thuộc Radix, cva cần thiết qua pnpm; tối ưu banner từ 338 KB xuống tối đa 150 KB WebP, khai báo width và height, next/image priority |
| 4 | Duyệt thiết kế | Mockup bổ sung (login, tối, tablet và desktop, đang gửi, lỗi mạng, banner của bạn) đã đúng ý để làm căn cứ tạo task chưa? | Đúng ý, tiến tới bước duyệt |
| 4 | Truy cập | Đính chính: viền hairline mờ chỉ đạt 1,22 tới 1 nên xử lý viền ô nhập thế nào? | Viền đủ 3:1: #928D85 sáng, #77736B tối |
| 4 | Phụ thuộc và rủi ro | Màu viền ô là token mới (--color-border-field) nên thêm token thế nào khi validate.py đối chiếu DESIGN.md và MASTER.md? | Thêm vào cả DESIGN.md và MASTER.md trong task này |

## 4. Phân tích và gợi ý
Phân tích: (1) Stitch lệch MASTER ở nút #256441, nền kem, ô không viền, bóng nút, gradient chữ banner, Material Symbols, Tailwind CDN: theo quyết định người dùng chỉ lấy bố cục, nội dung, trạng thái; token dự án thắng (luật AGENTS.md); (2) viền hairline chỉ 1,22:1 nên ô nhập dùng token mới border-field (#928D85 sáng, #77736B tối) đạt 3:1; token phải có trong DESIGN.md và MASTER.md vì validate.py đối chiếu tập mã hex hai file; (3) shadcn CLI có thể ghi đè globals.css và components.json: xem diff trước khi giữ; (4) React 19 xóa ô sau action: giữ giá trị email/tên bằng state client (đã làm ở feat-0010), mật khẩu luôn bị xóa; (5) confirmPassword chỉ kiểm, không lưu; thông điệp lỗi cụ thể cho đăng ký, chung cho đăng nhập và email trùng; (6) lỗi mạng: action bắt ngoại lệ không phải APIError và trả trạng thái lỗi để hiện nút thử lại; (7) banner 338 KB cần xuống ≤150 KB bằng cwebp/sips; next/image cần width/height và priority, nền pastel giữ chỗ; chế độ tối dùng filter CSS nên không cần ảnh mới; (8) chỉ có bản ngang sáng nên desktop cắt object-position phải; (9) không chọn script đo tương phản: đo thủ công ghi vào ui-ux-pro-max.md và đo lại bản thật bằng ảnh chụp; (10) task này là lần dùng thật đầu tiên của cổng mới: cần ảnh chụp 390/768/1280 × sáng/tối cho cả login và register khi đóng; (11) phụ thuộc mới Radix Label, class-variance-authority qua shadcn: ghi phiên bản vào Stack.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| route:/login, route:/register (active) | đổi giao diện hai trang | giống: cùng đường dẫn và proxy; khác: dùng AuthShell và form mới | cao | Tái sử dụng | giữ route, tên file và URL; chỉ đổi nội dung trang | Mở rộng: shadcn Input, Button, Label cộng PasswordField, FormErrorSummary, AuthShell |
| act:loginAction, act:registerAction, act:logoutAction (active) | thêm confirmPassword, trạng thái lỗi theo ô, lỗi mạng | giống: cùng đăng nhập và đăng ký; khác: kết quả trả về có lỗi theo ô và lỗi mạng | cao | Mở rộng | giữ chữ ký FormData, mở rộng kiểu AuthFormState; logoutAction giữ nguyên | Mở rộng: shadcn Input, Button, Label cộng PasswordField, FormErrorSummary, AuthShell |
| fn:t, const:vi (active) | thêm khóa chữ mới | giống hoàn toàn | cao | Mở rộng | chỉ thêm khóa vào vi.ts, không đổi hàm t | Dùng chữ của Stitch cho /register; /login giữ Chào bạn quay lại |
| fn:safeNext, fn:isPublicPath (active) | giữ next khi chuyển trang | giống hoàn toàn | cao | Tái sử dụng | không đổi hàm | Cả bốn ca biên đã chọn, trong đó giữ next khi chuyển trang |
| fn:cn (active) | dùng trong shadcn Input, Button, Label | giống hoàn toàn | cao | Tái sử dụng | components.json đã trỏ utils về cn | Mở rộng: shadcn Input, Button, Label cộng PasswordField, FormErrorSummary, AuthShell |
| cmp:EmptyState, cmp:Card (planned) | PasswordField, FormErrorSummary, AuthShell | khác mục đích: không có thành phần ô mật khẩu, tóm tắt lỗi hay khung banner trong registry | cao | Tạo mới | đăng ký cmp:PasswordField, cmp:FormErrorSummary, cmp:AuthShell tại src/components/shared | Mở rộng: shadcn Input, Button, Label cộng PasswordField, FormErrorSummary, AuthShell |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Phạm vi: giao diện hai trang xác thực + token + banner; không đổi DB, cookie, proxy, backend. Vị trí theo docs/project-state/locations.md (UI nền shadcn ở src/components/ui, UI dùng chung ở src/components/shared, trang ở src/app/(auth)); thêm dòng cho tài nguyên tĩnh public/auth.
1. Cài shadcn (Button, Input, Label) bằng pnpm (PATH ưu tiên /opt/homebrew/bin); xem diff globals.css và components.json trước khi giữ; ghi phiên bản Radix Label, class-variance-authority vào Stack của ARCHITECTURE-SPINE.md.
2. Token: thêm border-field (#928D85 sáng, #77736B tối) vào front matter DESIGN.md và bảng màu MASTER.md; globals.css thêm --border-field, --surface-subtle và biến tối tương ứng; validate.py xanh.
3. Banner: tối ưu design/assets/banner-wide.webp từ 338 KB xuống tối đa 150 KB bằng cwebp/sips, đặt tại public/auth/banner-wide.webp; next/image có width 1024, height 474, priority, nền pastel giữ chỗ; chế độ tối dùng filter CSS giảm sáng.
4. Thành phần: src/components/ui (button, input, label theo shadcn, chỉnh pill 48px, ô nền đặc + viền border-field); src/components/shared (PasswordField client có nút hiện/ẩn Lucide, FormErrorSummary role=alert có link và focus, AuthShell chia đôi từ 768px); AuthForm viết lại dùng các thành phần trên.
5. src/features/auth/schema.ts: registerSchema thêm confirmPassword kiểm khớp, tên trim không rỗng, mật khẩu 8-128 không cắt; actions.ts mở rộng AuthFormState có fieldErrors và lỗi mạng; loginAction/registerAction vẫn Server Actions, lỗi đăng nhập chung và email trùng chung.
6. src/lib/i18n/vi.ts: thêm khóa chữ mới (eyebrow, placeholder, gợi ý mật khẩu, nhãn nút mắt, đang gửi, lỗi mạng, thử lại, alt banner).
7. Trang: src/app/(auth)/layout.tsx dùng AuthShell; login và register dùng AuthForm; link chuyển trang giữ ?next; đã đăng nhập vào /login về trang chủ (proxy đã có, kiểm lại).
8. Test: tests/unit cho schema (confirmPassword, chuẩn hóa email, tên toàn dấu cách, mật khẩu dấu cách và 128); chụp ảnh thật bằng trình duyệt trong app 390/768/1280 sáng tối cho login và register vào design/<id>/screens/ (tên chứa độ rộng và light hoặc dark); đo lại tương phản bản thật, ghi vào report.
9. Registry (khi in-progress): add cmp:PasswordField, cmp:FormErrorSummary, cmp:AuthShell; update act:loginAction, act:registerAction, route:/login, route:/register; thêm dòng public/auth vào locations.md.
10. Kiểm: pnpm test, lint, build, tsc, registry check, validate.
Không làm: quên mật khẩu, ghi nhớ tôi, đăng nhập mạng xã hội, nút đổi sáng tối, đổi DB hay backend, sao chép HTML của Stitch, Tailwind CDN, Material Symbols, bóng đổ nút, gradient chữ trên banner.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0012/](design/feat-0012/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0012/ui-ux-pro-max.md](design/feat-0012/ui-ux-pro-max.md)
- Mã duyệt: `7c958173` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0012/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt 7c958173 — nguyên văn người dùng: «duyệt 7c958173» (2026-11-23 15:22)

## 8. Phạm vi và tiêu chí chấp nhận
- Cho màn /register và /login ở 390px, khi mở trang, thì banner tràn viền 180px bo góc dưới 24px, tiêu đề, form, nút chính nằm ngay dưới ô cuối (không sticky), liên kết chuyển trang bên dưới; từ 768px banner chiếm nửa trái, form căn giữa nửa phải rộng tối đa 400px.
- Cho ô nhập, khi quan sát, thì nền đặc, viền 1px đạt 3:1 (token border-field), cao 48px, focus nền trắng + viền accent + vòng 2px; không bóng đổ, không gradient.
- Cho ô mật khẩu, khi bấm nút mắt, thì hiện/ẩn mật khẩu, nút có aria-label và aria-pressed, vùng chạm 48px; đăng ký có gợi ý độ dài đổi sang dấu ✓ khi đủ 8 ký tự và ô nhập lại mật khẩu.
- Cho biểu mẫu có lỗi, khi gửi, thì lỗi theo ô nằm dưới ô sai, khối tóm tắt (role=alert) có link tới ô và nhận focus; đăng nhập sai chỉ một lỗi chung; email trùng thông báo chung; lỗi mạng hiện thông báo thân thiện kèm nút thử lại; nút vô hiệu và có spinner khi đang gửi.
- Cho nhập lại mật khẩu không khớp, khi gửi, thì server từ chối bằng Zod; email chuẩn hóa chữ thường; tên toàn dấu cách bị từ chối; mật khẩu có dấu cách và tối đa 128 ký tự được chấp nhận, không bị cắt.
- Cho chế độ tối của hệ thống, khi mở trang, thì dùng token tối của dự án, banner giảm sáng, tương phản chữ từ 4.5:1 và viền ô từ 3:1.
- Cho ảnh banner lỗi tải hoặc chưa tải, khi mở trang, thì form vẫn dùng được và bố cục không dịch.
- Cho prefers-reduced-motion, khi bật, thì không hiệu ứng chuyển ngoài đổi màu tức thì.
- Cho banner trong public/auth, khi build, thì dung lượng tối đa 150 KB, width/height khai báo, next/image priority.
- Cho DESIGN.md và MASTER.md, khi chạy validate.py, thì tập mã hex khớp (có border-field).
- pnpm test, lint, build, registry.py check, validate.py xanh; ảnh chụp thật 390/768/1280 sáng và tối cho login và register có trong design/<id>/screens/.

## 9. Checklist
- [ ] Cài shadcn Button, Input, Label và phụ thuộc cần thiết; xem diff globals.css, components.json; ghi phiên bản vào Stack
- [ ] Token border-field: DESIGN.md, MASTER.md, globals.css (sáng và tối); validate.py xanh
- [ ] Tối ưu banner xuống tối đa 150 KB WebP, đặt public/auth, next/image có width, height, priority, nền pastel giữ chỗ
- [ ] src/components/ui: button, input, label chỉnh theo token (pill 48px, ô nền đặc + viền border-field)
- [ ] src/components/shared: PasswordField (hiện/ẩn, aria-pressed), FormErrorSummary (role=alert, link, focus), AuthShell (mobile tràn viền, chia đôi từ 768px)
- [ ] schema.ts và actions.ts: confirmPassword, chuẩn hóa, lỗi theo ô, lỗi mạng, lỗi chung giữ nguyên cho đăng nhập và email trùng
- [ ] vi.ts: khóa chữ mới; AuthForm viết lại; trang (auth) dùng AuthShell; link chuyển trang giữ next
- [ ] Trạng thái: đang gửi vô hiệu có spinner, lỗi mạng có nút thử lại, banner lỗi tải không dịch bố cục, prefers-reduced-motion
- [ ] Vitest cho schema và logic; ca biên (dấu cách, 128, email hoa, tên dấu cách)
- [ ] Chụp ảnh thật 390/768/1280 sáng tối cho login và register vào design/<id>/screens/; đo lại tương phản bản thật, ghi vào report
- [ ] Registry: add cmp:PasswordField, cmp:FormErrorSummary, cmp:AuthShell; update act:loginAction, act:registerAction, route:/login, route:/register; locations.md thêm public/auth
- [ ] Kiểm: pnpm test, lint, build, tsc, registry check, validate

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ cmp:PasswordField
+ cmp:FormErrorSummary
+ cmp:AuthShell
~ act:loginAction
~ act:registerAction
~ route:/login
~ route:/register

## 11. Nhật ký task
- 2026-11-23 15:22 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.

## 12. Kết quả và Report
_Chưa hoàn thành. Điền khi đóng task: đã làm gì, kiểm thử, lệch so với kế hoạch, việc còn lại._

### Kết quả code-review
_Chưa review._
