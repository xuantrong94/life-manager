---
title: Quy trình task BMAD ⇄ Spec Kit
status: draft
created: 2026-11-23
updated: 2026-11-23
---

# Quy trình task

BMAD là quy trình chính và quản lý toàn bộ hệ thống; Spec Kit chỉ làm pha **làm rõ, đối chiếu trùng lặp và lập task**. Mô tả từng agent: [agents/README.md](../agents/README.md). Trạng thái hiện tại của mã nguồn: [project-state/INDEX.md](project-state/INDEX.md).

## Luật và cơ chế thi hành
Luật cứng và nguyên tắc: [constitution](../.specify/memory/constitution.md) (nguồn duy nhất). Tài liệu này mô tả cách thi hành:
- Hook `scripts/work/guard.py` (`.claude/settings.json`) chặn Edit/Write ngoài vùng tài liệu khi không có task `feat|bug` đang `in-progress`; sửa các file bảng của registry (`features|modules|functions|constants|routes|db.md`) cần task `in-progress` (mọi loại); `INDEX.md` và `locations.md` là tài liệu viết tay; `features.md` do script sinh.
- `new_task.py` kiểm điều kiện tạo task và ghi nhật ký `created` trước khi tạo file.
- `set_status.py`, `close_task.py` chỉ cho phép chuyển trạng thái theo bảng bên dưới.
- Script ép hai luật trạng thái nêu trong constitution: một task `in-progress` tại một thời điểm; `done`/`cancelled` không mở lại.

## Luồng
```mermaid
flowchart LR
  U[Yêu cầu thô] --> B1[bmad-task: tiếp nhận]
  B1 --> S1[speckit-specify]
  S1 --> S2[speckit-clarify: hỏi lại]
  S2 --> R[registry.py find: tra trùng lặp, hỏi người dùng từng điểm]
  R --> S3[speckit-analyze + gợi ý]
  S3 --> OK{Người dùng xác nhận?}
  OK -- chưa --> S2
  OK -- rồi --> S4[speckit-tasks + checklist]
  S4 --> B2[new_task.py: file task + nhật ký]
  B2 --> B3[in-progress: bmad-build + registry.py add]
  B3 --> B4[bmad-code-review → review]
  B4 --> B5[close_task.py: report + CHANGELOG + registry]
```

## Bảng trạng thái
Trạng thái: `ready`, `in-progress`, `blocked`, `review`, `done`, `cancelled`. Script từ chối mọi chuyển **không có trong bảng** và in ra điều kiện còn thiếu. Không có ngoại lệ ngầm.

| Từ → Đến | Lệnh | Điều kiện bắt buộc | Hiệu ứng |
|---|---|---|---|
| (tạo) → `ready` | `new_task.py` | `--registry-checked`; khai `--ui yes\|no` (yes: `--design-dir` có `mockup*` và `ui-ux-pro-max.md`); `qa` là bảng vòng → chủ đề → câu hỏi → trả lời đủ số vòng và chủ đề bắt buộc ([phong-van-chu-de.md](phong-van-chu-de.md)); có bản ghi phê duyệt do hook ghi khớp mã nội dung (người dùng tự gõ `duyệt <mã>`); `spec.md` có `## Clarifications`; mục 5 là `Không có: <từ khóa>` hoặc bảng 7 cột mỗi dòng có quyết định ∈ {Tái sử dụng, Mở rộng, Tạo mới} + lý do + nguyên văn người dùng; mục 6, 7, 8 không rỗng; checklist ≥ 1 mục `- [ ]`; mục 10 là `none: <lý do>` hoặc dòng `+/~/- <id>`; `description` ≤ 200 ký tự; story có trong `epics.md`; mọi id ở `blocked_by`/`related` tồn tại, loại quan hệ hợp lệ | nhật ký `created`; cập nhật INDEX |
| `ready` → `in-progress` | `set_status.py <id> in-progress` | Mọi task trong `blocked_by` đã `done`; không có task nào khác `in-progress` | `started`; hook mở quyền sửa code (`feat|bug`) |
| `in-progress` → `blocked` | `set_status.py <id> blocked --note "…"` hoặc `--blocked-by <id>` | Có lý do (`--note`) hoặc id task chặn (tồn tại, chưa `done`, khác chính nó) | ghi `blocked_reason`/`blocked_by`; `blocked`; hết quyền sửa code |
| `blocked` → `in-progress` | `set_status.py <id> in-progress --note "…"` | Mọi `blocked_by` đã `done`; `--note` nêu điều kiện chặn đã hết; không có task khác `in-progress` | `unblocked` |
| `in-progress` → `review` | `set_status.py <id> review` | Mọi mục checklist là `[x]` (mục bỏ làm: xóa khỏi checklist và `log.py note` lý do); mục 10 khớp registry (mỗi id khai báo có trong `project-state/` mang id task này, và registry không có mục nào do task này ghi mà chưa khai báo); `registry.py check` xanh; kiểm tra task hợp lệ | `review` |
| `review` → `in-progress` | `set_status.py <id> in-progress --note "…"` | `--note` ghi phát hiện review cần sửa; không có task khác `in-progress` | `started` |
| `review` → `done` | `close_task.py <id> --report … --review-summary … --open-findings 0 --summary …` | `--open-findings` = 0; task `ui: yes` có ảnh chụp thật 390/768/1280 × light/dark trong `design/<id>/screens/` và report nhắc tới ảnh chụp; report ≥ 40 ký tự (đã làm · kiểm thử · lệch kế hoạch · việc còn lại); checklist đủ; mục 10 khớp registry; `registry.py check` xanh | `done`, `closed`, `closed_by: agent`, dòng CHANGELOG, mục "Kết quả code-review" trong mục 12, nhật ký, INDEX |
| `ready`/`in-progress`/`blocked`/`review` → `cancelled` | `set_status.py <id> cancelled --by-user "<nguyên văn>" --note "…"` | Chỉ khi người dùng yêu cầu: trích nguyên văn (≥ 5 ký tự) + lý do | mục registry do task tạo → `removed`; mục task chuyển planned → active được trả về `planned`; nhật ký |

