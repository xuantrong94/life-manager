---
title: Life Manager — Bản tóm tắt sản phẩm
status: draft
created: 2026-11-22
updated: 2026-11-22
---

# Product Brief: Life Manager

> Bản **dự thảo** viết từ yêu cầu của Kyle, chờ duyệt. Các workflow BMAD (`bmad-product-brief` chế độ Update) sẽ mở lại và chỉnh file này thay vì viết lại từ đầu.

## Tóm tắt điều hành

Life Manager là một **website tiếng Việt kiểu "All in one"**: một trang chủ dạng dashboard pastel (tham chiếu: `docs/tham-khao/dashboard.webp`) gom mọi mảng quản lý đời sống cá nhân vào cùng một nơi — lịch, việc cần làm, thu chi và hóa đơn, thói quen (học tập, đọc sách), thực đơn, ghi chú. Mỗi mảng là một trang của cùng website, dùng chung tài khoản, giao diện và dữ liệu, và các trang **liên hệ trực tiếp với nhau**: hóa đơn đến hạn hiện trên Lịch và trong To-do; thói quen hôm nay hiện trong To-do; hạn bài tập hiện trên Lịch.

Sản phẩm thay thế bộ Notion tự dựng bằng nhiều công cụ rời rạc. Thiết kế **ưu tiên điện thoại**, vì phần lớn thao tác (tick việc, ghi một khoản chi, ghi nhanh) diễn ra khi đang di chuyển.

## Vấn đề

Người dùng quản lý cuộc sống bằng nhiều ứng dụng riêng (ứng dụng lịch, ghi chú, bảng tính chi tiêu, ứng dụng theo dõi thói quen). Hệ quả: thông tin không liên thông (hóa đơn nằm ở một nơi, nhắc việc ở nơi khác), phải mở nhiều ứng dụng mỗi ngày, bỏ cuộc vì mất công. Bộ Notion tự dựng giải được một phần nhưng nặng, chậm trên điện thoại và khó chia sẻ cho người khác dùng.

## Giải pháp

Một website nhiều người dùng, mỗi người có không gian dữ liệu riêng, gồm 6 khu vực + dashboard:
- **Lịch** và **To-do** là trục thời gian — nơi mọi thứ có hạn đều xuất hiện.
- **Thu chi & hóa đơn** quản lý giao dịch, ngân sách tháng, hóa đơn định kỳ, tiết kiệm.
- **Thói quen** là một khung chung; **Học tập** và **Đọc sách** là hai mẫu có sẵn (giờ học mỗi tuần, bài tập, thư viện sách, mục tiêu cuốn mỗi năm), người dùng tự tạo thêm thói quen khác.
- **Thực đơn** (thực đơn tuần, công thức, đi chợ) và **Ghi chú** (ghi chú nhanh, câu nói hay).

## Điểm khác biệt

- Các trang liên thông thật (không chỉ nằm cạnh nhau).
- Tiếng Việt từ gốc: định dạng tiền VND (`35,2tr`), ngày "Chủ nhật, 22 tháng 11", múi giờ Việt Nam.
- Mobile-first; dashboard đọc được trong một lần chạm.
- Không phải nền tảng plugin: đơn giản là một website, dễ bảo trì.

## Dành cho ai

Người trẻ tự quản lý cuộc sống (đi làm/đi học), dùng điện thoại là chính, đang dùng Notion hoặc bảng tính. Ban đầu là chính Kyle và người quen; thiết kế nhiều người dùng ngay từ đầu để mở rộng.

## Tiêu chí thành công

- Người dùng mở sản phẩm hằng ngày và hoàn thành việc trong To-do hôm nay ngay từ dashboard.
- Ghi một khoản chi hoặc tick một việc trong ≤ 3 thao tác trên điện thoại.
- Không có rò rỉ dữ liệu giữa hai tài khoản (kiểm thử tự động).
- Dashboard tải xong nhìn thấy nội dung trong ≤ 2,5 giây trên 4G.

## Phạm vi

**Trong phạm vi bản đầu:** đăng nhập nhiều người dùng; Dashboard; Lịch; To-do; Thu chi & hóa đơn; Thói quen (Học tập + Đọc sách); Thực đơn; Ghi chú; tìm kiếm chung; xuất dữ liệu JSON.

**Ngoài phạm vi:** Social, Travel, Writing, Speaking, Wishlist; ứng dụng di động gốc; PWA/cài đặt; đồng bộ ngoại tuyến; thông báo đẩy; chia sẻ dữ liệu giữa người dùng.

## Tầm nhìn

Trở thành "hệ điều hành đời sống" gọn nhẹ cho người dùng Việt: thêm các khu vực mới (du lịch, nội dung, wishlist) khi nhu cầu rõ, nhưng luôn giữ một dashboard duy nhất và các trang liên thông.
