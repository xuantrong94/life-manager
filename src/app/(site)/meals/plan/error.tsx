"use client";

import { CircleAlert } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/vi";

export default function MealPlanError({ reset }: { reset: () => void }) {
  return (
    <div className="MealPlanError mx-auto w-full max-w-[640px]">
      <EmptyState
        icon={CircleAlert}
        title={t("meals.plan.errorTitle")}
        message={t("meals.plan.errorMessage")}
        titleAs="h1"
        action={
          <Button type="button" onClick={() => reset()}>
            {t("meals.plan.retry")}
          </Button>
        }
      />
    </div>
  );
}
