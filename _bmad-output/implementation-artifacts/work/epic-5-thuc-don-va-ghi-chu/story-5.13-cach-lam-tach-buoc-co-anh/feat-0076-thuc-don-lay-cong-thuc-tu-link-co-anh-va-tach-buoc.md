---
id: feat-0076
type: feat
epic: "5"
story: "5.13"
title: "Thực đơn: lấy công thức từ link có ảnh và tách bước rõ ràng"
description: "Lấy công thức từ link giữ tên bước, ảnh từng bước và ảnh đại diện; lưu ảnh trong Postgres; soạn và xem Cách làm theo từng bước; xóa công thức cũ khi migrate."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: cab76baa
blocked_by: []
blocked_reason: ""
related: [feat-0046:follows, feat-0044:relates, feat-0073:follows]
fr: [FR-34, FR-43]
phu: []
created: 2026-12-03 20:25
closed: 2026-12-03 20:55
closed_by: agent
speckit_dir: specs/071-recipe-steps-images
---

# feat-0076 — Thực đơn: lấy công thức từ link có ảnh và tách bước rõ ràng

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Lấy công thức từ link giữ tên bước, ảnh từng bước và ảnh đại diện; lưu ảnh trong Postgres; soạn và xem Cách làm theo từng bước; xóa công thức cũ khi migrate.

