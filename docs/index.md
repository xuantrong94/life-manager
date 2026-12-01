---
title: Mục lục tài liệu Life Manager
status: draft
updated: 2026-11-23
---

# Mục lục tài liệu — Life Manager

Website "All in one" tiếng Việt, nhiều người dùng, thiết kế ưu tiên điện thoại. Dự án vận hành theo **BMad Method v6.12.4**. Mọi tài liệu viết bằng tiếng Việt. Tất cả đang ở trạng thái **Dự thảo, chờ Kyle duyệt**; chưa có code ứng dụng.

## Thứ tự đọc đề xuất

| # | Tài liệu | Vai trò BMAD | Nội dung |
|---|---|---|---|
| 1 | [Product Brief](../_bmad-output/planning-artifacts/briefs/brief-life-manager-2026-11-22/brief.md) | Analyst | Vấn đề, giải pháp, người dùng, phạm vi, tầm nhìn |
| 2 | [PRD](../_bmad-output/planning-artifacts/prds/prd-life-manager-2026-11-22/prd.md) | PM | Từ điển thuật ngữ, hành trình người dùng, yêu cầu chức năng (FR), phi chức năng (NFR), phạm vi MVP, thước đo |
| 3 | [DESIGN.md](../_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/DESIGN.md) | UX | Màu pastel theo khu vực, chữ, bo góc, thành phần (token sáng/tối) |
| 4 | [EXPERIENCE.md](../_bmad-output/planning-artifacts/ux-designs/ux-life-manager-2026-11-22/EXPERIENCE.md) | UX | Điều hướng, trạng thái, tương tác, trợ năng, bảng responsive, các luồng chính (mobile-first) |
| 5 | [Kiến trúc (Architecture Spine)](../_bmad-output/planning-artifacts/architecture/architecture-life-manager-2026-11-22/ARCHITECTURE-SPINE.md) | Architect | Stack, các quyết định bắt buộc (AD), quy ước, cấu trúc thư mục, sơ đồ |
| 6 | [Mô hình dữ liệu](../_bmad-output/planning-artifacts/architecture/architecture-life-manager-2026-11-22/data-model.md) | Architect | Bảng, cột, quan hệ, chỉ mục theo từng khu vực |
| 7 | [Epic và Story](../_bmad-output/planning-artifacts/epics.md) | PM/PO | Epic, story, bản đồ phủ FR |

## Tài liệu tri thức và cấu hình

| Tài liệu | Nội dung |
|---|---|
| [AGENTS.md](../AGENTS.md) | Quy ước bắt buộc cho agent: ngôn ngữ, quy trình, quy tắc kỹ thuật |
| [Ngữ cảnh UI UX Pro Max](ngu-canh-ui-ux-pro-max.md) | Văn bản đưa cho skill dựng giao diện; ràng buộc mobile-first; lệnh sinh `design-system` dự kiến |
| [Quy trình task BMAD ⇄ Spec Kit](quy-trinh-task.md) | Luật cứng, luồng, **bảng trạng thái và điều kiện chuyển**, cấu trúc epic→story→task, lệnh |
| [Khuôn feature: truy vấn và Server Action](khuon-feature.md) | Mọi feature | Cách viết `queries.ts`/`actions.ts` để cách ly dữ liệu theo người dùng (AD-1, AD-2), cách chạy `pnpm test:db` |
| [Registry hiện trạng dự án](project-state/INDEX.md) | Hiện trạng tính năng/module/hàm/hằng/route/bảng; tra trùng lặp; bản đồ [vị trí chuẩn](project-state/locations.md) |
| [Agents](../agents/README.md) | Mô tả từng agent: nhiệm vụ, được phép, bị cấm, điều kiện |
| [Spec Kit](spec-kit.md) | Cài đặt Spec Kit; vai trò xem agents/ |
| [Triển khai lên Vercel](trien-khai-vercel.md) | Push, project Vercel và database Neon, biến môi trường, migration, kiểm tra sau deploy |
| [Ảnh dashboard mẫu](tham-khao/dashboard.webp) | Tham chiếu giao diện gốc |
| [Cấu hình BMAD](../_bmad/config.toml) | Cấu hình do installer sinh; chỉnh riêng ở `_bmad/custom/` |

## Cấu trúc thư mục

```text
_bmad/                       cấu hình, script BMAD; _bmad/custom/ là phần chỉnh riêng và mẫu
_bmad-output/
  planning-artifacts/        brief, PRD, UX, kiến trúc, epics (nguồn sự thật kế hoạch)
  implementation-artifacts/  work/ (task theo epic/story) và dev-log/
agents/                      mô tả từng agent
design-system/               MASTER.md do UI UX Pro Max sinh, chỉnh khớp DESIGN.md
docs/                        tri thức dự án (thư mục này); docs/project-state/ là registry
scripts/work/                script quy trình task và kiểm thử
specs/                       bản nháp của Spec Kit
.specify/                    Spec Kit và hiến chương (memory/constitution.md)
.claude/skills/              skill đang bật: BMAD, Spec Kit, bmad-task, UI UX Pro Max (số lượng do thư mục quyết định)
.claude/skills-disabled/     skill đã tắt, có README hướng dẫn bật lại
AGENTS.md                    quy ước cho agent
CHANGELOG.md                 changelog
```

Bố cục BMAD v6.12.4: mỗi tài liệu kế hoạch nằm trong thư mục `<loại>-life-manager-<ngày>`; UX tách thành `DESIGN.md` + `EXPERIENCE.md`; kiến trúc là "spine" kèm `data-model.md`.

## Làm việc tiếp
- Mọi thay đổi đi qua skill `bmad-task` theo [quy trình task](quy-trinh-task.md); luật nằm ở [constitution](../.specify/memory/constitution.md).
- Gọi `bmad-help` bất cứ lúc nào để biết bước kế tiếp của BMAD.
