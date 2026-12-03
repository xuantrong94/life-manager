"use client";

import {
  AlertCircle,
  Flame,
  Info,
  Loader2,
  Moon,
  Soup,
  Sparkles,
  Sun,
  Utensils,
} from "lucide-react";
import { useMemo, useRef, useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { SegmentedField } from "@/components/shared/Segmented";
import { Sheet } from "@/components/shared/Sheet";
import { Skeleton } from "@/components/shared/Skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { buildWeekDays } from "@/features/calendar/logic";
import {
  applyAiDraftAction,
  draftPlanAction,
  restorePlanItemsAction,
} from "@/features/meals/actions";
import type { MealScope } from "@/features/meals/access";
import {
  AI_PLAN_MAX_RECIPES,
  AI_PLAN_MIN_RECIPES,
  type AiDroppedSlot,
  DEFAULT_BUSY_DAYS,
  PLAN_PEOPLE_MAX,
  type PlannedMealItem,
  type PlanMode,
  type PlanStatus,
  type PlanTemplate,
} from "@/features/meals/plan";
import type { PlanRecipeOption } from "@/features/meals/queries";
import { MAX_AI_ASKS_PER_DAY } from "@/features/meals/suggest";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { formatWeekdayDayMonth, isoWeekday } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyUndo } from "@/lib/notify";

const WEEKDAY_SHORT: { day: number; label: string }[] = [
  { day: 1, label: "T2" },
  { day: 2, label: "T3" },
  { day: 3, label: "T4" },
  { day: 4, label: "T5" },
  { day: 5, label: "T6" },
  { day: 6, label: "T7" },
  { day: 7, label: "CN" },
];

type PreviewData = {
  items: PlannedMealItem[];
  droppedSlots: AiDroppedSlot[];
  validCount: number;
  totalSlots: number;
};

type ErrorBanner = {
  title: string;
  body: string;
  isQuota?: boolean;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  scope?: MealScope;
  weekStart: string;
  recipes: readonly PlanRecipeOption[];
  initialMode: PlanMode;
  initialWeekendComplex: boolean;
  initialPeople: number;
  initialBusyDays: readonly number[];
  existingItemCount: number;
  existingStatus: PlanStatus | null;
  initialRemaining: number;
  onApplied: () => void;
  onFallbackManual: () => void;
};

