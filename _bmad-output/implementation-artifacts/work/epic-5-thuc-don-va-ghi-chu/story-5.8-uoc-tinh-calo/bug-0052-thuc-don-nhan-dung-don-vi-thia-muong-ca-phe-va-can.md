---
id: bug-0052
type: bug
epic: "5"
story: "5.8"
title: "Thực đơn: nhận đúng đơn vị thìa, muỗng cà phê và canh"
description: "App đọc sai thìa cafe thành đơn vị thìa, tên cafe; nhận đủ cách viết thìa, muỗng cà phê và canh khi lấy từ link và tính calo."
status: done
interview_done: true
confirmed_by_user: true
registry_checked: true
ui: no
approval: d4fb8f92
blocked_by: []
blocked_reason: ""
related: [feat-0047:fixes, feat-0046:fixes]
fr: [FR-44]
phu: []
created: 2026-12-02 10:26
closed: 2026-12-02 14:16
closed_by: agent
speckit_dir: specs/048-spoon-unit-spelling
---

# bug-0052 — Thực đơn: nhận đúng đơn vị thìa, muỗng cà phê và canh

> Task độc lập: mọi thông tin cần để thực hiện nằm trong file này. Thư mục `specs/` của Spec Kit chỉ là bản nháp. Trạng thái và điều kiện chuyển: `docs/quy-trinh-task.md` mục "Bảng trạng thái".

## 1. Mô tả
App đọc sai thìa cafe thành đơn vị thìa, tên cafe; nhận đủ cách viết thìa, muỗng cà phê và canh khi lấy từ link và tính calo.

## 2. Yêu cầu thô
"thìa canh và thìa cafe là 2 đơn vị khác nhau." — sau đó chọn lập task: "Lỗi đơn vị “cafe”"

## 3. Làm rõ (phỏng vấn của Spec Kit)
| Vòng | Chủ đề | Câu hỏi | Trả lời |
|---|---|---|---|
| 1 | Tái hiện | "2 thìa cafe đường" bị đọc thành đơn vị "thìa", tên "cafe đường"; tính calo không nhận "thìa cafe". Đúng lỗi cần sửa không? | Đúng lỗi này |
| 1 | Phạm vi ảnh hưởng | Nhận thêm những cách viết nào sau chữ thìa hoặc muỗng? | cafe, café,cà fê, cafê, ca phe,cf, cfe,thìa súp, muỗng súp |
| 1 | Phạm vi ảnh hưởng | Lấy từ link thì ghi đơn vị thế nào cho dòng viết "thìa cafe"? | Ghi dạng chuẩn (Recommended) |
| 1 | Phạm vi ảnh hưởng | Công thức đã lưu sai đơn vị và tên thì xử lý thế nào? | Không sửa dữ liệu (Recommended) |
| 2 | Nguyên nhân | Hai danh sách đơn vị tách rời, đều chỉ biết "cà phê". Sửa theo hướng nào? | Một bảng chung (Recommended) |
| 2 | Phạm vi ảnh hưởng | Lấy từ link, "thìa súp", "muỗng súp" ghi thế nào? | Đổi thành canh (Recommended) |
| 2 | Phạm vi ảnh hưởng | Người dùng tự gõ "thìa cafe" vào ô Đơn vị thì sao? | Giữ chữ đã gõ (Recommended) |
| 2 | Kiểm thử hồi quy | Kiểm thử hồi quy nào là đủ? | Vitest (Recommended) |

