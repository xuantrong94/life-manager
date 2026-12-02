"use client";

import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/vi";

export default function MealRoomError({ reset }: { reset: () => void }) {
  return (
    <div className="MealRoomError mx-auto w-full max-w-[760px]">
      <section className="flex flex-col items-start gap-3 rounded-card border border-hairline bg-surface-base p-4">
        <h1 className="text-title text-ink-primary">
          {t("meals.room.errorTitle")}
        </h1>
        <p className="text-sm text-ink-secondary">
          {t("meals.room.errorMessage")}
        </p>
        <Button type="button" onClick={reset}>
          {t("meals.room.retry")}
        </Button>
      </section>
    </div>
  );
}
