"use client";

import { AlertCircle, Info, Link2, Loader2 } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  importRecipeAction,
  type SignedRecipeDraft,
} from "@/features/meals/actions";
import { normalizeSourceUrl } from "@/features/meals/logic";
import { MAX_IMPORTS_PER_DAY, RECIPE_URL_MAX } from "@/features/meals/schema";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyOffline } from "@/lib/notify";

type Failure = "no_data" | "fetch_failed" | "robots" | "quota";

type Result =
  | { status: Failure }
  | { status: "duplicate"; duplicate: { id: string; name: string } }
  | null;

const FAILURE_TEXT = {
  no_data: ["meals.import.noDataTitle", "meals.import.noDataText"],
  fetch_failed: [
    "meals.import.fetchFailedTitle",
    "meals.import.fetchFailedText",
  ],
  robots: ["meals.import.robotsTitle", "meals.import.robotsText"],
  quota: ["meals.import.quotaTitle", "meals.import.quotaText"],
} as const;

export type ImportedRecipe = {
  draft: SignedRecipeDraft;
  sourceUrl: string;
  host: string;
};

type Options = {
  /** Cập nhật số lượt còn lại cho nơi mở sheet. */
  onRemaining: (remaining: number) => void;
  onImported: (imported: ImportedRecipe) => void;
  /** Trả false để hỏi người dùng trước; khi họ đồng ý thì gọi `proceed`. */
  confirmStart: (proceed: () => void) => boolean;
};

/** Trạng thái của tab "Lấy từ link"; để ở đây vì nút chính nằm ở chân sheet, ngoài panel. */
export function useRecipeImport({
  onRemaining,
  onImported,
  confirmStart,
}: Options) {
  const [url, setUrlValue] = useState("");
  const [urlError, setUrlError] = useState("");
  const [result, setResult] = useState<Result>(null);
  const [pending, startTransition] = useTransition();
  const inputId = useId();

  function setUrl(value: string) {
    setUrlValue(value);
    setUrlError("");
    setResult(null);
  }

  function fetchNow() {
    setResult(null);
    startTransition(async () => {
      let res: Awaited<ReturnType<typeof importRecipeAction>>;
      try {
        res = await importRecipeAction({ url });
      } catch {
        notifyError(t("meals.import.errors.failed"));
        return;
      }
      if (!res.ok) {
        notifyError(res.error.message || t("meals.import.errors.failed"));
        return;
      }
      onRemaining(res.data.remaining);
      if (res.data.status === "ok") {
        onImported(res.data);
        return;
      }
      setResult(res.data);
    });
  }

  function submit() {
    if (pending) return;
    if (!navigator.onLine) {
      notifyOffline();
      return;
    }
    if (!normalizeSourceUrl(url) || url.trim().length > RECIPE_URL_MAX) {
      setUrlError(t("meals.errors.url"));
      document.getElementById(inputId)?.focus();
      return;
    }
    if (confirmStart(fetchNow)) fetchNow();
  }

  function reset() {
    setUrl("");
  }

  return { url, setUrl, urlError, result, pending, inputId, submit, reset };
}

type ImportState = ReturnType<typeof useRecipeImport>;