## 4. Phân tích và gợi ý
- Tái hiện (gọi `parseIngredientLine` bằng node, 2026-11-30): "2 thìa cafe đường" → đơn vị "thìa", tên "cafe đường"; "2 muỗng cafe đường", "2 muỗng café đường", "2 muỗng cf đường" tương tự; "1 thìa súp dầu ăn" → đơn vị "thìa", tên "súp dầu ăn"; "Đường 2 muỗng cafe" → không tách được. "2 thìa cà phê đường" đúng.
- Tính calo: `VOLUME_UNITS` trong calories.ts chỉ có "canh" và "cà phê" nên cách viết khác ra "cần số gam" (đọc code, chưa chạy).
- Nguyên nhân: `UNIT_PATTERN` (logic.ts) và `VOLUME_UNITS` (calories.ts) giữ hai danh sách riêng. Ở tách dòng, khi cụm hai chữ không khớp thì "thìa"/"muỗng" đứng một mình khớp trước, phần còn lại thành tên.
- Rủi ro: "cf" ngắn; chỉ nhận khi đứng ngay sau thìa/muỗng và theo sau là hết dòng, khoảng trắng hoặc dấu câu (cách chặn sẵn có). "muỗng súp" luôn được hiểu là cỡ thìa, kể cả khi người viết muốn nói món súp.
- Đã chạy thử: dòng không còn chữ nào sau cụm đơn vị ("1 muỗng cà phê", "1 muỗng canh") tách thành đơn vị "muỗng", tên "cà phê" hoặc "canh" (có thể hiểu là một muỗng cà phê bột). Task giữ hành vi này; "1 muỗng cafe" đứng một mình cho kết quả cùng kiểu: đơn vị "muỗng", tên "cafe".
- Dữ liệu: công thức đã lưu giữ nguyên; dòng đơn vị "thìa", tên "cafe đường" vẫn sai cho đến khi người tạo sửa.
- Không đổi schema, DB, quyền, giao diện. Đối chiếu nhất quán FR-001…005 với tasks.md: đều có việc; không có mục CRITICAL.

## 5. Đối chiếu trùng lặp
> Kết quả tra `docs/project-state/` (registry). Mỗi điểm trùng một dòng; quyết định ∈ Tái sử dụng · Mở rộng · Tạo mới (kèm lý do). Không có điểm trùng thì ghi `Không có: <từ khóa đã tra>`.

| mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng |
|---|---|---|---|---|---|---|
| fn:parseIngredientLine | Nhận thêm cách viết và ghi dạng chuẩn | Giống: tách đơn vị từ dòng chữ | Cần | Mở rộng | Giữ một hàm tách dòng | Một bảng chung (Recommended) |
| fn:gramsForIngredient | Đổi các cách viết khác ra ml | Giống: đổi đơn vị | Cần | Mở rộng | Giữ một hàm đổi ra gam | Một bảng chung (Recommended) |

## 6. Mô tả kỹ thuật
> Module/hàm/hằng/route sẽ tái sử dụng hoặc tạo, kèm id registry và vị trí file theo `docs/project-state/locations.md`.

Tên hằng và hàm mới là đề xuất; đổi tên thì sửa mục 10 trước khi ghi registry.

- `src/features/meals/logic.ts`: thêm `SPOON_SIZE_SPELLINGS` (cỡ chuẩn "cà phê", "canh" → các cách viết) và `canonicalSpoonUnit(unit)` trả "thìa|muỗng cà phê|canh", hoặc null nếu không phải. `UNIT_PATTERN` sinh các cụm thìa/muỗng từ bảng này, đặt trước "muỗng", "thìa" đứng một mình; `parseIngredientLine` ghi đơn vị qua `canonicalSpoonUnit`.
- `src/features/meals/calories.ts`: `gramsForIngredient` chuẩn hóa đơn vị bằng `canonicalSpoonUnit` trước khi tra `VOLUME_UNITS`. calories.ts đã import logic.ts, không import ngược.
- Chuẩn hóa chữ bằng `normalizeRecipeText` (NFC, khoảng trắng) và chữ thường vi-VN.
- Test: `src/features/meals/import.test.ts` (tách dòng), `src/features/meals/calories.test.ts` (đổi ra gam).
- Không đổi schema Zod, DB, action, component, chuỗi giao diện.

## 6b. Thiết kế giao diện
> Task có giao diện (`ui: yes`): mockup đã được người dùng duyệt (mã duyệt do hook ghi lại), lưu cạnh task. `ui: no`: ghi rõ không có giao diện.

Không có giao diện (`ui: no`).

## 7. Xác nhận của người dùng
Duyệt d4fb8f92 — nguyên văn người dùng: «duyệt d4fb8f92» (2026-12-02 10:26)

## 8. Phạm vi và tiêu chí chấp nhận
- "2 thìa cafe đường" → 2, "thìa cà phê", "đường"; "1 muỗng súp dầu ăn" → 1, "muỗng canh", "dầu ăn"; "Đường 2 muỗng cf" → 2, "muỗng cà phê", "Đường" (FR-001, FR-002).
- Với cả thìa và muỗng, 8 cách viết cỡ cà phê đổi theo 5 ml, 2 cách viết cỡ canh theo 15 ml, không phân biệt hoa thường (FR-001, FR-003, SC-001).
- Đơn vị người dùng gõ được lưu nguyên chữ (FR-003).
- "muỗng", "thìa" đứng một mình và "thìa cfx" không thành thìa cà phê; đơn vị khác không đổi (FR-005).
- Bảng cách viết chỉ khai báo ở một chỗ (FR-004).
- Test cũ vẫn đạt (SC-002).

