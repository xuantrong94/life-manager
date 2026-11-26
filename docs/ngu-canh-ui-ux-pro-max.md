---
title: Ngữ cảnh cho skill UI UX Pro Max
status: draft
created: 2026-11-22
---

# Ngữ cảnh cho skill UI UX Pro Max

Văn bản này là **đầu vào** để đưa cho skill UI UX Pro Max khi dựng giao diện, nhằm skill sinh hệ thiết kế đúng ý dự án. Skill **đã cài** (2026-11-23), theo dự án: `npx ui-ux-pro-max-cli init --ai claude` (ghi vào `.claude/skills/ui-ux-pro-max/`, cần Python 3). Nguồn skill: github.com/nextlevelbuilder/ui-ux-pro-max-skill (MIT).

> Nguyên tắc ưu tiên: **thiết bị di động trước**. Mọi đề xuất của skill phải đạt ở khung 375–390px rồi mới mở rộng.

## 1. Mô tả sản phẩm (dán làm truy vấn)

> Dashboard cá nhân "All in one" bằng tiếng Việt, đa người dùng, phong cách Notion pastel, **ưu tiên điện thoại**. Gồm 6 khu vực: Lịch, To-do, Thu chi & hóa đơn, Thói quen (học tập + đọc sách), Thực đơn, Ghi chú. Trang chủ là lưới thẻ pastel bo tròn, mỗi thẻ tóm tắt một khu vực (số liệu nổi bật + thanh tiến độ mỏng), bên dưới là lịch tháng và danh sách việc hôm nay. Thao tác một tay: thanh tab dưới, nút "+" nổi, biểu mẫu dạng bottom sheet.

## 2. Phong cách và cảm xúc
- Yên tĩnh, thân thiện, giống sổ tay đẹp; nhiều khoảng trắng; viền hairline 1px, gần như không đổ bóng.
- Thẻ bo 16px, chip/nút dạng viên thuốc, thanh tiến độ cao 6px.
- Không gamification ồn ào, không streak gây áp lực, không gradient.
- Tham chiếu hình ảnh: `docs/tham-khao/dashboard.webp`.

## 3. Bảng màu
Nền trắng/xám nhạt; màu chỉ đến từ thẻ pastel theo khu vực (xanh dương, xanh lá, tím, cam, vàng, hồng), đỏ chỉ cho ngày hôm nay và cảnh báo, có đủ bộ chế độ tối. **Mã màu và token: [DESIGN.md](../_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/DESIGN.md)** (nguồn duy nhất, không chép lại ở đây); bản cho skill: [MASTER.md](../design-system/life-manager/MASTER.md).

## 4. Chữ
Be Vietnam Pro (dấu tiếng Việt tốt); thân ≥ 16px trên điện thoại; số dùng `tabular-nums`; nhãn tiếng Việt dài: nội dung thẻ và danh sách được xuống dòng, chữ trên tab, chip, nút thì không (DESIGN.md).

## 5. Stack đích
`nextjs` (App Router) + `shadcn` + Tailwind CSS v4 + lucide-react. Không dùng framework UI khác.

## 6. Ràng buộc di động (bắt buộc)
- Điểm nghỉ: mặc định 375px → 640px (tablet) → 1024px (desktop).
- Vùng chạm ≥ 44×44px, khoảng cách ≥ 8px; không phụ thuộc hover.
- Điều hướng: tab bar dưới (Trang chủ, Lịch, To-do, Thu chi, Thêm) + nút "+" nổi; chừa safe-area iPhone.
- Biểu mẫu: bottom sheet, nút chính dính đáy, bàn phím số cho tiền, cỡ chữ ô nhập ≥ 16px.
- Lưới thẻ tổng quan: 2 cột (điện thoại), 3 (tablet), 5 (desktop). Thứ tự Dashboard trên điện thoại: lời chào → To-do hôm nay → Thẻ → Lịch.
- Lịch tháng trên điện thoại: chấm màu trong ô + danh sách ngày được chọn ở nửa dưới màn hình.
- Trợ năng: tương phản AA, bàn phím, `prefers-reduced-motion`, chữ phóng 200%.

## 7. Cách dùng với skill (dự kiến, kiểm tra bằng `--help` sau khi cài)
Sinh hệ thiết kế toàn cục rồi theo trang:

```bash
python3 .claude/skills/ui-ux-pro-max/scripts/search.py "<dán mục 1>" --design-system --stack nextjs --persist -p "Life Manager"
```

Kết quả mong đợi: `design-system/life-manager/MASTER.md` (nguồn thiết kế toàn cục) và, khi cần, `design-system/life-manager/pages/<trang>.md` ghi đè theo trang (`dashboard`, `calendar`, `todo`, `finance`, `habits`, `meals`, `notes`). Cờ `--persist`, `--stack`, `--page`, `-o`, `--variance/--motion/--density` đã xác nhận bằng `--help`; script cần `uv run` (python3 mặc định là 3.9). Kết quả của skill phải được đối chiếu với DESIGN.md/EXPERIENCE.md; nếu khác, hỏi Kyle trước khi đổi.

## 8. Việc không để skill quyết
Cấu trúc điều hướng, phạm vi tính năng và nội dung tiếng Việt đã chốt trong PRD và EXPERIENCE.md; skill chỉ đề xuất phong cách, màu, chữ, thành phần và checklist chất lượng.

## 9. Trạng thái (2026-11-23)
- Đã cài: `.claude/skills/ui-ux-pro-max/`. Đã sinh `design-system/life-manager/MASTER.md` (variance 2, motion 2, density 4).
- MASTER.md ban đầu lệch với DESIGN.md (skill phân loại "Financial Dashboard": nền tối, Fira, nhấn xanh lá). **Đã chỉnh tay khớp DESIGN.md** theo lựa chọn của Kyle; nguồn sự thật vẫn là DESIGN.md/EXPERIENCE.md, lệch thì sửa MASTER.md. Chưa sinh `pages/<trang>.md`.