Không được: `ready → review`, `ready → blocked`, `review → blocked`, `* → done` bằng `set_status.py`, mọi chuyển từ `done`/`cancelled`.

## Cổng phỏng vấn, thiết kế và phê duyệt
1. **Phỏng vấn đủ sâu:** Spec Kit hỏi theo danh sách chủ đề bắt buộc của loại task (feat ≥ 2 vòng, bug ≥ 2, docs ≥ 1, giao diện ≥ 3 vòng và thêm chủ đề giao diện). Mỗi câu hỏi gửi cho người dùng thật và ghi vào bảng `qa`.
2. **Task giao diện (`--ui yes`):** chạy `ui-ux-pro-max`, dựng mockup, đưa cho người dùng xem; thư mục thiết kế gồm `mockup*`, `ui-ux-pro-max.md` (truy vấn đã chạy, kết quả áp dụng), prompt/asset nếu có. Khi tạo task, thư mục được sao vào `design/<task-id>/` cạnh task và liên kết trong mục "Thiết kế giao diện" (6b).
3. **Phê duyệt kiểm chứng được:** `new_task.py … --prepare` kiểm mọi điều kiện và in mã (hash nội dung task + thiết kế). Người dùng **tự gõ** `duyệt <mã>` trong chat, **đứng riêng một dòng** (cùng tin có thể có dòng khác; chấp nhận `duyet`, không phân biệt hoa thường, được thêm dấu chấm cuối; dòng có chữ khác như "sau đó duyệt <mã>" không được nhận). Hook `UserPromptSubmit` (`approve_hook.py`) ghi nguyên văn tin vào thư mục phê duyệt `_bmad-output/implementation-artifacts/approvals`. Hook này cũng chạy cho tin không do người dùng gõ, nên `common.approval_codes` bỏ **cả tin** nếu có thẻ `cross-session-message`, `agent-message`, `task-notification`, `side-sessions-event`, `ci-monitor-event` hoặc dấu `[SYSTEM NOTIFICATION - NOT USER INPUT]`; gỡ khối `system-reminder` trước khi tìm dòng duyệt, còn thẻ `system-reminder` lẻ thì bỏ cả tin. Người dùng cần nhắc tới các thẻ đó thì gõ lời duyệt ở tin riêng. `new_task.py` lọc cả bản ghi đã lưu theo cùng quy tắc và lấy bản hợp lệ mới nhất. Chạy lại `new_task.py` (không `--prepare`) mới tạo task và chép nguyên văn vào mục 7. Đổi bất kỳ chữ nào thì mã đổi, phải duyệt lại. Không còn cờ tự khai `--confirmed-by-user`.
4. **Đóng task giao diện:** ảnh chụp thật trước khi `done` (không cần duyệt lại); lệch với mockup thì ghi lý do trong report.

