# Prompt cho công cụ thiết kế bên ngoài — form đăng nhập / đăng ký

Dùng cho: v0, Google Stitch, Figma AI, Uizard… Sau khi có kết quả, gửi lại **ảnh chụp + mã/Figma link + assets banner** để tôi gắn vào task.
Nguồn quy ước: `design-system/life-manager/MASTER.md` (DESIGN.md thắng khi lệch). Mọi giá trị màu dưới đây là token đã chốt, không đổi.

## A. Prompt giao diện (dán nguyên khối)

```text
Design the Login and Register screens for "Life Manager", a Vietnamese personal "all-in-one" web app
(calendar, to-do, finance, habits, meal plan, notes). Mobile-first (390px), then tablet 768px and desktop 1280px.
All UI copy is Vietnamese with diacritics (text can run long; wrap to two lines, never truncate).

STYLE: professional yet soft and gently feminine. Calm paper-notebook minimalism with a warm, caring tone
(think Notion x a mindful planner app). Airy white space, hairline borders, flat surfaces, rounded corners.
No gradients, no glassmorphism, no heavy shadows, no neon, no glitter, no cartoon mascots, no emoji as icons.
Femininity comes only from: soft rounded shapes (pill buttons, 8px inputs), a gentle sage-green accent,
warm off-white neutrals, friendly microcopy and a soft pastel banner illustration. Never childish.

DESIGN TOKENS (use exactly; light / dark):
- surface-base #FFFFFF / #1B1B1A ; surface-subtle #F7F7F5 / #242423
- ink-primary #2B2A28 / #F1EFEB ; ink-secondary #6F6B65 / #A8A39B
- border-hairline #EAE8E4 / #34332F
- accent (primary action, focus) #3F7D58 / #7CC096 ; danger #C8423B (errors only)
- optional pastel for banner only: blue #E6F1F8, green #E7F2EA, purple #EFEAF6, orange #FCEBDD, yellow #FBF3D8, pink #FBEAF0
  (dark: #1F2D38, #1F2E25, #2A2434, #35281D, #332D18, #352230)
- radius: input 8px, card 16px, primary button pill (999px)
- font: Be Vietnam Pro only. display 28/700, title 18/600, body 16/400, label 14/500, meta 13/400, line-height 1.5
- icons: Lucide line icons, 1.75 stroke, one family
- spacing scale 4/8/12/16/24/32 ; page margin 16px on phone

LAYOUT:
- Mobile (390): BANNER SLOT at the very top, full width, 390x180 (see banner prompt), rounded bottom corners 24px
  or inset with 16px margin and 16px radius (show both options). Below: wordmark "Life Manager" (small, accent),
  H1, one friendly sentence, the form, primary button directly under the last field (NOT sticky),
  then a switch link. Single column, max form width 400px.
- Tablet/Desktop: split screen. Left 50% = banner panel (taller crop, same artwork, full-bleed, 640x800 area),
  right 50% = centered form column (max 400px). Banner slot must be clearly marked as replaceable.
- Banner slot is an image container only (alt text, object-fit cover, safe focal area on the right/center);
  UI must work with NO banner too (collapses gracefully).

SCREEN 1 — /login
- Wordmark "Life Manager"; H1 "Chào bạn quay lại"; subtitle "Đăng nhập để xem không gian riêng của bạn."
- Fields (visible labels above inputs, 48px height, 16px text): "Email", "Mật khẩu" with show/hide eye button (48px hit area, aria-pressed)
- Primary button pill 48px: "Đăng nhập"
- Switch: "Chưa có tài khoản? Đăng ký"
- Error state: a bordered summary box (role=alert, danger border, title "Chưa đăng nhập được") with ONE generic message
  "Email hoặc mật khẩu chưa đúng. Bạn kiểm tra lại rồi thử lần nữa nhé." (never say which one is wrong).
- Loading state: button disabled with small spinner, label "Đang đăng nhập…".

SCREEN 2 — /register
- H1 "Tạo tài khoản"; subtitle "Chỉ mất một phút để bắt đầu."
- Fields: "Tên hiển thị", "Email", "Mật khẩu" (eye toggle + helper "Từ 8 ký tự trở lên." turning to "✓ Đủ 8 ký tự" in accent when met),
  "Nhập lại mật khẩu" (eye toggle)
- Primary button pill: "Đăng ký" ; switch: "Đã có tài khoản? Đăng nhập"
- Error state: summary box "Có 2 chỗ cần sửa" with links to each invalid field + inline message under each invalid field
  (danger text + danger border), e.g. "Email chưa đúng định dạng, ví dụ ten@email.com.",
  "Mật khẩu nhập lại chưa khớp. Bạn gõ lại giúp mình nhé."

STATES to show for every input: default, focus (accent 3px ring at 30%), filled, error, disabled.
Both light and dark themes. Dark is NOT the default.

ACCESSIBILITY: contrast >= 4.5:1 text, 3:1 borders/icons; touch targets >= 44px with >= 8px gaps; visible focus ring;
labels not placeholder-only; allow paste and password managers (autocomplete email / current-password / new-password);
respect prefers-reduced-motion; motion only 150-250ms ease on color/border.

DO NOT ADD: "Forgot password", "Remember me", social login, terms checkbox, progress steps, illustrations of people with faces,
streaks/badges/gamification, second primary button, sticky bottom button.

DELIVERABLES: Login + Register x (mobile, tablet, desktop) x (light, dark) x (default, error);
component sheet (input states, password field, primary button, error summary, banner slot with 3 crops);
export as Tailwind CSS + React (Next.js App Router, shadcn/ui Input/Button/Label) using CSS variables for the tokens above.
```