/** Tab "Lấy từ link" trong sheet thêm Công thức. */
export function RecipeImportPanel({
  state,
  remaining,
  formId,
}: {
  state: ImportState;
  remaining: number;
  formId: string;
}) {
  const { url, setUrl, urlError, result, pending, inputId, submit } = state;
  const errorId = `${inputId}-error`;
  const duplicate = result?.status === "duplicate" ? result.duplicate : null;
  const failure =
    result && result.status !== "duplicate" ? result.status : null;
  const invalid = Boolean(urlError || duplicate);

  return (
    <form
      id={formId}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="RecipeImportPanel flex flex-col gap-3 px-4 py-3"
    >
      <div className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-control bg-card-green text-ink-green">
              <Link2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
            </span>
            <Label htmlFor={inputId} className="text-base font-semibold">
              {t("meals.import.urlLabel")}
            </Label>
          </div>
          <Badge className="bg-card-green tabular-nums text-ink-green">
            {remaining}/{MAX_IMPORTS_PER_DAY}
          </Badge>
        </div>

        <Input
          id={inputId}
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder={t("meals.import.urlPlaceholder")}
          value={url}
          disabled={pending}
          onChange={(e) => setUrl(e.target.value)}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          className="bg-surface-subtle"
        />

        {urlError ? (
          <p
            id={errorId}
            role="alert"
            className="text-meta wrap-anywhere text-danger"
          >
            {urlError}
          </p>
        ) : null}

        {!pending && !result ? (
          <p className="text-meta text-ink-secondary">
            {t("meals.import.hint")
              .replace("{n}", String(remaining))
              .replace("{max}", String(MAX_IMPORTS_PER_DAY))}
          </p>
        ) : null}
      </div>

      <div aria-live="polite" className="flex flex-col gap-2">
        {pending ? (
          <div className="flex items-center gap-2.5 rounded-card border border-hairline bg-surface-subtle p-3.5 text-meta text-ink-secondary">
            <Loader2
              aria-hidden="true"
              className="size-4 shrink-0 animate-spin text-accent motion-reduce:animate-none"
            />
            <span>{t("meals.import.loadingStatus")}</span>
          </div>
        ) : null}

        {duplicate ? (
          <div
            id={errorId}
            role="alert"
            className="flex items-start gap-2.5 rounded-card border border-hairline bg-surface-subtle p-4"
          >
            <Info
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-accent"
              strokeWidth={1.75}
            />
            <p className="min-w-0 text-sm wrap-anywhere text-ink-primary">
              {t("meals.sheet.duplicate").replace("{name}", duplicate.name)}
            </p>
          </div>
        ) : null}

        {failure ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-card border border-danger/40 bg-card-pink p-4"
          >
            <AlertCircle
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-danger"
              strokeWidth={1.75}
            />
            <div className="min-w-0 flex-1">
              <p className="font-semibold text-ink-primary">
                {t(FAILURE_TEXT[failure][0])}
              </p>
              <p className="mt-0.5 text-sm text-ink-secondary">
                {t(FAILURE_TEXT[failure][1])}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </form>
  );
}

/** Nút ở chân sheet theo kết quả: lấy, thử lại, nhập tay hoặc mở công thức đã có. */
export function RecipeImportFooter({
  state,
  formId,
  onManual,
  onOpenExisting,
}: {
  state: ImportState;
  formId: string;
  onManual: () => void;
  onOpenExisting: (id: string) => void;
}) {
  const { blocked } = useRequireOnline();
  const { result, pending } = state;
  const button = "min-w-0 flex-1 cursor-pointer px-3";

  if (result?.status === "duplicate") {
    return (
      <Button
        type="button"
        onClick={() => onOpenExisting(result.duplicate.id)}
        className="w-full cursor-pointer whitespace-normal"
      >
        {t("meals.sheet.openExisting")}
      </Button>
    );
  }
  if (result) {
    return (
      <div className="flex flex-wrap gap-2">
        {result.status === "fetch_failed" ? (
          <Button
            type="submit"
            form={formId}
            variant="outline"
            requiresOnline
            className={button}
          >
            {t("meals.import.retry")}
          </Button>
        ) : null}
        <Button type="button" onClick={onManual} className={button}>
          {t("meals.import.manual")}
        </Button>
      </div>
    );
  }
  return (
    <Button
      type="submit"
      form={formId}
      requiresOnline
      disabled={pending}
      aria-disabled={blocked || undefined}
      className="w-full cursor-pointer"
    >
      {pending ? (
        <Loader2
          aria-hidden="true"
          className="size-4 animate-spin motion-reduce:animate-none"
        />
      ) : null}
      <span>{pending ? t("meals.import.loading") : t("meals.import.submit")}</span>
    </Button>
  );
}
