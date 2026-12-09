# Thư viện SVG animation vi mô

Gồm 12 icon SVG có trạng thái và bộ phản hồi thao tác (9 glyph, nút Lưu, dòng phản hồi, hiệu ứng hàng), tất cả có chuyển động và dùng chung một bộ nét: lưới 24px, nét 1.75 `currentColor`, đầu và góc bo tròn. Thư viện **chưa nối vào app**. Nó nằm ở `design-system/` vì muốn sửa `src/` phải có task `in-progress` (hook `guard.py`). Khi gắn vào app, làm theo mục [Chuyển vào src](#chuyển-vào-src).

- Xem demo: preview `svg-animation-demo` trong `.claude/launch.json` (tức `python3 -m http.server 4178 --directory design-system/life-manager/svg-animation`), rồi mở `http://localhost:4178/demo/`.
- Build lại bundle demo sau khi sửa component:
  ```bash
  node_modules/.pnpm/esbuild@0.28.2/node_modules/esbuild/bin/esbuild design-system/life-manager/svg-animation/demo/demo.tsx --bundle --minify --jsx=automatic --format=iife --define:process.env.NODE_ENV='"production"' --outfile=design-system/life-manager/svg-animation/demo/demo.bundle.js
  ```

## Cấu trúc
| File | Nội dung |
|---|---|
| `svg-motion.css` | Token thời lượng, kiểu từng icon, keyframe. Mọi chuyển động nằm trong `@media (prefers-reduced-motion: no-preference)` |
| `components/SvgBase.tsx` | Khung SVG chung (`aria-hidden`, `focusable=false`, className bắt đầu bằng tên component theo AD-10), `drawProps`, `clamp01` |
| `components/icons.tsx` | 11 icon có trạng thái |
| `components/Spinner.tsx` | Spinner chung |
| `components/feedback.tsx` | Phản hồi thao tác: `FeedbackGlyph`, `CountdownRing`, `InlineFeedback`, `FeedbackLabel`, `FeedbackRow` |
| `components/useFeedback.ts` | Hook điều khiển: `useInlineFeedback`, `useActionFeedback`, `useRowFeedback` |
| `components/index.ts` | Barrel export |
| `demo/` | Trang demo (`demo.tsx`, `index.html`, `demo.bundle.js` là file sinh ra) |

## Token
| Token | Giá trị | Dùng cho |
|---|---|---|
| `--lm-svg-fast` | 150ms | Màu, nền, mờ dần |
| `--lm-svg-base` | 200ms | Vẽ nét, xoay |
| `--lm-svg-slow` | 250ms | Vòng tiến độ, đồng hồ, làm mới |
| `--lm-svg-ease` | `cubic-bezier(.2,.7,.3,1)` | ease-out chung |
| `--lm-svg-spin` | 800ms | Chu kỳ Spinner (chỉ animation lặp khi đang tải) |

Màu lấy từ token sẵn có trong `globals.css`: `--accent`, `--on-accent`, `--danger`, `--border-field`, `--border-hairline`, `--surface-base`. Có xử lý `forced-colors`.

## API và nơi áp dụng
| Component | Props | Áp dụng tại |
|---|---|---|
| `CheckDraw` | `checked` | `components/ui/checkbox.tsx` (Indicator `forceMount`), `TodoCheckbox`, `CalendarTypeChips` |
| `ProgressRing` | `value` 0..1, `done?` | Nút ghi nhận ở hàng `HabitToday` (kích thước 28–30px) |
| `PaidBadge` | `paid` | Hàng hóa đơn trong `BillList` và `TodoTodayBlock` (thay `Receipt` + `Check`) |
| `GaugeArc` | `value`, `over?`, `intro?`, `width?` | `BudgetGauge` (thay keyframe `lm-gauge-draw` và `.motion-gauge-arc`) |
| `PlusClose` | `open` | `QuickAddButton` khi `QuickAddSheet` mở |
| `SunMoon` | `dark` | `ThemeToggle`; tùy chọn dùng thêm cho `ThemePicker` |
| `SaveStatus` | `status`: `idle`, `saving`, `saved`, `offline` | `NoteEditor` (thay `CloudCheck`, `CloudOff`, `LoaderCircle`); chữ trạng thái đặt bên cạnh trong `aria-live` |
| `RefreshSpin` | `turns` (tăng mỗi lần bấm) | `RandomQuoteCard`, `ShoppingListView`, `RoomView` |
| `ChevronToggle` | `open` | `ui/accordion.tsx`, `CalorieCard`, `IngredientCalorie`, `HabitItems`, `Segmented`, `TodoRowMenu` |
| `PinIcon` | `off` | `NoteRowMenu`, `NoteEditor`, `NoteList` |
| `EyeIcon` | `off` | `PasswordField`, `WalletList`, `CategoryList`, `NotePreview` |
| `SparklesBusy` | `busy` | `AiDraftSheet`, `DishSuggest`, `BillPaySheet`, `PlanCreateSheet` (chỉ `busy` khi AI đang chạy) |
| `Spinner` | `label?`, `showLabel?`, `size?` (mặc định 20) | Toàn bộ khoảng 20 chỗ đang dùng `Loader2`/`LoaderCircle` + `animate-spin` |

Mọi icon nhận thêm `size`, `className` và `style`.

Ví dụ:
```tsx
<button aria-label={t("notes.unpin")} aria-pressed={!pinned} onClick={toggle}>
  <PinIcon off={!pinned} />
</button>

<Spinner label={t("common.loading")} />          // tự có role="status"
<Button aria-busy><Spinner size={16} />{t("common.saving")}</Button>
```

## Phản hồi thao tác (chuẩn bị thay toast)
Thay vì toast nổi ở góc màn hình, phản hồi hiện **ngay tại chỗ vừa thao tác**, theo ba lớp:

1. **Nút bấm** (`FeedbackLabel` + `useActionFeedback`): nút Lưu chuyển qua Đang lưu (Spinner), Đã lưu (✓ tự vẽ, giữ 1,2 giây) hoặc Thử lại (!). Bốn nhãn chồng trong một ô lưới, nên bề rộng nút không đổi (đã đo: 102px ở cả 4 trạng thái).
2. **Hàng dữ liệu** (`FeedbackRow` + `useRowFeedback`): hàng vừa thêm hoặc sửa nháy nền `accent` 12% rồi mờ dần. Hàng bị xóa thu gọn trong 200ms rồi mới gỡ khỏi dữ liệu.
3. **Dòng phản hồi** (`InlineFeedback` + `useInlineFeedback`): một dòng dạng viên thuốc đặt ở đầu danh sách hoặc chân Sheet.
   - Mỗi lúc chỉ một dòng; dòng mới thay dòng cũ, giống toast hiện nay.
   - Tự ẩn sau 4 giây, hoặc 6 giây nếu có Hoàn tác (giữ đúng UX-DR9). Khi có Hoàn tác, nút hiện vòng đếm ngược `CountdownRing`.
   - Rê chuột hoặc focus vào thì tạm dừng hẹn giờ (WCAG 2.2.1).
   - Phản hồi thường dùng `role="status"`; lỗi và mất mạng dùng `role="alert"`. Không bao giờ lấy focus của người dùng.

`FeedbackGlyph` có 9 loại, mỗi glyph tự vẽ một lần khi mount (đổi `key` để phát lại):

| `kind` | Hình | Màu | Thay cho |
|---|---|---|---|
| `success` | Vòng tròn + ✓ | accent | `notifyInfo("Đã lưu")` |
| `added` | Ô vuông + dấu cộng | accent | `notifyInfo("Đã thêm …")` |
| `updated` | Hai mũi tên vòng + ✓ | accent | `notifyInfo("Đã cập nhật")` |
| `deleted` | Thùng rác, nắp bật lên rồi đóng | ink-primary | `notifyUndo("Đã xóa …")` (kèm `action` Hoàn tác) |
| `copied` | Tờ thứ hai trượt vào + ✓ | accent | `notifyInfo("Đã sao chép …")` |
| `undone` | Mũi tên quay lại | accent | Phản hồi sau khi bấm Hoàn tác |
| `error` | Vòng tròn + ! | danger | `notifyError(…)` |
| `offline` | Wifi + vạch chéo | ink-secondary | `notifyOffline()` |
| `info` | Vòng tròn + i | ink-primary | `notifyInfo` loại thông tin, `notifyAction` |

Ví dụ:
```tsx
const fb = useInlineFeedback();
const rows = useRowFeedback();

function onDelete(item: Todo) {
  rows.remove(item.id, () => hideLocally(item.id));
  fb.show("deleted", t("todo.toasts.deleted"), {
    action: { label: t("common.undo"), onClick: () => restore(item) },
  });
}

{fb.item && (
  <InlineFeedback key={fb.item.id} {...fb.item} phase={fb.phase}
    countdown={fb.item.action ? fb.item.duration : undefined}
    paused={fb.paused} onPause={fb.pause} onResume={fb.resume} />
)}

const save = useActionFeedback();
<Button aria-busy={save.state === "pending"} onClick={() => save.run(submit)}>
  <FeedbackLabel state={save.state} idle={t("common.save")} pending={t("common.saving")}
    success={t("common.saved")} error={t("common.retry")} />
</Button>
```

**Khi nào vẫn nên giữ toast:**
- Thao tác đóng Sheet hoặc chuyển trang ngay sau khi lưu, nên không còn chỗ để hiện tại chỗ. Khi đó, đặt `InlineFeedback` ở trang đích.
- Thao tác chạy nền không gắn với vùng nào trên màn hình.

Sẽ dùng `InlineFeedback` thay toast hoàn toàn hay song song thì quyết định trong task nối thư viện vào app. Mục này cần ghi vào DESIGN.md (UX-DR9).

## Luật dùng
- SVG luôn `aria-hidden`. Nhãn trợ năng (`aria-label`, `aria-pressed`, `aria-expanded`) đặt trên nút. Chuỗi lấy từ `vi.ts` (AD-8), thư viện không chứa chuỗi giao diện nào.
- Trạng thái lấy từ props. Bấm liên tiếp sẽ đặt thẳng trạng thái cuối, không phụ thuộc `transitionend`. Khi thao tác lỗi hoặc Hoàn tác, chỉ cần đổi props về giá trị cũ, nét sẽ tự chạy ngược.
- Khung icon cố định, chuyển động không làm xê dịch bố cục.
- Không dùng cho trang `error.tsx`, skeleton, trạng thái rỗng hay toast (DESIGN.md mục Chuyển động). Không thêm hiệu ứng thưởng.
- Chỉ hai thứ được lặp: `Spinner` (khi đang tải) và `SparklesBusy` (khi `busy`).
- Khi giảm chuyển động, mọi icon hiện ngay trạng thái cuối và Spinner đứng yên. Không gì bị kẹt ở `opacity: 0`.

## Chuyển vào src
Cần có task `in-progress` (qua `bmad-task`), story 7.5. Các bước:
1. Chuyển `components/*` sang `src/components/shared/motion-icons/` và thay `sr-only`, `inline-flex` bằng lớp Tailwind tương ứng (đã cùng tên).
2. Gộp `svg-motion.css` vào `src/app/globals.css`. Gỡ keyframe `lm-gauge-draw` và `.motion-gauge-arc` khi `BudgetGauge` đã dùng `GaugeArc`.
3. Đăng ký registry (`registry.py add`) cho từng `cmp:` mới, rồi thay dần theo bảng "Áp dụng tại".
4. Bổ sung mục "SVG animation vi mô" vào phần Chuyển động của DESIGN.md và MASTER.md, cùng ngoại lệ "bộ nét riêng đứng cạnh lucide".
5. Thay dần `lib/notify.ts` theo bảng `FeedbackGlyph`. Gỡ `sonner` khi không còn chỗ nào dùng.
6. Viết test Vitest (cả các hook: thay thế "mới thay cũ", tạm dừng hẹn giờ, Hoàn tác ẩn ngay, `useActionFeedback` bỏ qua kết quả của lần chạy cũ): trạng thái `data-state` đúng theo props, Spinner có `role="status"` khi có nhãn, `drawProps` ẩn/hiện đúng.
