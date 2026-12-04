"use client";

import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n/vi";

export default function NotesError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <section
        role="alert"
        className="flex flex-col items-start justify-between gap-4 rounded-card border border-danger/30 bg-card-pink p-5 md:flex-row md:items-center"
      >
        <div className="flex items-start gap-3">
          <CircleAlert
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-danger"
            strokeWidth={1.75}
          />
          <div className="flex flex-col gap-1">
            <h1 className="text-title text-ink-primary">
              {t("notes.errorTitle")}
            </h1>
            <p className="text-sm text-ink-secondary sm:text-base">
              {t("notes.errorMessage")}
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={reset}
          className="shrink-0 bg-surface-base"
        >
          {t("notes.retry")}
        </Button>
      </section>
    </div>
  );
}
