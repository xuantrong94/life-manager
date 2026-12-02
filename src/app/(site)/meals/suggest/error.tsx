"use client";

import { CircleAlert } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/vi";

export default function MealsSuggestError({ retry }: { retry: () => void }) {
  return (
    <div className="MealsSuggestError mx-auto w-full max-w-[640px]">
      <EmptyState
        icon={CircleAlert}
        title={t("meals.suggest.errorTitle")}
        message={t("meals.suggest.errorMessage")}
        titleAs="h1"
        action={
          <Button type="button" onClick={() => retry()}>
            {t("meals.retry")}
          </Button>
        }
      />
    </div>
  );
}
