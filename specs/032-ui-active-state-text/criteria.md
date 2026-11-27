**Phạm vi:** sửa mã giao diện trong src/ cho khớp DESIGN.md mục "Trạng thái active" và "Chữ trên tab, chip, nút". **Ngoài phạm vi:** ô ngày trên lịch, checkbox Việc, công tắc Cả ngày, ✓ trên nút hành động, lưới biểu tượng/ô màu (trừ ring offset), dữ liệu và logic, việc của feat-0034.

- Tab, chip, radio viên thuốc đang chọn: nền và viền accent, chữ/biểu tượng on-accent; không ✓; không đổi font-weight, viền, padding, biểu tượng; giữ aria-*; đổi lựa chọn không đổi độ rộng chip.
- Chấm màu trên chip đang chọn có vòng on-accent không chiếm chỗ.
- TabBar có vạch ở mép trên, không viên nền; SideNav giữ nền nhạt và có vạch mép trái; không đổi font-weight.
- Phần tử có active có ring offset thấy được, không bị cắt; forced-colors dùng Highlight/HighlightText.
- Ở 375px và chữ 200%: tab, chip, nút một dòng; không cuộn ngang cả trang (trừ ngoại lệ trong spec).
- Nút "Hôm nay" cùng font-weight ở hai trạng thái.
- Ảnh thật 390/768/1280 × sáng, tối trong design/<id>/screens/.
