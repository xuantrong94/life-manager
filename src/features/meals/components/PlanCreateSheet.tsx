"use client";

import { Flame, Moon, Soup, Sun, Utensils } from "lucide-react";
import { useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { SegmentedField } from "@/components/shared/Segmented";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createPlanAction,
  savePlanOptionsAction,
} from "@/features/meals/actions";
import type { MealScope } from "@/features/meals/access";
import {
  DEFAULT_BUSY_DAYS,
  PLAN_PEOPLE_MAX,
  type PlanMode,
  type PlanTemplate,
} from "@/features/meals/plan";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

const WEEKDAY_SHORT: { day: number; label: string }[] = [
  { day: 1, label: "T2" },
  { day: 2, label: "T3" },
  { day: 3, label: "T4" },
  { day: 4, label: "T5" },
  { day: 5, label: "T6" },
  { day: 6, label: "T7" },
  { day: 7, label: "CN" },
];

type SheetPurpose = "create" | "regenerate" | "options";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  purpose: SheetPurpose;
  scope?: MealScope;
  weekStart: string;
  planId?: string;
  initialMode?: PlanMode;
  initialWeekendComplex?: boolean;
  initialPeople?: number;
  initialBusyDays?: readonly number[];
  onCompleted: () => void;
};

/** Sheet lập tuần mới, lập lại hoặc chỉnh tùy chọn Thực đơn tuần (phương án, số người, cuối tuần, ngày Bận/Rảnh). */
export function PlanCreateSheet({
  open,
  onOpenChange,
  purpose,
  scope = "private",
  weekStart,
  planId,
  initialMode = "simple_dinner",
  initialWeekendComplex = true,
  initialPeople = 2,
  initialBusyDays = DEFAULT_BUSY_DAYS,
  onCompleted,
}: Props) {
  const [mode, setMode] = useState<PlanMode>(initialMode);
  const [template, setTemplate] = useState<PlanTemplate>("full");
  const [weekendComplex, setWeekendComplex] = useState(initialWeekendComplex);
  const [peopleText, setPeopleText] = useState(String(initialPeople));
  const [busyDays, setBusyDays] = useState<number[]>([...initialBusyDays]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function toggleBusyDay(day: number) {
    setBusyDays((prev) =>
      prev.includes(day)
        ? prev.filter((d) => d !== day)
        : [...prev, day].sort((a, b) => a - b),
    );
  }

  function handleSubmit() {
    setError(null);
    const people = Number(peopleText);
    if (!Number.isInteger(people) || people < 1 || people > PLAN_PEOPLE_MAX) {
      setError(t("meals.plan.errors.people"));
      return;
    }

    startTransition(async () => {
      if (purpose === "options" && planId) {
        const res = await savePlanOptionsAction({
          planId,
          mode,
          weekendComplex,
          people,
          busyDays,
        });
        if (!res.ok) {
          setError(res.error.message);
          notifyError(res.error.message);
          return;
        }
        notifyInfo(
          res.data.revertedToDraft
            ? t("meals.plan.toasts.revertedToDraft")
            : t("meals.plan.toasts.optionsSaved"),
        );
        onOpenChange(false);
        onCompleted();
        return;
      }

      const res = await createPlanAction({
        scope,
        weekStart,
        mode,
        weekendComplex,
        people,
        busyDays,
        defaultTemplate: template,
        overwrite: purpose === "regenerate",
      });
      if (!res.ok) {
        setError(res.error.message);
        notifyError(res.error.message);
        return;
      }
      notifyInfo(t("meals.plan.toasts.created"));
      onOpenChange(false);
      onCompleted();
    });
  }

  const title =
    purpose === "options"
      ? t("meals.plan.sheet.optionsTitle")
      : purpose === "regenerate"
        ? t("meals.plan.sheet.regenerateTitle")
        : t("meals.plan.sheet.createTitle");

  const submitLabel = pending
    ? t("meals.plan.sheet.saving")
    : purpose === "options"
      ? t("meals.plan.sheet.submitOptions")
      : t("meals.plan.sheet.submitCreate");

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      className="PlanCreateSheet"
      footer={
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={pending}
          >
            {t("meals.plan.sheet.cancel")}
          </Button>
          <Button
            type="button"
            requiresOnline
            className="flex-1"
            onClick={handleSubmit}
            disabled={pending}
          >
            {submitLabel}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 px-4 py-3">
        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-danger px-3 py-2 text-sm text-danger"
          >
            {error}
          </p>
        ) : null}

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
          <p className="text-[0.8125rem] text-ink-secondary">
            {t(`meals.plan.modes.${mode}` as const)}
          </p>
        </div>

        {purpose !== "options" ? (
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
                  icon: <Utensils aria-hidden="true" strokeWidth={1.75} />,
                },
                {
                  value: "single",
                  label: t("meals.plan.templates.single"),
                  icon: <Soup aria-hidden="true" strokeWidth={1.75} />,
                },
              ]}
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="plan-people">{t("meals.plan.sheet.peopleLabel")}</Label>
          <Input
            id="plan-people"
            type="number"
            inputMode="numeric"
            min={1}
            max={PLAN_PEOPLE_MAX}
            value={peopleText}
            onChange={(e) => setPeopleText(e.target.value)}
            data-autofocus=""
          />
        </div>

        {mode !== "complex" ? (
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[0.9375rem] text-ink-primary">
            <input
              type="checkbox"
              checked={weekendComplex}
              onChange={(e) => setWeekendComplex(e.target.checked)}
              className="size-5 rounded border-field accent-accent"
            />
            <span>{t("meals.plan.sheet.weekendComplexLabel")}</span>
          </label>
        ) : null}

        <fieldset className="flex flex-col gap-1.5">
          <legend className="text-sm font-semibold text-ink-primary">
            {t("meals.plan.sheet.busyDaysLabel")}
          </legend>
          <ChipRow label={t("meals.plan.sheet.busyDaysLabel")}>
            {WEEKDAY_SHORT.map(({ day, label }) => {
              const isBusy = busyDays.includes(day);
              const chipText = isBusy
                ? t("meals.plan.sheet.dayBusyChip").replace("{day}", label)
                : t("meals.plan.sheet.dayFreeChip").replace("{day}", label);
              return (
                <Chip
                  key={day}
                  selected={isBusy}
                  onSelect={() => toggleBusyDay(day)}
                  className="h-11 px-3.5 text-[0.9375rem] whitespace-nowrap before:inset-0"
                >
                  {chipText}
                </Chip>
              );
            })}
          </ChipRow>
        </fieldset>
      </div>
    </Sheet>
  );
}
