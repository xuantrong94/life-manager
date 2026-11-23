Phạm vi: chỉ tài liệu; không đổi mã và registry.
1. Sao lưu `_bmad-output/planning-artifacts/epics.md` (bản cũ) ra thư mục tạm của phiên, ghi đường dẫn vào report.
2. Thay nội dung epics.md bằng `epics-draft.md`: sửa tiêu đề/frontmatter (bỏ "(bản nháp đã chỉnh)"), viết lại đoạn chú thích đầu thành mô tả bản hiện hành (nêu: bảng phủ là nguồn duy nhất cho quan hệ story↔yêu cầu; chú thích tiêu đề và dòng "Phủ" là diễn giải); cập nhật Story 0.2 và đoạn mở đầu Epic 0 (task epic 0 để `fr: []` và `phu: []`; mô tả trường `fr`/`phu`).
3. Chuyển `epics-draft.md` ra thư mục tạm (không để trong dự án).
4. Chạy `registry.py sync-features`, `registry.py check`, `validate.py`, `test_workflow.py`, kiểm liên kết; đối chiếu 51 story và 42 FR.
Vị trí: không áp dụng locations.md.
