import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { DashboardGreeting } from "@/features/dashboard/components/DashboardGreeting";
import { SummaryCards } from "@/features/dashboard/components/SummaryCards";
import { localHour } from "@/features/dashboard/logic";
import { requireUser } from "@/lib/auth";
import { DEFAULT_TIMEZONE, toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="DashboardSkeleton mx-auto flex w-full max-w-[1120px] flex-col gap-4"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-1.5">
        <Skeleton className="h-8 w-64 max-w-full rounded-md" />
        <Skeleton className="h-5 w-48 max-w-full rounded-md" />
      </div>
    </div>
  );
}

async function DashboardContent() {
  const user = await requireUser();
  const now = new Date();
  const today = toLocalDate(now, DEFAULT_TIMEZONE);
  const hour = localHour(now, DEFAULT_TIMEZONE);

  return (
    <div className="DashboardPage mx-auto flex w-full max-w-[1120px] flex-col gap-4">
      <DashboardGreeting name={user.name} hour={hour} today={today} />

      {/*
        Khung bố cục ba cỡ màn theo EXPERIENCE (Story 6.1; nội dung các khối điền ở Story 6.2–6.4):
        - Điện thoại (<768px): xếp dọc Lời chào → To-do (order-1) → Thẻ (order-2) → Lịch (order-3).
        - Tablet (768–1023px): Thẻ (order-1, đủ chiều ngang) → hai cột Lịch (order-2) + To-do (order-3).
        - Desktop (>=1024px): Thẻ (order-1, đủ chiều ngang) → Lịch trái 1.5fr (order-2) + To-do phải 1fr (order-3).
      */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-[1.5fr_1fr]">
        <div
          data-dashboard-slot="cards"
          className="order-2 md:order-1 md:col-span-2"
        >
          <SummaryCards userId={user.id} today={today} />
        </div>
        <div
          data-dashboard-slot="calendar"
          aria-label={t("dashboard.sections.calendar")}
          className="order-3 min-w-0 empty:hidden md:order-2"
        />
        <div
          data-dashboard-slot="todo"
          aria-label={t("dashboard.sections.todo")}
          className="order-1 min-w-0 empty:hidden md:order-3"
        />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
