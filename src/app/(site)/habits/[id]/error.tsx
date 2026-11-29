"use client";

import { CircleAlert } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { HabitBackLink } from "@/features/habits/components/HabitBackLink";
import { parseHabitTab } from "@/features/habits/schema";
import { t } from "@/lib/i18n/vi";

export default function HabitDetailError({ retry }: { retry: () => void }) {
  const from = parseHabitTab(useSearchParams().get("from") ?? undefined);
  return (
    <div className="HabitDetailError mx-auto flex w-full max-w-[640px] flex-col gap-2.5">
      <HabitBackLink tab={from} />
      <EmptyState
        icon={CircleAlert}
        title={t("habits.detail.errorTitle")}
        message={t("habits.detail.errorMessage")}
        titleAs="h1"
        action={
          <Button type="button" onClick={() => retry()}>
            {t("habits.detail.retry")}
          </Button>
        }
      />
    </div>
  );
}