## Cấu trúc
```text
_bmad-output/implementation-artifacts/
  work/INDEX.md                       chỉ mục do script sinh
  work/epic-<n>-<slug>/story-<n.m>-<slug>/<bug|feat|docs>-<NNNN>-<slug>.md   1 task = 1 file độc lập
  dev-log/YYYY-MM.md                  nhật ký append-only
docs/project-state/                   registry hiện trạng (INDEX, locations, features, modules, functions, constants, routes, db)
agents/                               mô tả từng agent
CHANGELOG.md                          changelog (Keep a Changelog)
specs/                                nháp của Spec Kit
scripts/work/                         script quy trình + test
_bmad/custom/templates/               mẫu task, mẫu mục nhật ký
_bmad/custom/bmad-build.toml          ép bmad-build chạy trong khuôn khổ task
.claude/skills/bmad-task/             skill điều phối
```

## File task
Frontmatter: `id`, `type` (bug|feat|docs), `epic`, `story`, `title`, `description` (1 câu ≤ 200 ký tự), `status`, `interview_done`, `confirmed_by_user`, `registry_checked`, `blocked_by` (danh sách id), `blocked_reason`, `related` (danh sách `id:loại`, loại ∈ relates|duplicates|follows|fixes), `fr` (mã FR trong PRD), `phu` (mã NFR/AR/UX-DR trong epics.md); task epic 1–6 cần ít nhất một mã ở `fr` hoặc `phu`, mỗi mã phải thuộc story của task theo hai bảng phủ trong `epics.md` (nguồn duy nhất); epic 0 để cả hai là `[]`, `created`, `closed`, `closed_by` (agent|user), `speckit_dir`, `ui` (yes|no; task cũ không có là legacy), `approval` (mã duyệt).

12 mục (thêm 6b cho task mới): 1 Mô tả · 2 Yêu cầu thô · 3 Làm rõ · 4 Phân tích và gợi ý · 5 Đối chiếu trùng lặp · 6 Mô tả kỹ thuật · 6b Thiết kế giao diện · 7 Xác nhận của người dùng · 8 Phạm vi và tiêu chí chấp nhận · 9 Checklist · 10 Thay đổi registry · 11 Nhật ký task · 12 Kết quả và Report (gồm "Kết quả code-review").

Mục 5 (nếu có điểm trùng) là bảng 7 cột: `mục registry cũ | ý định mới | giống/khác | mức cần thiết | quyết định | lý do | nguyên văn người dùng`.

## Trạng thái FR
`docs/project-state/features.md` có một dòng cho mỗi FR của PRD, do `registry.py sync-features` sinh từ PRD (tên, mô tả), `epics.md` (story) và các task có `fr` (task `cancelled` bị bỏ qua): `planned` (chưa có task), `in-progress` (có task mở, chưa task nào done), `partial` (có task done nhưng còn task mở hoặc có story của FR chưa có task done), `active` (mọi story của FR có task done và không còn task mở). `registry.py check` báo lỗi khi file lệch PRD, epics.md hoặc task.

## Registry (`docs/project-state/`)
Tra: `registry.py find <từ khóa>` · đếm: `registry.py stats` · ghi (chỉ khi task in-progress): `registry.py add|update|remove --task <id> --id <loại>:<tên> …` · kiểm lệch với `src/`: `registry.py check` (mục chưa đăng ký, mục đã mất, tên cấm `utils/helpers/common/misc`, trùng tên export). Chi tiết: [project-state/INDEX.md](project-state/INDEX.md).

## Lệnh (python3, chạy ở gốc dự án)
| Việc | Lệnh |
|---|---|
| Tạo task | `new_task.py … --prepare`, rồi (sau khi người dùng gõ `duyệt <mã>`) `new_task.py …` (xem `bmad-task/SKILL.md` Pha C) |
| Chuyển trạng thái | `set_status.py <id> in-progress\|blocked\|review\|cancelled [--note …] [--by-user …] [--blocked-by …]` |
| Tick checklist | `set_status.py <id> --tick 1 2` |
| Ghi nhật ký | `log.py <id> note\|clarified "…"` |
| Đóng | `close_task.py <id> --report @file --review-summary … --open-findings 0 --summary …` |
| Registry | `registry.py find\|add\|update\|remove\|stats\|index\|check` |
| Tra cứu task | `tasks.py find [--story 2.3] [--epic N] [--fr FR-20] [--phu AR1] [--status s] [--type t] [từ khóa…]` · `tasks.py show <id>` · `tasks.py index` |
| Đồng bộ tính năng | `registry.py sync-features` (tự chạy sau mỗi thao tác task) |
| Kiểm thử cách ly dữ liệu | `pnpm test:db` (cần Docker) khi task đụng `queries.ts`/`actions.ts`; ghi kết quả vào report ([khuon-feature.md](khuon-feature.md)) |
| Kiểm tra | `validate.py` (task, registry, so mã hex DESIGN.md ↔ MASTER.md, và `epics.md`: mỗi story epic 1–6 phủ ≥ 1 yêu cầu, chú thích tiêu đề/dòng Phủ khớp bảng phủ) · kiểm thử quy trình: `python3 scripts/work/test_workflow.py` |