## 2. Yêu cầu thô
"tạo task import từ link có ảnh và tách bước rõ ràng". Trước đó: "tôi muốn phần cách làm của mình có hình ảnh và từng bước được tách rõ ràng"; "mục tiêu là import từ link, không phải từ file html đã có sẵn ảnh, thử nghiệm https://www.dienmayxanh.com/vao-bep/bi-quyet-lam-xien-nuong-trung-hoa-thom-nuc-mui-chuan-vi-cuc-24486". Trong lúc phỏng vấn: "không dựng mockup, tôi sẽ cung cấp mockup đã duyệt sau".

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Phạm vi và loại trừ | Ảnh trong công thức đến từ đâu? | Chỉ từ link (Recommended) |
| 1 | Dữ liệu và cách ly người dùng | Ảnh lấy từ link lưu ở đâu? | Trong Postgres (Recommended) |
| 1 | Phạm vi và loại trừ | Dữ liệu công thức cũ xử lý thế nào khi đổi cột Cách làm? | Migration xóa hết |
| 1 | Lỗi và ca biên | Vài ảnh không tải được khi Lưu thì làm gì? | Lưu, báo thiếu (Recommended) |
| 2 | Phụ thuộc và rủi ro | Migration xóa hết ở MỌI môi trường: công thức của mọi người và bữa trong thực đơn tuần (cả Phòng) đang dùng, không khôi phục được. Đúng ý không? | Đúng, xóa hết |
| 2 | Dữ liệu và cách ly người dùng | Ai đăng nhập cũng xem ảnh; chỉ người tạo thêm hay bỏ; bản sao chép cả ảnh; xóa mềm giữ ảnh; máy chủ chỉ tải đường dẫn nó tự đọc từ trang. Đồng ý? | Đồng ý (Recommended) |
| 2 | Lỗi và ca biên | JPEG, PNG, WebP; mỗi ảnh ≤ 2 MB; mỗi công thức ≤ 40 ảnh và 10 MB; vượt thì bỏ, báo thiếu; bước chỉ có tên và ảnh vẫn giữ; trang không khai ảnh thì chỉ lấy chữ; lượt lấy link tính như cũ. Đồng ý? | Đồng ý (Recommended) |
| 2 | Phạm vi và loại trừ | Gộp việc đọc "Dầu ăn 1 ít" thành "vừa đủ"? | Gộp vào (Recommended) |
| 3 | Tái sử dụng registry | Mở rộng bộ tải trang, bộ đọc JSON-LD, action lấy link, lưu và sao chép, form, trang chi tiết; thay hàm tách dòng bằng dữ liệu bước; tạo mới bảng ảnh và đường dẫn xem ảnh; khai báo sharp. Đồng ý? | Đồng ý (Recommended) |
| 3 | Kiểm thử | Vitest dữ liệu tự viết; test:db cho migration, lưu, sao chép, quyền hai tài khoản; nghiệm thu link xiên nướng đủ 6 bước, 18 ảnh bước và ảnh đại diện; trình duyệt 390/768/1280 sáng và tối. Đồng ý? | Đồng ý (Recommended) |
| 3 | Phụ thuộc và rủi ro | Rủi ro bản quyền khi chép ảnh trang khác vào công thức dùng chung. Xử lý? | Ghi nợ, giữ nguồn (Recommended) |
| 3 | Phạm vi và loại trừ | Ghi vào story nào? | Story 5.13 mới (Recommended) |
| 4 | Giao diện và trạng thái | feat-0073, 0074, 0075 đã done. Mockup mới chưa có ảnh đại diện trong thư viện/chi tiết và chưa có nút đổi thứ tự bước. Phần thiếu này làm thế nào? | Tôi dựng bổ sung (Recommended) |
| 4 | Phạm vi và loại trừ | Mockup biểu mẫu có nút "Thêm ảnh" ở mỗi bước, hồ sơ chốt ảnh chỉ lấy từ link. Xử lý nút này thế nào? | Bỏ nút (Recommended) |
| 4 | Giao diện và trạng thái | Đổi thứ tự các bước làm trong biểu mẫu bằng cách nào? | Nút lên/xuống (Recommended) |
| 4 | Dữ liệu và cách ly người dùng | Ở bản nháp lấy từ link (chưa Lưu), ảnh xem trước hiện bằng cách nào? | Qua máy chủ app (Recommended) |
| 5 | Bố cục | Thư viện ảnh nhỏ bên trái thẻ; chi tiết ảnh đại diện trên thẻ calo; ảnh bước 1 cột nếu 1 ảnh, 2 cột nếu nhiều; điện thoại sửa ảnh đại diện ở tab Cơ bản; token màu dự án, sáng và tối. Đồng ý bố cục và sáng/tối? | Đồng ý (Recommended) |
| 5 | Chế độ sáng tối | Thư viện ảnh nhỏ bên trái thẻ; chi tiết ảnh đại diện trên thẻ calo; ảnh bước 1 cột nếu 1 ảnh, 2 cột nếu nhiều; điện thoại sửa ảnh đại diện ở tab Cơ bản; token màu dự án, sáng và tối. Đồng ý bố cục và sáng/tối? | Đồng ý (Recommended) |
| 5 | Trạng thái lỗi, rỗng, tải | Trạng thái: giữ chỗ khi ảnh đang tải; ô "Không tải được ảnh" khi lỗi; nút Lưu khóa khi đang tải ảnh; toast báo số ảnh thiếu; xóa bước có Hoàn tác. Truy cập: nút 44px, bàn phím, chữ thay thế cho ảnh, tắt chuyển động khi máy yêu cầu. Đồng ý? | Đồng ý (Recommended) |
| 5 | Truy cập | Trạng thái: giữ chỗ khi ảnh đang tải; ô "Không tải được ảnh" khi lỗi; nút Lưu khóa khi đang tải ảnh; toast báo số ảnh thiếu; xóa bước có Hoàn tác. Truy cập: nút 44px, bàn phím, chữ thay thế cho ảnh, tắt chuyển động khi máy yêu cầu. Đồng ý? | Đồng ý (Recommended) |
| 5 | Nội dung chữ | Nội dung: chuỗi ở vi.ts, tên món và bước trong mockup chỉ là mẫu, câu báo lỗi như mockup. Tài nguyên: không thêm banner hay ảnh trang trí; ô giữ chỗ dùng icon sẵn có; ảnh duy nhất là ảnh công thức lấy từ link. Đồng ý? | Đồng ý (Recommended) |
| 5 | Tài nguyên và banner | Nội dung: chuỗi ở vi.ts, tên món và bước trong mockup chỉ là mẫu, câu báo lỗi như mockup. Tài nguyên: không thêm banner hay ảnh trang trí; ô giữ chỗ dùng icon sẵn có; ảnh duy nhất là ảnh công thức lấy từ link. Đồng ý? | Đồng ý (Recommended) |
| 5 | Duyệt thiết kế | Bạn đã xem mockup-cach-lam-co-anh.html và duyệt làm thiết kế cho task 071 chưa? | Đúng, đã duyệt |