/** Sheet hai bước nhờ AI lập bản nháp Thực đơn tuần: chọn Công thức → xem trước → Áp dụng (Hoàn tác 6 giây). */
export function AiDraftSheet({
  open,
  onOpenChange,
  scope = "private",
  weekStart,
  recipes,
  initialMode,
  initialWeekendComplex,
  initialPeople,
  initialBusyDays,
  existingItemCount,
  existingStatus,
  initialRemaining,
  onApplied,
  onFallbackManual,
}: Props) {
  const [step, setStep] = useState<"select" | "loading" | "preview">("select");
  const [mode, setMode] = useState<PlanMode>(initialMode);
  const [template, setTemplate] = useState<PlanTemplate>("full");
  const [weekendComplex, setWeekendComplex] = useState(initialWeekendComplex);
  const [peopleText, setPeopleText] = useState(String(initialPeople));
  const [busyDays, setBusyDays] = useState<number[]>(
    initialBusyDays.length > 0 ? [...initialBusyDays] : [...DEFAULT_BUSY_DAYS],
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    recipes.slice(0, AI_PLAN_MAX_RECIPES).map((r) => r.id),
  );
  const [remaining, setRemaining] = useState(initialRemaining);
  const [errorBanner, setErrorBanner] = useState<ErrorBanner | null>(null);
  const [preview, setPreview] = useState<PreviewData | null>(null);
  const [confirmOverwrite, setConfirmOverwrite] = useState(false);
  const [applying, startApply] = useTransition();
  const reqSeqRef = useRef(0);

  const days = useMemo(
    () => buildWeekDays(weekStart).map((c) => c.date),
    [weekStart],
  );
  const [previewDay, setPreviewDay] = useState(days[0] ?? weekStart);
  const activePreviewDay = days.includes(previewDay) ? previewDay : days[0];

  const recipeById = useMemo(
    () => new Map(recipes.map((r) => [r.id, r])),
    [recipes],
  );
  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);
  const busySet = useMemo(() => new Set(busyDays), [busyDays]);

  function toggleBusyDay(day: number) {
    setBusyDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b),
    );
  }

  function toggleRecipe(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= AI_PLAN_MAX_RECIPES) return prev;
      return [...prev, id];
    });
  }

  async function runDraft() {
    setErrorBanner(null);
    const people = Number(peopleText);
    if (!Number.isInteger(people) || people < 1 || people > PLAN_PEOPLE_MAX) {
      setErrorBanner({
        title: t("meals.plan.errors.people"),
        body: "",
      });
      return;
    }
    if (selectedIds.length < AI_PLAN_MIN_RECIPES) {
      setErrorBanner({
        title: t("meals.plan.ai.errors.minRecipes"),
        body: "",
      });
      return;
    }
    if (selectedIds.length > AI_PLAN_MAX_RECIPES) {
      setErrorBanner({
        title: t("meals.plan.ai.errors.maxRecipes"),
        body: "",
      });
      return;
    }

    const seq = ++reqSeqRef.current;
    setStep("loading");

    const res = await draftPlanAction({
      weekStart,
      mode,
      weekendComplex,
      people,
      busyDays,
      defaultTemplate: template,
      recipeIds: selectedIds,
    });

    if (seq !== reqSeqRef.current) return;

    if (!res.ok) {
      setStep("select");
      setErrorBanner({
        title: t("meals.plan.ai.errors.lowQualityTitle"),
        body: res.error.message,
      });
      return;
    }

    const data = res.data;
    if (data.status === "disabled") {
      setStep("select");
      setErrorBanner({
        title: t("meals.plan.ai.disabledHint"),
        body: "",
      });
      return;
    }
    if (data.status === "quota") {
      setRemaining(0);
      setStep("select");
      setErrorBanner({
        title: t("meals.plan.ai.errors.quotaTitle"),
        body: t("meals.plan.ai.errors.quotaBody"),
        isQuota: true,
      });
      return;
    }

    setRemaining(data.remaining);

    if (data.status === "error") {
      setStep("select");
      setErrorBanner({
        title: t("meals.plan.ai.errors.lowQualityTitle"),
        body: t(`meals.plan.ai.errors.${data.reason}` as const),
      });
      return;
    }

    if (data.status === "lowQuality") {
      setStep("select");
      setErrorBanner({
        title: t("meals.plan.ai.errors.lowQualityTitle"),
        body: t("meals.plan.ai.errors.lowQualityBody")
          .replace("{valid}", String(data.validCount))
          .replace("{total}", String(data.totalSlots)),
      });
      return;
    }

    setPreview({
      items: data.items,
      droppedSlots: data.droppedSlots,
      validCount: data.validCount,
      totalSlots: data.totalSlots,
    });
    setPreviewDay(days[0] ?? weekStart);
    setStep("preview");
  }

  function executeApply(overwrite: boolean) {
    if (!preview) return;
    setConfirmOverwrite(false);
    const people = Math.max(
      1,
      Math.min(PLAN_PEOPLE_MAX, Number(peopleText) || initialPeople),
    );
    const currentPreview = preview;
    startApply(async () => {
      const res = await applyAiDraftAction({
        scope,
        weekStart,
        mode,
        weekendComplex,
        people,
        busyDays,
        items: currentPreview.items,
        overwrite,
      });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }

      const { droppedDeletedCount, snapshot } = res.data;
      const msg =
        droppedDeletedCount > 0
          ? t("meals.plan.ai.toasts.appliedWithDropped")
              .replace("{valid}", String(currentPreview.validCount))
              .replace("{total}", String(currentPreview.totalSlots))
              .replace("{deleted}", String(droppedDeletedCount))
          : t("meals.plan.ai.toasts.applied")
              .replace("{valid}", String(currentPreview.validCount))
              .replace("{total}", String(currentPreview.totalSlots));

      onOpenChange(false);
      onApplied();

      notifyUndo(msg, () => {
        startApply(async () => {
          const undoRes = await restorePlanItemsAction(snapshot);
          if (!undoRes.ok) {
            notifyError(undoRes.error.message);
            return;
          }
          notifyInfo(t("meals.plan.ai.toasts.undone"));
          onApplied();
        });
      });
    });
  }

  function handleClickApply() {
    if (existingItemCount > 0) {
      setConfirmOverwrite(true);
    } else {
      executeApply(true);
    }
  }

  function handleCancel() {
    reqSeqRef.current += 1;
    onOpenChange(false);
  }

  function dropReasonText(drop: AiDroppedSlot): string {
    if (drop.reason === "busy_effort") {
      const name = drop.recipeId
        ? (recipeById.get(drop.recipeId)?.name ?? "")
        : "";
      return t("meals.plan.ai.dropReasons.busy_effort").replace("{name}", name);
    }
    return t(`meals.plan.ai.dropReasons.${drop.reason}` as const);
  }

  const sheetTitle =
    step === "loading"
      ? t("meals.plan.ai.stepLoadingTitle")
      : step === "preview"
        ? t("meals.plan.ai.step2Title")
        : t("meals.plan.ai.step1Title");

  const previewDayItems = useMemo(
    () =>
      preview
        ? preview.items.filter((i) => i.date === activePreviewDay)
        : [],
    [preview, activePreviewDay],
  );
  const previewDayDrops = useMemo(
    () =>
      preview
        ? preview.droppedSlots.filter((d) => d.date === activePreviewDay)
        : [],
    [preview, activePreviewDay],
  );

  const footer =
    step === "loading" ? (
      <div className="flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="w-full cursor-pointer"
          onClick={handleCancel}
        >
          {t("meals.plan.ai.cancel")}
        </Button>
      </div>
    ) : step === "preview" && preview ? (
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1 cursor-pointer"
          onClick={handleCancel}
          disabled={applying}
        >
          {t("meals.plan.ai.cancel")}
        </Button>
        <Button
          type="button"
          variant="outline"
          requiresOnline
          className="flex-1 cursor-pointer"
          disabled={applying || remaining <= 0}
          onClick={runDraft}
        >
          {t("meals.plan.ai.regenerate").replace("{n}", String(remaining))}
        </Button>
        <Button
          type="button"
          requiresOnline
          className="flex-1 cursor-pointer"
          disabled={applying}
          onClick={handleClickApply}
        >
          {applying ? (
            <Loader2
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
          ) : null}
          <span>
            {applying ? t("meals.plan.ai.applying") : t("meals.plan.ai.apply")}
          </span>
        </Button>
      </div>
    ) : errorBanner ? (
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1 cursor-pointer"
          onClick={() => {
            onOpenChange(false);
            onFallbackManual();
          }}
        >
          {t("meals.plan.ai.fallbackManual")}
        </Button>
        {!errorBanner.isQuota ? (
          <Button
            type="button"
            requiresOnline
            className="flex-1 cursor-pointer"
            onClick={runDraft}
          >
            {t("meals.plan.ai.retry")}
          </Button>
        ) : null}
      </div>
    ) : (
      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1 cursor-pointer"
          onClick={handleCancel}
        >
          {t("meals.plan.ai.cancel")}
        </Button>
        <Button
          type="button"
          requiresOnline
          className="flex-1 cursor-pointer"
          disabled={
            remaining <= 0 ||
            selectedIds.length < AI_PLAN_MIN_RECIPES ||
            selectedIds.length > AI_PLAN_MAX_RECIPES
          }
          onClick={runDraft}
        >
          <Sparkles aria-hidden="true" className="size-4" />
          <span>{t("meals.plan.ai.submit")}</span>
        </Button>
      </div>
    );

  return (
    <>
      <Sheet
        open={open}
        onOpenChange={(next) => {
          if (!next) handleCancel();
          else onOpenChange(true);
        }}
        title={sheetTitle}
        className="AiDraftSheet md:w-[40rem]"
        footer={footer}
      >
        <div className="flex flex-col gap-4 px-4 py-3">
          {step === "loading" ? (
            <div className="flex flex-col gap-3">
              <div
                role="status"
                className="flex items-center gap-2.5 rounded-card border border-hairline bg-surface-subtle p-3.5 text-meta text-ink-secondary"
              >
                <Loader2
                  aria-hidden="true"
                  className="size-4 shrink-0 animate-spin text-accent motion-reduce:animate-none"
                />
                <span>{t("meals.plan.ai.loadingNote")}</span>
              </div>
              <Skeleton className="h-16 w-full rounded-card" />
              <Skeleton className="h-16 w-full rounded-card" />
              <Skeleton className="h-16 w-full rounded-card" />
            </div>
          ) : step === "preview" && preview ? (
            <div className="flex flex-col gap-3">
              <div className="w-full overflow-x-auto pb-0.5">
                <div
                  role="group"
                  aria-label={t("meals.plan.selectDayLabel")}
                  className="grid min-w-full grid-cols-7 gap-1.5"
                >
                  {days.map((date) => {
                    const wd = isoWeekday(date);
                    const isSelected = date === activePreviewDay;
                    const dayNum = Number(date.slice(8, 10));
                    const isBusy = busySet.has(wd);
                    return (
                      <button
                        key={date}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setPreviewDay(date)}
                        className={cn(
                          "flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-control border px-1 py-1 text-xs transition-colors",
                          isSelected
                            ? "border-accent bg-accent text-on-accent"
                            : isBusy
                              ? "border-hairline bg-surface-subtle text-ink-primary hover:bg-surface-base"
                              : "border-hairline bg-surface-base text-ink-primary hover:bg-surface-subtle",
                          FOCUS_RING_OFFSET,
                        )}
                      >
                        <span className="text-[0.6875rem]">
                          {WEEKDAY_SHORT[wd - 1]?.label}
                        </span>
                        <span className="text-[0.9375rem] font-semibold tabular-nums">
                          {dayNum}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {(["lunch", "dinner"] as const).map((slot) => {
                const slotItems = previewDayItems.filter(
                  (i) => i.slot === slot,
                );
                const drop = previewDayDrops.find((d) => d.slot === slot);
                return (
                  <section
                    key={slot}
                    className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-4"
                  >
                    <h3 className="border-b border-hairline pb-2 text-[0.9375rem] font-semibold text-ink-primary">
                      {formatWeekdayDayMonth(activePreviewDay)} ·{" "}
                      {t(`meals.plan.slots.${slot}` as const)}
                    </h3>
                    {drop ? (
                      <div className="flex flex-col gap-0.5 rounded-control border border-dashed border-danger/50 bg-card-pink p-3 text-meta">
                        <strong className="text-danger">
                          {t("meals.plan.ai.droppedHeading")
                            .replace(
                              "{day}",
                              formatWeekdayDayMonth(drop.date),
                            )
                            .replace(
                              "{slot}",
                              t(`meals.plan.slots.${drop.slot}` as const),
                            )}
                        </strong>
                        <span className="text-ink-primary">
                          {dropReasonText(drop)}
                        </span>
                      </div>
                    ) : slotItems.length === 0 ? (
                      <p className="text-meta text-ink-secondary">
                        {t("meals.plan.slotEmpty")}
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {slotItems.map((item, idx) => {
                          const rec = recipeById.get(item.recipeId);
                          return (
                            <li
                              key={`${item.recipeId}-${idx}`}
                              className="flex flex-col gap-1.5 rounded-control border border-hairline bg-surface-subtle p-3"
                            >
                              <span className="font-semibold text-ink-primary">
                                {rec?.name ?? item.recipeId}
                              </span>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <Badge className="bg-card-purple text-xs text-ink-purple">
                                  {t("meals.plan.ai.badge")}
                                </Badge>
                                {rec ? (
                                  <>
                                    <Badge className="bg-surface-base text-xs text-ink-secondary">
                                      {t(
                                        `meals.dishTypes.${rec.dishType}` as const,
                                      )}
                                    </Badge>
                                    <Badge className="bg-surface-base text-xs text-ink-secondary">
                                      {t(
                                        `meals.efforts.${rec.effort}` as const,
                                      )}
                                    </Badge>
                                  </>
                                ) : null}
                                <span className="text-xs tabular-nums text-ink-secondary">
                                  {t("meals.plan.servingsCount").replace(
                                    "{n}",
                                    String(item.servings),
                                  )}
                                </span>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                );
              })}

              <p className="text-meta text-ink-secondary">
                {preview.droppedSlots.length > 0
                  ? t("meals.plan.ai.previewSummary")
                      .replace("{valid}", String(preview.validCount))
                      .replace("{total}", String(preview.totalSlots))
                      .replace("{dropped}", String(preview.droppedSlots.length))
                  : t("meals.plan.ai.previewAllValid")
                      .replace("{valid}", String(preview.validCount))
                      .replace("{total}", String(preview.totalSlots))}
              </p>
            </div>
          ) : (
            /* Bước 1/2: tùy chọn + danh sách tick Công thức + khung ghi chú */
            <>
              {errorBanner ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-card border border-danger/40 bg-card-pink p-4 text-sm"
                >
                  <AlertCircle
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-danger"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <strong className="text-danger">{errorBanner.title}</strong>
                    {errorBanner.body ? (
                      <p className="text-ink-primary">{errorBanner.body}</p>
                    ) : null}
                    <p className="text-meta text-ink-secondary">
                      {t("meals.plan.ai.keptSelection").replace(
                        "{n}",
                        String(selectedIds.length),
                      )}
                    </p>
                  </div>
                </div>
              ) : null}

              <div className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
                <div className="flex flex-col gap-1.5">
                  <Label>{t("meals.plan.sheet.modeLabel")}</Label>
                  <SegmentedField
                    label={t("meals.plan.sheet.modeLabel")}
                    value={mode}
                    onChange={(v) => setMode(v)}
                    options={[
                      {
                        value: "simple_dinner",
                        label: t("meals.plan.modesShort.simple_dinner"),
                        icon: <Moon aria-hidden="true" strokeWidth={1.75} />,
                      },
                      {
                        value: "simple_morning",
                        label: t("meals.plan.modesShort.simple_morning"),
                        icon: <Sun aria-hidden="true" strokeWidth={1.75} />,
                      },
                      {
                        value: "complex",
                        label: t("meals.plan.modesShort.complex"),
                        icon: <Flame aria-hidden="true" strokeWidth={1.75} />,
                      },
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>{t("meals.plan.templates.label")}</Label>
                  <SegmentedField
                    label={t("meals.plan.templates.label")}
                    value={template}
                    onChange={(v) => setTemplate(v)}
                    options={[
                      {
                        value: "full",
                        label: t("meals.plan.templates.full"),
                        icon: (
                          <Utensils aria-hidden="true" strokeWidth={1.75} />
                        ),
                      },
                      {
                        value: "single",
                        label: t("meals.plan.templates.single"),
                        icon: <Soup aria-hidden="true" strokeWidth={1.75} />,
                      },
                    ]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="ai-plan-people">
                    {t("meals.plan.sheet.peopleLabel")}
                  </Label>
                  <Input
                    id="ai-plan-people"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={PLAN_PEOPLE_MAX}
                    value={peopleText}
                    onChange={(e) => setPeopleText(e.target.value)}
                    className="bg-surface-subtle sm:max-w-40"
                  />
                </div>

                {mode !== "complex" ? (
                  <label className="flex min-h-control cursor-pointer items-center gap-2.5 text-[0.9375rem] text-ink-primary">
                    <input
                      type="checkbox"
                      checked={weekendComplex}
                      onChange={(e) => setWeekendComplex(e.target.checked)}
                      className="size-5 rounded border-field accent-accent"
                    />
                    <span>{t("meals.plan.sheet.weekendComplexLabel")}</span>
                  </label>
                ) : null}

                <div className="border-t border-hairline pt-3">
                  <fieldset className="flex flex-col gap-2 border-0 p-0">
                    <legend className="mb-1.5 text-sm font-semibold text-ink-primary">
                      {t("meals.plan.sheet.busyDaysLabel")}
                    </legend>
                    <ChipRow label={t("meals.plan.sheet.busyDaysLabel")}>
                      {WEEKDAY_SHORT.map(({ day, label }) => {
                        const isBusy = busyDays.includes(day);
                        return (
                          <Chip
                            key={day}
                            selected={isBusy}
                            onSelect={() => toggleBusyDay(day)}
                            className="h-control px-3 text-[0.9375rem] whitespace-nowrap before:inset-0"
                          >
                            {isBusy
                              ? t("meals.plan.sheet.dayBusyChip").replace(
                                  "{day}",
                                  label,
                                )
                              : t("meals.plan.sheet.dayFreeChip").replace(
                                  "{day}",
                                  label,
                                )}
                          </Chip>
                        );
                      })}
                    </ChipRow>
                  </fieldset>
                </div>
              </div>

              {/* Danh sách chọn Công thức */}
              <div className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong className="text-sm text-ink-primary">
                    {t("meals.plan.ai.recipesHeading")
                      .replace("{selected}", String(selectedIds.length))
                      .replace("{total}", String(recipes.length))}
                  </strong>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedIds(
                          recipes
                            .slice(0, AI_PLAN_MAX_RECIPES)
                            .map((r) => r.id),
                        )
                      }
                      className="min-h-control cursor-pointer text-meta font-semibold text-accent hover:underline"
                    >
                      {t("meals.plan.ai.selectAll")}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedIds([])}
                      className="min-h-control cursor-pointer text-meta text-ink-secondary hover:underline"
                    >
                      {t("meals.plan.ai.clearSelection")}
                    </button>
                  </div>
                </div>
                <p className="text-meta text-ink-secondary">
                  {t("meals.plan.ai.minRecipesHint")}
                </p>
                <ul className="flex max-h-60 flex-col gap-1 overflow-y-auto rounded-control border border-hairline bg-surface-subtle p-2">
                  {recipes.map((recipe) => {
                    const checked = selectedSet.has(recipe.id);
                    const meta = [
                      t(`meals.dishTypes.${recipe.dishType}` as const),
                      t(`meals.efforts.${recipe.effort}` as const),
                      recipe.totalMinutes
                        ? t("meals.totalMinutes").replace(
                            "{n}",
                            String(recipe.totalMinutes),
                          )
                        : null,
                    ]
                      .filter(Boolean)
                      .join(" · ");
                    return (
                      <li key={recipe.id}>
                        <label className="flex min-h-control cursor-pointer items-start gap-2.5 rounded-control px-2.5 py-2 transition-colors hover:bg-surface-base">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRecipe(recipe.id)}
                            className="mt-1 size-5 shrink-0 rounded border-field accent-accent"
                          />
                          <span className="flex min-w-0 flex-col">
                            <span className="text-[0.9375rem] font-medium wrap-anywhere text-ink-primary">
                              {recipe.name}
                            </span>
                            <span className="text-meta text-ink-secondary">
                              {meta}
                            </span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* Khung ghi chú dữ liệu gửi & không lọc dị ứng */}
              <div className="flex items-start gap-2.5 rounded-card border border-hairline bg-surface-subtle p-3.5 text-meta">
                <Info
                  aria-hidden="true"
                  className="mt-0.5 size-4 shrink-0 text-ink-secondary"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <strong className="text-ink-primary">
                    {t("meals.plan.ai.sendBoxTitle")}
                  </strong>
                  <ul className="list-disc space-y-0.5 pl-4 text-ink-secondary">
                    <li>{t("meals.plan.ai.sendBoxItem1")}</li>
                    <li>{t("meals.plan.ai.sendBoxItem2")}</li>
                  </ul>
                  <p className="text-ink-secondary">
                    {t("meals.plan.ai.sendBoxPrivacy")}
                  </p>
                  <p className="mt-1 font-medium tabular-nums text-ink-primary">
                    {t("meals.plan.ai.quotaLine")
                      .replace("{n}", String(remaining))
                      .replace("{max}", String(MAX_AI_ASKS_PER_DAY))}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </Sheet>

      {/* Hộp xác nhận ghi đè khi tuần đã có món */}
      <Dialog open={confirmOverwrite} onOpenChange={setConfirmOverwrite}>
        <DialogContent role="alertdialog">
          <DialogTitle>
            {t("meals.plan.ai.confirmOverwriteTitle").replace(
              "{n}",
              String(existingItemCount),
            )}
          </DialogTitle>
          <DialogDescription>
            {existingStatus === "approved"
              ? t("meals.plan.ai.confirmOverwriteBodyApproved")
              : t("meals.plan.ai.confirmOverwriteBodyDraft")}
          </DialogDescription>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 cursor-pointer"
              onClick={() => setConfirmOverwrite(false)}
            >
              {t("meals.plan.ai.keepOld")}
            </Button>
            <Button
              type="button"
              requiresOnline
              className="flex-1 cursor-pointer"
              onClick={() => executeApply(true)}
            >
              {t("meals.plan.ai.replaceAll")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
