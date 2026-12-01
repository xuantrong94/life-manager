Tên hằng và hàm mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `src/features/meals/logic.ts`: thêm `SPOON_SIZE_SPELLINGS` (cỡ chuẩn "cà phê", "canh" → các cách viết) và `canonicalSpoonUnit(unit)` trả "thìa|muỗng cà phê|canh", hoặc null nếu không phải. `UNIT_PATTERN` sinh các cụm thìa/muỗng từ bảng này, đặt trước "muỗng", "thìa" đứng một mình; `parseIngredientLine` ghi đơn vị qua `canonicalSpoonUnit`.
- `src/features/meals/calories.ts`: `gramsForIngredient` chuẩn hóa đơn vị bằng `canonicalSpoonUnit` trước khi tra `VOLUME_UNITS`. calories.ts đã import logic.ts, không import ngược.
- Chuẩn hóa chữ bằng `normalizeRecipeText` (NFC, khoảng trắng) và chữ thường vi-VN.
- Test: `src/features/meals/import.test.ts` (tách dòng), `src/features/meals/calories.test.ts` (đổi ra gam).
- Không đổi schema Zod, DB, action, component, chuỗi giao diện.