## B. Prompt banner (dán vào công cụ tạo ảnh: Midjourney, DALL·E, Ideogram, Imagen…)

Chạy một lần với tỉ lệ rộng (mobile), một lần với tỉ lệ dọc (desktop). Cùng chủ đề để hai bản khớp nhau.

```text
Soft, elegant flat vector illustration banner for a Vietnamese personal life-planner web app called "Life Manager".
Mood: calm, caring, gently feminine, professional, mindful, optimistic. Paper-notebook minimalism.
Subject: an abstract, tidy "planning desk from above" scene made of simple rounded shapes — a pastel calendar card,
a small checklist card with a tick, a coin/wallet shape, a small potted leaf plant, a book, a cup of tea,
a sprig of flowers (optional), all arranged with generous empty space. No people, no faces, no text, no logos, no letters.
Style: flat 2D, clean geometry, smooth rounded corners, very subtle paper texture, NO gradients, NO glow, NO drop shadows,
NO 3D, NO glitter, NO neon, no clutter.
Palette (use only these): off-white background #F7F7F5 or white #FFFFFF; pastels blue #E6F1F8, green #E7F2EA,
purple #EFEAF6, orange #FCEBDD, yellow #FBF3D8, pink #FBEAF0; accents sage green #3F7D58, soft blue #2F6B96,
soft purple #6B53A0, warm orange #B8611F, rose #B5416F (small amounts only); hairline outlines #EAE8E4.
Composition: main subject in the RIGHT 55% of the frame, left 35% left calm and empty (the app headline may sit there on desktop);
keep the center-right safe area free of tiny details so it survives cropping to 390x180 (mobile) and 640x800 (desktop).
Edges should feel airy; background is a flat pastel, not an image of a room.

Variants to generate:
1) WIDE 390x180 (render at 1170x540, 3x): horizontal, 13:6
2) TALL 640x800 (render at 1920x2400, 3x): vertical, 4:5
3) DARK versions of both: same shapes, background #1B1B1A, pastels use the dark card tones
   (#1F2D38, #1F2E25, #2A2434, #35281D, #332D18, #352230), accents lighter (#7CC096 etc.), keep contrast soft.
Negative prompt: text, letters, watermark, people, face, hands, photo-realistic, 3D render, gradient, glow, shadow, neon, busy pattern, stock photo.
```

## C. Assets cần gửi lại cho task

| Gửi | Chi tiết |
|---|---|
| Banner mobile | `login-banner-wide.webp` (sáng) và `-dark.webp`, 1170x540, ≤ 150 KB |
| Banner desktop | `login-banner-tall.webp` và `-dark.webp`, 1920x2400, ≤ 300 KB |
| Mockup | ảnh chụp (PNG) từng màn + link Figma/v0 hoặc mã xuất ra |
| Ghi chú | công cụ đã dùng, chỗ nào đã chỉnh tay |

Tôi sẽ đặt assets vào `public/auth/` (có `width/height` khai báo, `alt` qua `vi.ts`, `next/image` `priority` cho banner đầu trang) khi thực hiện task.

## D. Lưu ý lệch với MASTER (cần bạn chốt)

- MASTER ghi "màu chỉ đến từ thẻ khu vực"; banner dùng pastel của các khu vực nên cần bạn **chấp thuận ngoại lệ** (màn xác thực là nơi duy nhất có banner).
- "Nữ tính" được thể hiện bằng hình khối bo tròn, pastel và giọng văn, không đổi accent `#3F7D58`.