## 9. Checklist
- [x] logic.ts: bảng cách viết thìa/muỗng và hàm đưa về dạng chuẩn
- [x] parseIngredientLine nhận đủ cách viết, ghi dạng chuẩn
- [x] gramsForIngredient dùng chung bảng, không đổi chữ đã lưu
- [x] Vitest: đủ cách viết cho tách dòng và đổi ra gam; ca "muỗng", "thìa" đứng một mình và "thìa cfx"
- [x] vitest, tsc, eslint đạt
- [x] Ghi registry; registry.py check và validate.py khớp

## 10. Thay đổi registry
> Khai báo mục registry sẽ thêm/sửa/gỡ (`+ fn:… / ~ … / - …`) hoặc `none: <lý do>`. Chỉ ghi bằng `scripts/work/registry.py` khi task đang in-progress.

+ const:SPOON_SIZE_SPELLINGS
+ fn:canonicalSpoonUnit
~ fn:parseIngredientLine
~ fn:gramsForIngredient

## 11. Nhật ký task
- 2026-12-02 10:26 · created · Tạo task sau khi Spec Kit phỏng vấn, đối chiếu registry và người dùng xác nhận.
- 2026-12-02 14:13 · started · ready → in-progress
- 2026-12-02 14:16 · review · in-progress → review
- 2026-12-02 14:16 · done · Thực đơn: nhận đủ 8 cách viết thìa/muỗng cà phê và 2 cách viết canh/súp qua bảng chung SPOON_SIZE_SPELLINGS khi tách dòng lấy từ link và tính calo

## 12. Kết quả và Report
**Đã làm:**
- Thêm bảng chung `SPOON_SIZE_SPELLINGS` (8 cách viết cỡ `cà phê`: `cà phê`, `ca phe`, `cà fê`, `cafe`, `café`, `cafê`, `cfe`, `cf`; 2 cách viết cỡ `canh`: `canh`, `súp`) và hàm `canonicalSpoonUnit(unit)` trong `src/features/meals/logic.ts`.
- Sinh các cụm `muỗng/thìa <cỡ>` trong `UNIT_PATTERN` từ bảng chung (dài trước ngắn sau, đặt trước `muỗng`/`thìa` đứng một mình) và chuẩn hóa đơn vị trả ra của `parseIngredientLine` qua `canonicalSpoonUnit`.
- Cập nhật `gramsForIngredient` trong `src/features/meals/calories.ts` chuẩn hóa đơn vị qua `canonicalSpoonUnit` trước khi tra `VOLUME_UNITS`, không sửa đơn vị người dùng đã lưu.
- Cập nhật registry `docs/project-state/` cho `const:SPOON_SIZE_SPELLINGS`, `fn:canonicalSpoonUnit`, `fn:parseIngredientLine`, `fn:gramsForIngredient`.

**Kiểm thử:**
- Vitest (`import.test.ts`, `calories.test.ts`, `logic.test.ts`): 38/38 test đạt (đủ 8 cách viết cà phê = 5 ml, 2 cách viết canh = 15 ml cho cả thìa và muỗng, không phân biệt hoa thường; `muỗng`/`thìa` đứng một mình, `1 muỗng cafe` đứng một mình và `thìa cfx` đúng hành vi).
- `tsc --noEmit`, `eslint`, `registry.py check`, `validate.py`: tất cả đạt.

**Lệch so với kế hoạch:**
- Không có.

**Việc còn lại:**
- Không có (công thức đã lưu sai trước đó giữ nguyên dữ liệu theo quyết định đã chốt).

### Kết quả code-review
Xanh (0 phát hiện mở). Đã rà soát diff: bảng SPOON_SIZE_SPELLINGS duy nhất ở logic.ts, canonicalSpoonUnit chuẩn hóa NFC + vi-VN không làm thay đổi chữ gốc khi tính calo, giữ đúng ca biên (muỗng/thìa đứng một mình, thìa cfx, 1 muỗng cafe), 38/38 Vitest, tsc, eslint và registry xanh. 0 phát hiện mở.

