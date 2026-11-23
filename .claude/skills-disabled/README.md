# Skill đang tắt

Claude chỉ nạp skill trong `.claude/skills/`. Bảy skill dưới đây được chuyển sang đây (task docs-0004) vì dự án không dùng:

| Skill | Lý do |
|---|---|
| banner-design, brand, design, design-system, slides, ui-styling | Do bộ cài `npx ui-ux-pro-max-cli init` ghi kèm; chồng chéo với `bmad-ux` và `ui-ux-pro-max`; `design-system` trùng tên thư mục `design-system/` của dự án. `ui-ux-pro-max` không phụ thuộc vào chúng. |
| speckit-implement | Quy trình để `bmad-build` thực hiện task; Spec Kit chỉ làm rõ và lập task. |

**Bật lại:** `mv .claude/skills-disabled/<tên> .claude/skills/<tên>`. Chạy lại `npx ui-ux-pro-max-cli init` hoặc `specify init` có thể cài lại các skill này vào `.claude/skills/`; khi đó chuyển lại sang thư mục này.

**Lưu ý Spec Kit:** `.specify/integrations/claude.manifest.json` vẫn liệt kê `speckit-implement`; nếu chạy `specify` nâng cấp/gỡ có thể báo thiếu file hoặc cài lại skill này vào `.claude/skills/`. Một số skill Spec Kit còn nhắc lệnh `/speckit-implement` trong văn bản hướng dẫn; quy trình dự án không dùng lệnh đó.
