---
id: feat-0075
type: feat
epic: "7"
story: "7.14"
title: "Thực đơn: Đi chợ và Phòng nấu chung theo kiểu mới"
description: "Làm mới giao diện Danh sách đi chợ, chi tiết đi chợ, Phòng nấu chung và các hộp thoại theo mockup, giữ nguyên hành vi."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: yes
approval: c5923efb
blocked_by: []
blocked_reason: ""
related: []
fr: []
phu: [AR10, UX-DR3, UX-DR7, UX-DR9, UX-DR10, UX-DR12]
created: 2026-12-03 18:10
closed: 2026-12-03 20:13
closed_by: agent
speckit_dir: specs/074-meals-ui-shopping-room
---

# feat-0075 — Thực đơn: Đi chợ và Phòng nấu chung theo kiểu mới

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
Làm mới giao diện Danh sách đi chợ, chi tiết đi chợ, Phòng nấu chung và các hộp thoại theo mockup, giữ nguyên hành vi.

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
- Làm sau task của Story 7.12 và 7.13.
- Hồ sơ 071 (công thức tách bước, có ảnh) làm sau cả 3 task giao diện.
- Giữ khóa tick trong Phòng khi chưa nhận mua và quyền Chủ phòng.
- Chi tiết đi chợ dùng thật trên điện thoại: vùng chạm ô đánh dấu và nút nhận mua đủ lớn.
- `ScopeSwitch` do task 7.13 làm mới; task này chỉ dùng lại.
- Thiếu trong mockup: Phòng: chưa có phòng; góc nhìn thành viên với Rời phòng.
- Thiếu trong mockup: Menu Đổi tên/Xóa, rỗng, ghi chú nút tạo bị khóa, Hoàn tác.
- Thiếu trong mockup: Menu Sửa/Xóa dòng, Hủy nhận, dải cảnh báo, Còn thiếu X.
- Thiếu trong mockup: Xác nhận đổi mã, xóa thành viên, chuyển chủ, rời phòng; lỗi khi nhập mã.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| cmp:ShoppingListsView, cmp:ShoppingListView | Kiểu mới cho Đi chợ | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Đồng ý (Recommended) |
| cmp:ShoppingListSheet, cmp:ShoppingItemSheet | Kiểu mới cho biểu mẫu đi chợ | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Đồng ý (Recommended) |
| cmp:RoomView, cmp:RoomJoinSheet, cmp:ConfirmDangerDialog | Kiểu mới cho Phòng và hộp xác nhận | Giống chức năng; khác hình thức | Cần | Mở rộng | Giữ hành vi | Đồng ý (Recommended) |
| cmp:Sheet, cmp:Skeleton, cmp:EmptyState, cmp:OfflineBanner, cmp:FormErrorSummary | Dùng cho trạng thái và hộp thoại | Giống | Cần | Tái sử dụng | Thành phần dùng chung đã có | Đồng ý (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

- Component sửa: `ShoppingListsView`, `ShoppingListView`, `ShoppingListSheet`, `ShoppingItemSheet`, `RoomView`, `RoomJoinSheet`, `ConfirmDangerDialog` trong `src/features/meals/components/`; trang `/meals/shopping`, `/meals/shopping/[id]`, `/meals/room` trong `src/app/(site)/meals/`.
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

- Mockup và tài liệu thiết kế: [design/feat-0075/](design/feat-0075/)
- Bằng chứng chạy ui-ux-pro-max: [design/feat-0075/ui-ux-pro-max.md](design/feat-0075/ui-ux-pro-max.md)
- Mã duyệt: `c5923efb` (đã duyệt cùng nội dung task)
- Ảnh chụp khi đóng task: `design/feat-0075/screens/` (390, 768, 1280 × light, dark)

## 7. Xác nhận của người dùng
Duyệt c5923efb — nguyên văn người dùng: «duyệt c5923efb» (2026-12-03 18:10)

## 8. Phạm vi và tiêu chí chấp nhận
- Các màn `/meals/shopping`, `/meals/shopping/[id]`, `/meals/room` và hộp thoại của chúng đúng bố cục mockup ở 390, 768, 1280, sáng và tối; không cuộn ngang.
- Mọi luồng trong đặc tả mà app đang có vẫn chạy đúng như trước.
- Đủ trạng thái tải, đang xử lý, rỗng, lỗi, mất mạng.
- tsc, eslint, Vitest, test:db, build và e2e liên quan đều xanh; không bỏ ca kiểm thử.
- Loại trừ: đổi nghiệp vụ, dữ liệu, ảnh công thức, khung app, thẻ Bữa tối ở trang chủ.

## 9. Checklist
- [x] Xác nhận task giao diện đứng trước đã done
- [x] ShoppingListsView theo mockup, đủ rỗng, khóa nút tạo, Hoàn tác
- [x] ShoppingListView theo mockup; kiểm tick, nhận mua, hủy nhận, cập nhật, sao chép, mất mạng
- [x] ShoppingListSheet, ShoppingItemSheet theo mockup
- [x] RoomView cả hai trạng thái và hai vai trò
- [x] RoomJoinSheet, ConfirmDangerDialog cho mọi thao tác nguy hiểm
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

~ cmp:ShoppingListsView
~ cmp:ShoppingListView
~ cmp:ShoppingListSheet
~ cmp:ShoppingItemSheet
~ cmp:RoomView
~ cmp:RoomJoinSheet
~ cmp:ConfirmDangerDialog

## 11. Nhật ký task
- 2026-12-03 18:10 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-03 19:53 · started · ready → in-progress
- 2026-12-03 20:11 · blocked · Tạm dừng để đóng feat-0074 trước
- 2026-12-03 20:13 · unblocked · feat-0074 đã done và next build --webpack đạt.
- 2026-12-03 20:13 · review · in-progress → review
- 2026-12-03 20:13 · done · Thực đơn: làm mới giao diện Đi chợ (danh sách, chi tiết 2 cột, sheet tạo/thêm món) và Phòng nấu chung cùng hộp thoại xác nhận theo mockup

## 12. Kết quả và Report
Làm mới giao diện Đi chợ và Phòng nấu chung (ShoppingListsView, ShoppingListView, ShoppingListSheet, ShoppingItemSheet, RoomView, RoomJoinSheet, ConfirmDangerDialog, khung chờ /meals/shopping, /meals/shopping/[id], /meals/room). Kiểm thử: tsc, eslint, vitest (336/336), test:db meal-room & meal-shopping (8/8), next build --webpack (24/24 route), playwright (1/1); ảnh chụp thực tế 390/768/1280 sáng/tối không tràn ngang lưu tại design/feat-0075/screens/. Không có hành vi đặc tả bị thiếu ngoài phạm vi, không lệch kế hoạch.

### Kết quả code-review
Xanh (0 phát hiện mở). Đủ tiêu chí chấp nhận, giữ nguyên hành vi & cách ly AD-1, token màu chuẩn, vùng chạm >= 44px, đã sửa lặp dấu + trên nút, ảnh chụp design/feat-0075/screens/ sạch.

