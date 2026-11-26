**Phạm vi:** ghi 5 quy ước vào nguồn chính, đồng bộ tài liệu dẫn lại, cấu hình agent nạp và rà soát theo rule. **Ngoài phạm vi:** sửa mã sản phẩm; kiểm tự động trong validate.py.

- Mỗi quy ước có đúng một nơi ghi đầy đủ; nơi khác dẫn tới hoặc tóm tắt không trái.
- Không còn câu cho tab/chip/nút xuống dòng hoặc mô tả chip active nền nhạt.
- Hiến chương 1.3.0, có nhật ký ghi người dùng đồng ý.
- bmad-build và bmad-code-review nạp được nguồn rule (đối chiếu với customize.toml của từng skill).
- `python3 scripts/work/validate.py` không phát sinh lỗi mới.
