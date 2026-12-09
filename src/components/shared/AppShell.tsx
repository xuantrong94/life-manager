import { Search } from "lucide-react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import {
  ensureFinanceDefaults,
  listActiveCategories,
  listActiveWallets,
} from "@/features/finance/queries";
import { readingLibraryHref } from "@/features/habits/logic";
import { listHabits } from "@/features/habits/queries";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { requireUser } from "@/lib/auth";
import { cn } from "@/lib/cn";
import { formatShellDate, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { FeedbackSlot } from "./FeedbackSlot";
import { MobileHeader } from "./MobileHeader";
import { MotionProvider } from "./MotionProvider";
import { OfflineBanner } from "./OfflineBanner";
import { QuickAddButton } from "./QuickAddButton";
import { QuickAddDataProvider, QuickAddDataSync } from "./QuickAddData";
import { SideNav } from "./SideNav";
import { TabBar } from "./TabBar";

async function SideNavSlot() {
  const user = await requireUser();
  const habits = await listHabits(user.id);
  return (
    <SideNav
      user={{ name: user.name, email: user.email }}
      readingHref={readingLibraryHref(habits)}
    />
  );
}

async function MobileHeaderSlot() {
  const user = await requireUser();
  const habits = await listHabits(user.id);
  const today = toLocalDate(new Date());
  return (
    <MobileHeader
      user={{ name: user.name, email: user.email }}
      dateLabel={formatShellDate(today, "short")}
      readingHref={readingLibraryHref(habits)}
    />
  );
}

async function DesktopDate() {
  await requireUser();
  const today = toLocalDate(new Date());
  return (
    <span className="font-medium text-ink-primary tabular-nums">
      {formatShellDate(today, "long")}
    </span>
  );
}

/** Ví và Danh mục của menu "+" (kèm gieo mặc định); `null` khi truy vấn lỗi. */
async function loadQuickAddData() {
  try {
    const user = await requireUser();
    await ensureFinanceDefaults(user.id);
    const [wallets, categories] = await Promise.all([
      listActiveWallets(user.id),
      listActiveCategories(user.id),
    ]);
    return { wallets, categories };
  } catch (error) {
    unstable_rethrow(error);
    console.error(error);
    return null;
  }
}

/** Tải riêng sau Suspense nên không giữ chân nút "+". */
async function QuickAddDataSlot() {
  return <QuickAddDataSync data={await loadQuickAddData()} />;
}

/**
 * Khung trang (site): link bỏ qua, thanh bên thu gọn (desktop/tablet), thanh trên (desktop/tablet),
 * thanh đầu + ngăn kéo tài khoản + tab bar (điện thoại), banner mất mạng, nút thêm nhanh và vùng nội dung.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <MotionProvider>
      <QuickAddDataProvider>
        <div className="AppShell flex min-h-dvh flex-1 md:flex-row">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:border-2 focus:border-accent focus:bg-surface-base focus:px-3 focus:py-1.5 focus:text-[0.8125rem] focus:font-semibold focus:text-accent"
          >
            {t("nav.skipToContent")}
          </a>

          <Suspense fallback={<SideNav />}>
            <SideNavSlot />
          </Suspense>

          <div className="flex min-w-0 flex-1 flex-col">
            <header className="hidden h-16 shrink-0 items-center gap-3 border-b border-hairline bg-surface-base px-6 md:flex lg:px-8">
              <Suspense
                fallback={
                  <span
                    aria-hidden="true"
                    className="inline-block h-5 w-40 rounded bg-surface-subtle"
                  />
                }
              >
                <DesktopDate />
              </Suspense>

              <Link
                href="/search"
                aria-label={t("nav.search")}
                className={cn(
                  "ml-auto inline-flex size-11 shrink-0 items-center justify-center rounded-control border border-field bg-surface-subtle text-ink-secondary hover:bg-card-green/40 lg:w-[260px] lg:justify-start lg:gap-2 lg:px-3.5 lg:text-[0.9375rem]",
                  FOCUS_RING_OFFSET,
                )}
              >
                <Search
                  aria-hidden="true"
                  className="size-5 shrink-0"
                  strokeWidth={1.75}
                />
                <span className="hidden truncate lg:inline">
                  {t("nav.searchPlaceholder")}
                </span>
              </Link>

              <QuickAddButton variant="bar" />
            </header>

            <Suspense fallback={<MobileHeader />}>
              <MobileHeaderSlot />
            </Suspense>

            <OfflineBanner />

            <main
              id="main-content"
              tabIndex={-1}
              className="flex-1 px-4 pt-5 pb-[calc(var(--tab-bar-height)+var(--fab-size)+2rem+env(safe-area-inset-bottom))] outline-none md:px-6 md:pt-6 md:pb-28 lg:px-8 lg:pb-10"
            >
              {/* Khe dự phòng: chỉ hiện khi trang chưa có FeedbackSlot riêng dưới tiêu đề. */}
              <FeedbackSlot priority="shell" className="mb-3" />
              {children}
            </main>
          </div>

          <TabBar />

          <QuickAddButton variant="fab" />
        </div>
        <Suspense fallback={null}>
          <QuickAddDataSlot />
        </Suspense>
      </QuickAddDataProvider>
    </MotionProvider>
  );
}