## 4. Phân tích và gợi ý
- Phụ thuộc: feat-0046 (lấy từ link), feat-0044 (công thức). Thư viện `sharp` có sẵn trong node_modules, cần khai báo trong package.json.
- Thử ngày 2026-12-03 với link xiên nướng bằng bộ tải của app: robots.txt cho phép, trang trả 200 (khoảng 884 nghìn ký tự, dưới trần 2 MB), 6 bước, 18 ảnh bước (khoảng 2,3 MB, JPEG) và ảnh đại diện (khoảng 96 KB); mới kiểm đầu mục ảnh, chưa tải ảnh về lưu. Bước 5 không có chữ; bộ đọc hiện tại làm mất bước này. 4/7 nguyên liệu dạng "1 ít" không tách được.
- Rủi ro dữ liệu: migration xóa hẳn công thức của mọi người dùng và bữa trong thực đơn (cả Phòng) ở mọi môi trường; người dùng đã xác nhận. Nên sao lưu DB trước khi chạy. Danh sách đi chợ đã sinh không bị task này xóa.
- DB dev trong container (xem 2026-12-03) mới chạy 20 migration trong khi repo có hơn 25; kiểm DATABASE_URL trước khi migrate.
- Rủi ro bản quyền và điều khoản trang: ghi deferred-work, rà trước khi mở app cho người ngoài; luôn hiện link nguồn.
- Rủi ro an toàn: máy chủ tải thêm nhiều địa chỉ do trang khai; phải qua cùng lớp chống SSRF, kiểm loại theo nội dung, giới hạn dung lượng và số pixel khi giải mã.
- Rủi ro dung lượng: ảnh trong Postgres làm DB và bản sao lưu lớn nhanh; trần 10 MB mỗi công thức, tối đa 500 công thức mỗi người.
- Xem trước ở bản nháp đi qua máy chủ app (đã chốt): thêm một đường dẫn tải hộ, phải ký, cần đăng nhập và giới hạn để không thành proxy mở.
- Thời gian lưu: tới 40 ảnh, cần tải song song có trần và hạn thời gian chung.
- Đối chiếu AD-1 (công thức loại dùng chung), AD-8 (migration), AD-11 (nội dung ngoài, SSRF).

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:fetchPublicPage | Tải ảnh an toàn | Giống: chống SSRF; khác: trả dữ liệu nhị phân | Cần | Mở rộng | Một lớp tải an toàn | Đồng ý (Recommended) |
| act:importRecipeAction | Bản nháp có bước và ảnh | Giống: đọc link | Cần | Mở rộng | Cùng luồng | Đồng ý (Recommended) |
| fn:splitSteps | Cách làm dạng bước | Khác: dữ liệu có cấu trúc | Cần | Tạo mới | Thay hàm tách dòng, gỡ hàm cũ | Đồng ý (Recommended) |
| cmp:RecipeSheet | Soạn từng bước | Giống: form công thức | Cần | Mở rộng | Một form | Đồng ý (Recommended) |
| cmp:RecipeDetail | Hiện bước và ảnh | Giống: trang chi tiết | Cần | Mở rộng | Một trang | Đồng ý (Recommended) |
| cmp:RecipeLibrary | Hiện ảnh đại diện (bản thu nhỏ) | Giống: thư viện | Cần | Mở rộng | Một thư viện | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `meal_recipes.steps`: đổi từ text sang jsonb `[{ title, text, imageIds }]`; thêm `thumbnail_image_id` (được trống). Thứ tự bước là thứ tự mảng.
- Bảng `meal_recipe_images`: `id`, `recipe_id` (FK cascade), `data` bytea, `thumb` bytea (được trống), `mime`, `width`, `height`, `bytes`, `created_at`. Truy vấn danh sách không được chọn cột bytea.
- Migration: xóa `meal_plan_items` đang trỏ công thức, xóa mọi `meal_recipes`, rồi đổi cột và tạo bảng; số tiếp theo sau migration mới nhất.
- `lib/safe-fetch.ts`: thêm tải nhị phân dùng chung phần kiểm địa chỉ, chuyển hướng, thời gian, dung lượng; kiểm robots.txt của máy chủ ảnh.
- `features/meals/logic.ts` (hoặc `steps.ts`): kiểu bước, đọc HowToStep/HowToSection giữ tên và ảnh, bỏ số thứ tự lặp ở đầu tên, tách đoạn; quy tắc "1 ít"; gỡ `splitSteps`.
- Đường dẫn ảnh trong bản nháp phải được máy chủ ký (HMAC bằng khóa máy chủ) hoặc kiểm lại bằng cách khác khi lưu; không tin danh sách tự do từ trình duyệt.
- Khi lưu: tải ảnh ngoài transaction, song song có trần, hạn thời gian chung; kiểm loại theo nội dung; `sharp` tạo bản thu nhỏ khoảng 320px và giới hạn pixel đầu vào; ghi công thức và ảnh trong một transaction.
- Route xem ảnh (đề xuất `src/app/api/meals/images/[id]/route.ts`): cần đăng nhập, không trả ảnh của công thức đã xóa cho người khác người tạo, đặt `Content-Type` theo loại đã kiểm, `X-Content-Type-Options: nosniff`, cache riêng tư.
- Sao chép công thức: chép dòng ảnh và đổi id trong bước. Bỏ ảnh hoặc bước khi sửa thì xóa dòng ảnh không còn dùng.
- Kiểm mọi nơi đọc hoặc ghi công thức (calo, gợi ý, lập thực đơn, test) sau khi đổi kiểu `steps`.
- Xem trước ở bản nháp: đường dẫn xem trước có ký (đề xuất `src/app/api/meals/images/preview/route.ts`), cần đăng nhập, tải qua `fetchPublicImage` với cùng kiểm tra SSRF, robots.txt, loại và dung lượng; không lưu; có giới hạn tải để không thành proxy mở.
- Biểu mẫu: tab "Cách làm" thay ô văn bản bằng danh sách bước; nút lên/xuống/xóa; không có tải ảnh; ảnh đại diện nằm trong phần Thông tin cơ bản.
- Chuỗi ở `vi.ts`. Giao diện theo `design/mockup-cach-lam-co-anh.html`, giữ bố cục feat-0073.
- Tài liệu: PRD FR-34, FR-43; epics.md story 5.13; ARCHITECTURE-SPINE (lưu ảnh, tải ảnh ngoài); data-model.md; deferred-work (bản quyền ảnh, dung lượng DB).

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

