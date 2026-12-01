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
      className="HealthSkeleton mx-auto flex w-full max-w-[640px] flex-col gap-3"
    >
      <span className="sr-only">{t("common.loading")}</span>
      <Skeleton className="h-6 w-24 rounded-md" />
      <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
        {t("meals.health.title")}
      </h1>
      <Skeleton className="h-4 w-4/5 rounded-md" />
      <Skeleton className="h-12 w-full rounded-pill" />
      <div className="flex flex-col gap-2 rounded-card border border-hairline bg-surface-base p-3.5">
        <Skeleton className="h-4 w-3/4 rounded-md" />
        <Skeleton className="h-3.5 w-2/3 rounded-md" />
        <Skeleton className="h-3.5 w-1/2 rounded-md" />
        <Skeleton className="mt-2 h-11 w-48 rounded-md" />
        <Skeleton className="h-11 w-24 rounded-md" />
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
