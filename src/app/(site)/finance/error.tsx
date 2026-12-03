"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { t } from "@/lib/i18n/vi";

export default function FinanceError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Card className="FinanceError mx-auto my-8 max-w-md items-center px-6 py-8 text-center">
      <span
        aria-hidden="true"
        className="grid size-12 place-items-center rounded-xl bg-card-pink text-danger"
      >
        <AlertTriangle className="size-6" strokeWidth={1.75} />
      </span>
      <h2 className="text-lg font-semibold text-ink-primary">
        {t("finance.overview.errorTitle")}
      </h2>
      <p className="text-meta text-ink-secondary">
        {t("finance.overview.errorMessage")}
      </p>
      <Button type="button" onClick={reset} className="mt-2 cursor-pointer">
        <RotateCcw aria-hidden="true" className="size-4" strokeWidth={2} />
        <span>{t("finance.overview.retry")}</span>
      </Button>
    </Card>
  );
}
