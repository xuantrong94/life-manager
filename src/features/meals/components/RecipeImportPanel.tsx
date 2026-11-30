"use client";

import { useId, useState, useTransition } from "react";
import { useRequireOnline } from "@/components/shared/OnlineProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { importRecipeAction } from "@/features/meals/actions";
import { normalizeSourceUrl, type RecipeDraft } from "@/features/meals/logic";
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
  draft: RecipeDraft;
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

/** Tab "Lấy từ link" trong sheet thêm Công thức (Story 5.7). */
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
      className="RecipeImportPanel flex flex-col gap-2 px-4 py-2"
    >
      <div>
        <Label htmlFor={inputId} className="mb-1.5 block">
          {t("meals.import.urlLabel")}
        </Label>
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
        />
        {urlError || duplicate ? (
          <p
            id={errorId}
            role="alert"
            className="mt-1.5 text-[0.8125rem] wrap-anywhere text-danger"
          >
            {duplicate
              ? t("meals.sheet.duplicate").replace("{name}", duplicate.name)
              : urlError}
          </p>
        ) : null}
      </div>
      <div aria-live="polite">
        {pending ? (
          <p className="text-[0.8125rem] text-ink-secondary">
            {t("meals.import.loadingStatus")}
          </p>
        ) : null}
        {failure ? (
          <div role="alert" className="rounded-lg border border-danger p-3">
            <p className="font-semibold text-ink-primary">
              {t(FAILURE_TEXT[failure][0])}
            </p>
            <p className="text-sm text-ink-primary">
              {t(FAILURE_TEXT[failure][1])}
            </p>
          </div>
        ) : null}
      </div>
      {!pending && !result ? (
        <p className="text-[0.8125rem] text-ink-secondary">
          {t("meals.import.hint")
            .replace("{n}", String(remaining))
            .replace("{max}", String(MAX_IMPORTS_PER_DAY))}
        </p>
      ) : null}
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
      {pending ? t("meals.import.loading") : t("meals.import.submit")}
    </Button>
  );
}