## Thuật ngữ
Từ điển thuật ngữ của sản phẩm (Việc, Sự kiện, Khu vực…) nằm ở PRD mục 3; bảng dưới chỉ gồm thuật ngữ của quy trình.

| Thuật ngữ | Nghĩa |
|---|---|
| **registry** | Tên chuẩn của bản mô tả hiện trạng mã nguồn (tính năng, module, hàm, hằng, route, bảng); nằm ở thư mục `docs/project-state/` (`project-state` là tên thư mục, không phải tên gọi khác). |
| **task** | Việc phát triển, một file độc lập (`feat`, `bug`, `docs`). Không nhầm với **Việc** (viết hoa): mục To-do của người dùng sản phẩm. |
| **epic, story** | Nhóm và đơn vị công việc trong `epics.md`; task gắn vào một story. Epic 0 là quy trình và công cụ. |
| **FR** | Yêu cầu chức năng đánh số trong PRD (FR-1…); chỉ FR có trạng thái trong `features.md`. |
| **NFR, AR, UX-DR** | Yêu cầu phi chức năng (PRD), yêu cầu kiến trúc và yêu cầu UX (kho trong `epics.md`); task nêu qua trường `phu`. |
| **hiến chương** | `.specify/memory/constitution.md`: nguồn của luật cứng. |
| **hook** | `scripts/work/guard.py`: chặn sửa mã khi không có task `in-progress` và chặn agent ghi thư mục phê duyệt; `scripts/work/approve_hook.py`: ghi phê duyệt khi người dùng gõ `duyệt <mã>`. |
| **mã duyệt** | 8 ký tự hex = hash nội dung task và thiết kế; người dùng gõ `duyệt <mã>` để xác nhận tạo task. |
| **làm rõ** | Pha Spec Kit hỏi lại người dùng, tra registry và lập checklist trước khi có task. |

## Giới hạn đã biết
- Hook chặn công cụ Edit/Write của Claude; lệnh shell chỉ bị chặn khi ghi vào thư mục phê duyệt (khớp theo đường dẫn trong lệnh, đường dẫn ngụy trang không bắt được); người dùng tự sửa file thì không bị chặn.
- Phê duyệt được lọc **theo nội dung tin**, không phải bảo đảm tuyệt đối. Theo [tài liệu hook của Claude Code](https://code.claude.com/docs/en/hooks) (tra ngày 2026-11-27, đọc qua bản tóm tắt), `UserPromptSubmit` còn chạy cho lịch hẹn và `/loop`, báo cáo của subagent chạy nền, tin từ phiên khác; dữ liệu đầu vào không có trường cho biết nguồn tin. Transcript có nhãn `origin.kind` cho một số tin, nhưng được ghi bất đồng bộ (có thể chưa có tin đang xử lý khi hook chạy) và nhiều tin chèn tự động không có nhãn, nên hook không dùng. Vì vậy tin **không mang dấu nào ở trên** mà có dòng duyệt vẫn được ghi, ví dụ prompt do agent đặt cho lịch hẹn hoặc `/loop`, tin đầu của phiên do phiên khác tạo (chưa kiểm hai nguồn này), hay đoạn người dùng dán vào. Danh sách thẻ phụ thuộc phiên bản ứng dụng. Trường `keys` trong bản ghi là tên các trường hook thực nhận. Agent **không được** đặt dòng duyệt vào prompt hẹn giờ, brief hoặc tin gửi phiên khác; người dùng nên đối chiếu mục 7 của task mới với tin mình đã gõ.
- `registry.py check` quét bằng regex trên TypeScript (không dùng AST): bắt `export function|const|class|enum` trong `src/lib/`, `src/components/shared/`, `src/features/*/{logic,queries,actions,constants}.ts`, trang/route, `pgTable`; không bắt `export default`, kiểu, re-export. Trùng tên export chỉ cảnh báo.
- Chưa có git: `speckit-specify` bỏ qua bước tạo nhánh.
- `speckit-implement` đã chuyển sang `.claude/skills-disabled/`; vài skill Spec Kit (converge, analyze, checklist) và `.specify/integrations/claude.manifest.json` vẫn nhắc nó trong văn bản/danh mục: bỏ qua, xem [README](../.claude/skills-disabled/README.md).
