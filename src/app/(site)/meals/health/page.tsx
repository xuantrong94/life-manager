import { Suspense } from "react";
import { Skeleton } from "@/components/shared/Skeleton";
import { HealthProfileForm } from "@/features/meals/components/HealthProfileForm";
import { getHealthProfile } from "@/features/meals/queries";
import { requireUser } from "@/lib/auth";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

function HealthSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      className="HealthSkeleton flex w-full flex-col gap-5"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-5 w-28 rounded-md" />
        <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("meals.health.title")}
        </h1>
        <Skeleton className="h-4 w-80 max-w-full rounded-md" />
      </div>
      <div aria-hidden="true" className="h-9" />
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <Skeleton className="h-44 rounded-card lg:col-span-4" />
        <div className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-5 lg:col-span-8">
          <Skeleton className="h-control-lg w-72 max-w-full rounded-pill" />
          <Skeleton className="h-28 w-full rounded-control" />
          <div className="grid grid-cols-2 gap-3">
            <Skeleton className="h-16 rounded-control" />
            <Skeleton className="h-16 rounded-control" />
          </div>
          <Skeleton className="h-control-lg w-36 self-end rounded-pill" />
        </div>
      </div>
    </div>
  );
}

async function HealthContent() {
  const user = await requireUser();
  const profile = await getHealthProfile(user.id);
  const currentYear = Number(toLocalDate(new Date()).slice(0, 4));
  return (
    <HealthProfileForm initialProfile={profile} currentYear={currentYear} />
  );
}

export default function MealsHealthPage() {
  return (
    <Suspense fallback={<HealthSkeleton />}>
      <HealthContent />
    </Suspense>
  );
}