- Mockup và tài liệu thiết kế: [design/feat-0076/](design/feat-0076/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0076/ui-ux-pro-max.md](design/feat-0076/ui-ux-pro-max.md)
- Mã duyệt: `cab76baa` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0076/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt cab76baa — nguyên văn người dùng: «duyệt cab76baa» (2026-12-03 20:25)

## 8. Phạm vi và tiêu chí chấp nhận
- Link xiên nướng cho đủ 6 bước, 18 ảnh bước và ảnh đại diện; sau khi lưu, xem được mà không gọi trang gốc (SC-001, FR-002, FR-004).
- Bước chỉ có tên và ảnh vẫn còn; số thứ tự không lặp (FR-001, FR-002).
- Ảnh hỏng, sai loại, quá lớn hoặc vượt tổng thì công thức vẫn lưu, báo đúng số thiếu (FR-006, FR-007).
- Đường dẫn ảnh tự thêm hoặc trỏ địa chỉ nội bộ bị từ chối (SC-002, FR-004, FR-005).
- Người khác xem được, không đổi được; bản sao có ảnh riêng; xóa rồi Hoàn tác còn đủ ảnh (FR-009).
- Nguyên liệu "Dầu ăn 1 ít" thành "vừa đủ" (FR-010).
- Sau migration không còn công thức cũ và bữa trỏ tới chúng (FR-011).
- Đổi thứ tự bước bằng nút lên/xuống, xóa bước rồi Hoàn tác được; không có nút thêm ảnh (FR-014).
- Trong lúc nháp, trình duyệt không gửi yêu cầu nào tới trang gốc để lấy ảnh; đường dẫn xem trước sai chữ ký bị từ chối (FR-015, SC-002).
- Khớp mockup đã duyệt ở 390/768/1280 sáng và tối, 375px chữ 200%, dùng được bằng bàn phím (FR-013).

