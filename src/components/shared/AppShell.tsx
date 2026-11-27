import { Search } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import {
  ensureFinanceDefaults,
  listActiveCategories,
  listActiveWallets,
} from "@/features/finance/queries";
import { requireUser } from "@/lib/auth";
import { t } from "@/lib/i18n/vi";
import { OfflineBanner } from "./OfflineBanner";
import { QuickAddButton } from "./QuickAddButton";
import { SideNav } from "./SideNav";
import { SkeletonRow } from "./Skeleton";
import { TabBar } from "./TabBar";
import { UserBadge } from "./UserBadge";

async function SideNavUser() {
  const user = await requireUser();
  return (
    <UserBadge
      name={user.name}
      compactOnTablet
      className="px-1.5 py-1 lg:px-2"
    />
  );
}

async function QuickAddSlot({ variant }: { variant: "fab" | "bar" }) {
  const user = await requireUser();
  await ensureFinanceDefaults(user.id);
  const [wallets, categories] = await Promise.all([
    listActiveWallets(user.id),
    listActiveCategories(user.id),
  ]);
  return (
    <QuickAddButton
      variant={variant}
      wallets={wallets}
      categories={categories}
    />
  );
}

/**
 * Khung trang (site): link bỏ qua, điều hướng (tab bar / thanh bên), thanh trên (desktop),
 * banner mất mạng, nút thêm nhanh và vùng nội dung. Nội dung có padding dưới đủ chỗ cho
 * tab bar + nút "+" nên không bị che.
 */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-1 md:flex-row">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:border-2 focus:border-accent focus:bg-surface-base focus:px-3 focus:py-1.5 focus:text-[0.8125rem] focus:font-semibold focus:text-accent"
      >
        {t("nav.skipToContent")}
      </a>
      <SideNav
        userSlot={
          <Suspense fallback={<SkeletonRow />}>
            <SideNavUser />
          </Suspense>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="hidden items-center gap-3 border-b border-hairline px-6 py-4 lg:flex">
          <Link
            href="/search"
            className="flex h-11 max-w-md flex-1 items-center gap-2.5 rounded-pill border border-field bg-surface-subtle px-4 text-[0.9375rem] whitespace-nowrap text-ink-secondary outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Search aria-hidden="true" className="size-5" strokeWidth={1.75} />
            {t("nav.search")}
          </Link>
          <Suspense fallback={<QuickAddButton variant="bar" />}>
            <QuickAddSlot variant="bar" />
          </Suspense>
        </header>
        <OfflineBanner />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 pt-5 pb-[calc(9.5rem+env(safe-area-inset-bottom))] outline-none md:px-6 md:pt-6 md:pb-28 lg:pb-10"
        >
          {children}
        </main>
      </div>
      <TabBar />
      <Suspense fallback={<QuickAddButton variant="fab" />}>
        <QuickAddSlot variant="fab" />
      </Suspense>
    </div>
  );
}
