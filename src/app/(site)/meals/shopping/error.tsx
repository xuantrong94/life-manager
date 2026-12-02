"use client";

import { CircleAlert } from "lucide-react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/vi";

export default function ShoppingError({ reset }: { reset: () => void }) {
  return (
    <div className="ShoppingError mx-auto w-full max-w-[640px]">
      <EmptyState
        icon={CircleAlert}
        title={t("meals.shopping.errorTitle")}
        message={t("meals.shopping.errorMessage")}
        titleAs="h1"
        action={
          <Button type="button" onClick={() => reset()}>
            {t("meals.shopping.retry")}
          </Button>
        }
      />
    </div>
  );
}