## 9. Checklist
- [x] Kiểu bước, bộ đọc JSON-LD giữ tên và ảnh, quy tắc "1 ít"; Vitest dữ liệu tự viết
- [x] Tải ảnh an toàn: SSRF, robots.txt, loại, dung lượng; Vitest
- [x] Schema, migration xóa công thức cũ, bảng ảnh; test:db
- [x] Lưu kèm ảnh, bản thu nhỏ, sao chép, dọn ảnh thừa, route xem ảnh; test:db quyền hai tài khoản
- [x] Form soạn từng bước (lên/xuống, xóa có Hoàn tác), bản nháp có ảnh xem trước qua máy chủ, trang chi tiết, thư viện theo mockup; chuỗi ở vi.ts
- [x] Sửa PRD, epics, kiến trúc, data-model, deferred-work; khai báo sharp
- [x] Nghiệm thu import thật link xiên nướng
- [x] Kiểm trình duyệt, chữ 200%, bàn phím; ảnh 390/768/1280 sáng và tối
- [x] vitest, test:db, tsc, eslint, build đạt; registry và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ tbl:meal_recipe_images
+ route:/api/meals/images/[id]
+ route:/api/meals/images/preview
+ fn:fetchPublicImage
+ fn:IMAGE_MAX_BYTES
+ fn:detectImageMime
+ fn:stripLeadingStepNumber
+ fn:getRecipeImage
+ fn:RECIPE_STEPS_MAX_COUNT
+ fn:RECIPE_STEP_TITLE_MAX
+ fn:RECIPE_STEP_TEXT_MAX
+ fn:RECIPE_MAX_IMAGES
+ type:RecipeStep
- fn:splitSteps
~ tbl:meal_recipes
~ act:importRecipeAction
~ cmp:RecipeSheet
~ cmp:RecipeDetail
~ cmp:RecipeLibrary
~ cmp:RecipeImportPanel

## 11. Nhật ký task
- 2026-12-03 20:25 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-03 20:27 · started · ready → in-progress
- 2026-12-03 20:55 · review · in-progress → review
- 2026-12-03 20:55 · done · Thực đơn: lấy công thức từ link giữ tên bước, ảnh từng bước và ảnh đại diện lưu trong Postgres kèm bản thu nhỏ, soạn/xem Cách làm theo từng bước (migration 0026)

## 12. Kết quả và Report
Triển khai Story 5.13 (feat-0076): kiểu RecipeStep[], bộ đọc JSON-LD giữ tên bước/tách đoạn/ảnh bước/ảnh đại diện, quy tắc '1 ít' -> 'vừa đủ', gỡ splitSteps; mở rộng safe-fetch với fetchPublicImage (SSRF, robots.txt gồm HTTP 204, magic bytes JPEG/PNG/WebP, 2 MB); migration 0026 xóa công thức cũ và tạo bảng meal_recipe_images (bytea + thumbnail 320px WebP qua sharp); ký HMAC token ảnh cho bản nháp và 2 route /api/meals/images/[id] & /api/meals/images/preview; làm mới RecipeSheet, RecipeDetail, RecipeLibrary, RecipeImportPanel và vi.ts; cập nhật PRD, epics, ARCHITECTURE-SPINE, data-model, deferred-work và package.json (sharp). Nghiệm thu link xiên nướng dienmayxanh.com thật: đủ 6 bước, 18 ảnh bước + 1 ảnh đại diện (19/19 tải từ /api/meals/images/, 0 request ra ngoài). Kiểm thử: tsc, eslint, vitest (338/338), test:db meals (36/36), next build --webpack (25/25 route), playwright (1/1); ảnh chụp 390/768/1280 sáng/tối + 375px chữ 200% không tràn ngang lưu tại design/feat-0076/screens/. Không có lệch kế hoạch hay việc còn lại.

### Kết quả code-review
Xanh (0 phát hiện mở). Đủ tiêu chí chấp nhận SC-001/SC-002 và FR-001..FR-015, giữ cách ly AD-1 (getRecipeImage trong queries.ts), sửa lỗi HTTP 204 robots.txt CDN, ảnh chụp design/feat-0076/screens/ sắc nét không tràn ngang.

