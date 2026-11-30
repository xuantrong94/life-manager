Đã làm: segmentLayout (src/lib/segmented.ts), SEGMENT_TRACK và segmentStateClass, SegmentedNav và SegmentedField (components/shared/Segmented.tsx); thay nhóm chọn một ở 13 file; cập nhật khung chờ Thu chi, Thói quen, Lịch, Cài đặt; DESIGN.md (mục Nhóm chọn một), EXPERIENCE.md (ngoại lệ 4px), MASTER.md. Không đổi DB, queries, actions.

Kiểm thử: tsc, eslint, next build đạt; vitest 223/223; test DB 114/114. Playwright (Cốc Cốc) trên localhost: 56/56 kiểm tra đạt, 0 lỗi console, gồm từng nhóm, bàn phím, mất mạng, khóa, liên kết lỗi, dropdown trong sheet, 390/768/1280 không cuộn ngang, 375px chữ 200%. Ảnh chụp 390/768/1280 sáng và tối trong design/feat-0045/screens. Test e2e có sẵn trong tests/e2e không bám vào chip nên không sửa và không chạy. Đã xóa 5 tài khoản e2e-seg-* do kịch bản tạo.

Lệch kế hoạch: sửa thêm một dòng ở ProfileForm.tsx (email dài làm trang Cài đặt cuộn ngang ở chữ 200%, lỗi ngoài phần đã đổi); component ui/tabs của shadcn chưa thêm (để Story 5.7); khung chờ Lịch chỉnh sau khi xem ảnh, không chạy lại kịch bản trình duyệt sau chỉnh này (tsc, lint, build đã chạy lại). Agent tự rà soát, không dùng subagent.

Việc còn lại: xem deferred-work.
