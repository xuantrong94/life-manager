"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { SlidingIndicator } from "@/components/shared/SlidingIndicator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";

type ViewKey = "today" | "finance" | "calendar";

type Props = {
  hasBudgetRow: boolean;
  budgetSlot?: ReactNode;
  calendarSlot: ReactNode;
  todoSlot: ReactNode;
  dinnerSlot: ReactNode;
};

function subscribeMobile(onStoreChange: () => void) {
  const mq = window.matchMedia("(max-width: 767px)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getMobileSnapshot(): boolean {
  return window.matchMedia("(max-width: 767px)").matches;
}

/**
 * Điều phối bố cục phần thân trang chủ theo 3 cỡ màn:
 * - Điện thoại (< 768px): tab shadcn "Hôm nay" (mặc định), "Thu chi" (ẩn nếu trống), "Lịch tháng".
 * - Tablet (768–1023px): một cột Ngân sách → To-do & Thực đơn → Lịch tháng (không role="tabpanel").
 * - Desktop (>= 1024px): hàng Ngân sách (8/4) trên, dưới chia 7/5 (Lịch trái, To-do + Thực đơn phải).
 */
export function DashboardViews({
  hasBudgetRow,
  budgetSlot,
  calendarSlot,
  todoSlot,
  dinnerSlot,
}: Props) {
  const [tab, setTab] = useState<ViewKey>("today");
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    getMobileSnapshot,
    () => false,
  );

  const activeTab: ViewKey =
    tab === "finance" && !hasBudgetRow ? "today" : tab;

  function handleTabChange(next: string) {
    const view = next as ViewKey;
    setTab(view);
    if (view === "finance") {
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    }
  }

  return (
    <div className="DashboardViews flex flex-col gap-4">
      <div className="md:hidden">
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList
            aria-label={t("dashboard.tabs.label")}
            className="w-full justify-between"
          >
            <TabsTrigger
              id="dashboard-tab-today"
              value="today"
              aria-controls={isMobile ? "dashboard-panel-today" : undefined}
              className={cn(
                "relative flex-1 px-3 text-sm transition-colors duration-150",
                FOCUS_RING_OFFSET,
                activeTab === "today"
                  ? "text-on-accent forced-colors:text-[HighlightText]"
                  : "text-ink-primary",
              )}
            >
              {activeTab === "today" ? (
                <SlidingIndicator
                  layoutId="dashboard-tab-pill"
                  className="absolute inset-0 rounded-full bg-accent forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]"
                />
              ) : null}
              <span className="relative z-10">{t("dashboard.tabs.today")}</span>
            </TabsTrigger>
            {hasBudgetRow ? (
              <TabsTrigger
                id="dashboard-tab-finance"
                value="finance"
                aria-controls={isMobile ? "dashboard-panel-finance" : undefined}
                className={cn(
                  "relative flex-1 px-3 text-sm transition-colors duration-150",
                  FOCUS_RING_OFFSET,
                  activeTab === "finance"
                    ? "text-on-accent forced-colors:text-[HighlightText]"
                    : "text-ink-primary",
                )}
              >
                {activeTab === "finance" ? (
                  <SlidingIndicator
                    layoutId="dashboard-tab-pill"
                    className="absolute inset-0 rounded-full bg-accent forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]"
                  />
                ) : null}
                <span className="relative z-10">
                  {t("dashboard.tabs.finance")}
                </span>
              </TabsTrigger>
            ) : null}
            <TabsTrigger
              id="dashboard-tab-calendar"
              value="calendar"
              aria-controls={isMobile ? "dashboard-panel-calendar" : undefined}
              className={cn(
                "relative flex-1 px-3 text-sm transition-colors duration-150",
                FOCUS_RING_OFFSET,
                activeTab === "calendar"
                  ? "text-on-accent forced-colors:text-[HighlightText]"
                  : "text-ink-primary",
              )}
            >
              {activeTab === "calendar" ? (
                <SlidingIndicator
                  layoutId="dashboard-tab-pill"
                  className="absolute inset-0 rounded-full bg-accent forced-colors:forced-color-adjust-none forced-colors:bg-[Highlight]"
                />
              ) : null}
              <span className="relative z-10">
                {t("dashboard.tabs.calendar")}
              </span>
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {hasBudgetRow && budgetSlot ? (
        <div
          id={isMobile ? "dashboard-panel-finance" : undefined}
          role={isMobile ? "tabpanel" : undefined}
          aria-labelledby={isMobile ? "dashboard-tab-finance" : undefined}
          data-dashboard-slot="budget"
          className={cn(
            "empty:hidden",
            activeTab !== "finance" && "hidden md:block",
          )}
        >
          {budgetSlot}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[7fr_5fr] lg:items-start">
        <div
          id={isMobile ? "dashboard-panel-calendar" : undefined}
          role={isMobile ? "tabpanel" : undefined}
          aria-labelledby={isMobile ? "dashboard-tab-calendar" : undefined}
          data-dashboard-slot="calendar"
          className={cn(
            "order-2 min-w-0 lg:order-1",
            activeTab !== "calendar" && "hidden md:block",
          )}
        >
          {calendarSlot}
        </div>

        <div
          id={isMobile ? "dashboard-panel-today" : undefined}
          role={isMobile ? "tabpanel" : undefined}
          aria-labelledby={isMobile ? "dashboard-tab-today" : undefined}
          data-dashboard-slot="todo"
          className={cn(
            "order-1 flex min-w-0 flex-col gap-4 lg:order-2",
            activeTab !== "today" && "hidden md:flex",
          )}
        >
          {todoSlot}
          {dinnerSlot}
        </div>
      </div>
    </div>
  );
}
