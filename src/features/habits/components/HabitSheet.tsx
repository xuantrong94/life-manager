"use client";

import {
  BookOpen,
  Droplet,
  Dumbbell,
  GraduationCap,
  Heart,
  type LucideIcon,
  Moon,
  Pencil,
  Sprout,
  CircleCheck,
  Timer,
  Hash,
  ListChecks,
  Sun,
  CalendarDays,
  CalendarRange,
  Calendar,
} from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { ColorPicker } from "@/components/shared/ColorPicker";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { IconPicker } from "@/components/shared/IconPicker";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createHabitAction,
  updateHabitAction,
} from "@/features/habits/actions";
import {
  HABIT_ICONS,
  HABIT_STUDY_PRESET,
  type HabitIcon,
  type HabitKind,
  type HabitPeriod,
  type HabitRow,
  readHabitTarget,
  splitDurationMinutes,
} from "@/features/habits/logic";
import {
  HABIT_KIND_VALUES,
  HABIT_PERIOD_VALUES,
  HABIT_UNIT_MAX,
  habitSchema,
  MAX_HABITS_PER_USER,
  normalizeHabitText,
} from "@/features/habits/schema";
import type { CardColor } from "@/lib/card-colors";
import { SegmentedField } from "@/components/shared/Segmented";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { SaveButtonLabel } from "@/components/shared/SaveButtonLabel";

const KIND_ICONS: Record<HabitKind, LucideIcon> = {
  check: CircleCheck,
  duration: Timer,
  count: Hash,
  progress: ListChecks,
};

const PERIOD_ICONS: Record<HabitPeriod, LucideIcon> = {
  day: Sun,
  week: CalendarDays,
  month: CalendarRange,
  year: Calendar,
};

export const HABIT_ICON_COMPONENTS: Record<HabitIcon, LucideIcon> = {
  "book-open": BookOpen,
  droplet: Droplet,
  dumbbell: Dumbbell,
  moon: Moon,
  "graduation-cap": GraduationCap,
  pencil: Pencil,
  heart: Heart,
  sprout: Sprout,
};

const UNIT_SUGGESTIONS = ["times", "glasses", "pages", "steps"] as const;

type Form = {
  /** Mẫu chọn khi tạo; khi sửa không dùng tới. */
  preset: "study" | "custom";
  name: string;
  kind: HabitKind;
  period: HabitPeriod;
  target: string;
  hours: string;
  minutes: string;
  unit: string;
  icon: HabitIcon;
  color: CardColor;
};

type Field = "name" | "targetValue" | "minutes" | "unit";
type FieldErrors = Partial<Record<Field, string>>;
const FIELD_ORDER: readonly Field[] = [
  "name",
  "targetValue",
  "minutes",
  "unit",
];

function initialForm(habit?: HabitRow | null): Form {
  const duration =
    habit?.kind === "duration" ? splitDurationMinutes(habit.targetValue) : null;
  return {
    preset: "custom",
    name: habit?.name ?? "",
    kind: habit?.kind ?? "check",
    period: habit?.period ?? "week",
    target: habit && !duration ? String(habit.targetValue) : "",
    hours: duration?.hours ?? "",
    minutes: duration?.minutes ?? "",
    unit:
      habit && (habit.kind === "count" || habit.kind === "progress")
        ? habit.unit
        : "",
    icon: habit?.icon ?? "sprout",
    color: habit?.color ?? "green",
  };
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chế độ sửa: truyền Thói quen cần sửa; không truyền là thêm mới. */
  habit?: HabitRow | null;
  /** Thói quen hiện có để báo trùng tên ngay ở client. */
  existing: readonly HabitRow[];
};

/** Sheet thêm hoặc sửa Thói quen (Story 4.1, FR-26). Khi sửa, Kiểu theo dõi bị khóa. */
export function HabitSheet({ open, onOpenChange, habit, existing }: Props) {
  const baseId = useId();
  const isEdit = Boolean(habit);
  const init = initialForm(habit);
  const [form, setForm] = useState<Form>(init);
  const [errors, setErrors] = useState<FieldErrors>({});
  /** Biểu mẫu ngay trước khi chọn mẫu, để bỏ chọn thì trả về. */
  const beforeTemplate = useRef<Form>(init);
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  // Chỉ đặt lại khi mở: lúc sheet đang đóng, nội dung giữ nguyên cho tới khi trượt xuống hết.
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (open) {
      setForm(init);
      setErrors({});
    }
  }

  const dirty = (Object.keys(init) as (keyof Form)[]).some(
    (k) => form[k] !== init[k],
  );
  const dailyCheck = form.kind === "check" && form.period === "day";
  const typedUnit = form.kind === "count" || form.kind === "progress";
  const ids = {
    name: `${baseId}-name`,
    targetValue: `${baseId}-target`,
    minutes: `${baseId}-minutes`,
    unit: `${baseId}-unit`,
  } satisfies Record<Field, string>;

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    // Đổi Kiểu hoặc Kỳ làm giới hạn mục tiêu đổi theo nên bỏ lỗi cũ của mục tiêu.
    const clears: Partial<Record<keyof Form, Field[]>> = {
      name: ["name"],
      unit: ["unit"],
      target: ["targetValue"],
      hours: ["targetValue"],
      // Chỉ xóa lỗi tổng thời lượng khi ô giờ không sai.
      minutes: /^\d*$/.test(form.hours.trim())
        ? ["minutes", "targetValue"]
        : ["minutes"],
      kind: ["targetValue", "minutes", "unit"],
      period: ["targetValue"],
    };
    const fields = clears[key] ?? [];
    setErrors((prev) => {
      const next = { ...prev };
      for (const f of fields) delete next[f];
      return next;
    });
  }

  const fromStudy = form.preset === "study";

  function toggleStudy() {
    setErrors({});
    if (fromStudy) {
      setForm(beforeTemplate.current);
      return;
    }
    beforeTemplate.current = form;
    const { hours, minutes } = splitDurationMinutes(
      HABIT_STUDY_PRESET.targetValue,
    );
    setForm({
      ...form,
      preset: HABIT_STUDY_PRESET.preset,
      name: t("habits.study.name"),
      kind: HABIT_STUDY_PRESET.kind,
      period: HABIT_STUDY_PRESET.period,
      hours,
      minutes,
      icon: HABIT_STUDY_PRESET.icon,
      color: HABIT_STUDY_PRESET.color,
    });
  }

  function showErrors(next: FieldErrors) {
    setErrors(next);
    setTimeout(() => summaryRef.current?.focus(), 0);
  }

  /** Gom mọi lỗi cùng lúc: schema bỏ qua kiểm theo Kiểu khi một ô khác sai nên kiểm thêm ở đây. */
  function validate() {
    const read = readHabitTarget(form);
    const next: FieldErrors = { ...read.errors };
    const parsed = habitSchema.safeParse({
      name: form.name,
      kind: form.kind,
      period: form.period,
      targetValue: read.targetValue,
      unit: form.unit,
      icon: form.icon,
      color: form.color,
      preset: form.preset,
    });
    for (const issue of parsed.error?.issues ?? []) {
      const field = issue.path[0] as Field;
      if (field === "name" || field === "unit") next[field] ??= issue.message;
    }
    const unitLength = normalizeHabitText(form.unit).length;
    if (typedUnit && (unitLength < 1 || unitLength > HABIT_UNIT_MAX)) {
      next.unit = t("habits.errors.unitLength");
    }
    const wanted = normalizeHabitText(form.name).toLocaleLowerCase("vi-VN");
    if (!habit && existing.length >= MAX_HABITS_PER_USER) {
      next.name = t("habits.errors.limitReached");
    } else if (
      !next.name &&
      existing.some(
        (h) =>
          h.id !== habit?.id && h.name.toLocaleLowerCase("vi-VN") === wanted,
      )
    ) {
      next.name = t("habits.errors.duplicateName");
    }
    return { next, data: parsed.data };
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const { next, data } = validate();
    if (!data || Object.keys(next).length > 0) {
      showErrors(next);
      return;
    }
    setErrors({});
    startTransition(async () => {
      let res: Awaited<ReturnType<typeof createHabitAction>>;
      try {
        res = habit
          ? await updateHabitAction({ ...data, id: habit.id })
          : await createHabitAction(data);
      } catch {
        // Mất mạng giữa chừng hoặc máy chủ lỗi: giữ sheet và dữ liệu đã nhập.
        notifyError(t("habits.toasts.saveFailed"));
        return;
      }
      if (!res.ok) {
        const onName = [
          t("habits.errors.duplicateName"),
          t("habits.errors.limitReached"),
        ];
        if (onName.includes(res.error.message)) {
          showErrors({ name: res.error.message });
          return;
        }
        notifyError(res.error.message || t("habits.toasts.saveFailed"));
        return;
      }
      notifyInfo(isEdit ? t("habits.toasts.saved") : t("habits.toasts.added"), {
        kind: isEdit ? "success" : "added",
      });
      onOpenChange(false);
    });
  }

  const errorItems = FIELD_ORDER.flatMap((f) =>
    errors[f] ? [{ id: ids[f], message: errors[f] }] : [],
  );

  function field(
    key: Field,
    label: string,
    value: string,
    onChange: (v: string) => void,
    extra?: React.ComponentProps<typeof Input>,
  ) {
    const errorId = `${ids[key]}-error`;
    return (
      <div className="min-w-0">
        <Label htmlFor={ids[key]} className="mb-1.5 block">
          {label}
        </Label>
        <Input
          id={ids[key]}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(errors[key]) || undefined}
          aria-describedby={errors[key] ? errorId : undefined}
          {...extra}
        />
        {errors[key] ? (
          <p id={errorId} className="mt-1.5 text-[0.8125rem] text-danger">
            {errors[key]}
          </p>
        ) : null}
      </div>
    );
  }

  function choiceGroup<T extends string>(
    label: string,
    values: readonly T[],
    selected: T,
    text: (v: T) => string,
    icons: Record<T, LucideIcon>,
    onSelect: (v: T) => void,
    locked = false,
  ) {
    return (
      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-primary">
          {label}
        </span>
        <SegmentedField
          label={label}
          value={selected}
          onChange={onSelect}
          locked={locked}
          options={values.map((value) => {
            const Icon: LucideIcon = icons[value];
            return {
              value,
              label: text(value),
              icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
            };
          })}
        />
      </div>
    );
  }

  const numeric = { inputMode: "numeric" as const, autoComplete: "off" };

  return (
    <Sheet
      className="HabitSheet"
      open={open}
      onOpenChange={onOpenChange}
      title={t(isEdit ? "habits.sheet.editTitle" : "habits.sheet.addTitle")}
      dirty={dirty}
      onDiscard={() => {
        setForm(init);
        setErrors({});
      }}
      footer={
        <Button
          aria-busy={pending}
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          <SaveButtonLabel
            pending={pending}
            pendingText={t("habits.sheet.saving")}
          />
        </Button>
      }
    >
      <form
        id={`${baseId}-form`}
        onSubmit={handleSubmit}
        noValidate
        className="flex flex-col gap-3 px-4 py-2"
      >
        {errorItems.length > 0 ? (
          <FormErrorSummary
            ref={summaryRef}
            title={t("auth.errors.summaryTitle").replace(
              "{n}",
              String(errorItems.length),
            )}
            items={errorItems}
          />
        ) : null}

        {isEdit ? null : (
          <div
            role="group"
            aria-label={t("habits.study.groupLabel")}
            className="flex flex-col items-start gap-1.5"
          >
            <span className="text-sm font-medium text-ink-primary">
              {t("habits.study.groupLabel")}
            </span>
            <Chip
              selected={fromStudy}
              onSelect={toggleStudy}
              className="h-control px-4 text-[0.9375rem] before:inset-0"
            >
              {t("habits.study.chip")}
            </Chip>
            <p
              aria-live="polite"
              className="text-[0.8125rem] text-ink-secondary"
            >
              {t(fromStudy ? "habits.study.hintOn" : "habits.study.hintOff")}
            </p>
          </div>
        )}

        {field(
          "name",
          t("habits.fields.name"),
          form.name,
          (v) => set("name", v),
          {
            type: "text",
            placeholder: t("habits.placeholders.name"),
            autoComplete: "off",
            // Sheet đưa tiêu điểm vào phần tử có data-autofocus.
            ...{ "data-autofocus": true },
          },
        )}

        <div>
          {choiceGroup(
            t("habits.fields.kind"),
            HABIT_KIND_VALUES,
            form.kind,
            (v) => t(`habits.kinds.${v}` as const),
            KIND_ICONS,
            (v) => set("kind", v),
            isEdit || fromStudy,
          )}
          {isEdit ? (
            <p className="mt-1.5 text-[0.8125rem] text-ink-secondary">
              {t("habits.sheet.kindLocked")}
            </p>
          ) : fromStudy ? (
            <p className="mt-1.5 text-[0.8125rem] text-ink-secondary">
              {t("habits.study.kindLocked")}
            </p>
          ) : null}
        </div>

        {choiceGroup(
          t("habits.fields.period"),
          HABIT_PERIOD_VALUES,
          form.period,
          (v) => t(`habits.periods.${v}` as const),
          PERIOD_ICONS,
          (v) => set("period", v),
        )}

        {form.kind === "duration" ? (
          <div className="grid grid-cols-2 gap-3">
            {field(
              "targetValue",
              t("habits.fields.hours"),
              form.hours,
              (v) => set("hours", v),
              numeric,
            )}
            {field(
              "minutes",
              t("habits.fields.minutes"),
              form.minutes,
              (v) => set("minutes", v),
              numeric,
            )}
          </div>
        ) : null}

        {form.kind === "check"
          ? field(
              "targetValue",
              t("habits.fields.checkTarget").replace(
                "{period}",
                t(`habits.periodNames.${form.period}` as const),
              ),
              dailyCheck ? "1" : form.target,
              (v) => set("target", v),
              { ...numeric, disabled: dailyCheck },
            )
          : null}

        {typedUnit ? (
          <div>
            <div className="grid grid-cols-2 items-start gap-3">
              {field(
                "targetValue",
                t("habits.fields.target"),
                form.target,
                (v) => set("target", v),
                numeric,
              )}
              {field(
                "unit",
                t("habits.fields.unit"),
                form.unit,
                (v) => set("unit", v),
                { autoComplete: "off" },
              )}
            </div>
            <div
              role="group"
              aria-label={t("habits.fields.unitSuggestionsLabel")}
              className="mt-2 flex flex-wrap gap-x-2 gap-y-3 py-1.5"
            >
              {UNIT_SUGGESTIONS.map((key) => {
                const unit = t(`habits.unitSuggestions.${key}` as const);
                return (
                  <Chip
                    key={key}
                    selected={form.unit === unit}
                    onSelect={() => set("unit", unit)}
                    className="min-w-11 justify-center"
                  >
                    {unit}
                  </Chip>
                );
              })}
            </div>
          </div>
        ) : null}

        <IconPicker
          label={t("habits.fields.icon")}
          groupLabel={t("habits.fields.icon")}
          options={HABIT_ICONS.map((key) => ({
            value: key,
            label: t(`habits.icons.${key}` as const),
            icon: HABIT_ICON_COMPONENTS[key],
          }))}
          value={form.icon}
          onChange={(v) => set("icon", v)}
        />

        <ColorPicker
          label={t("habits.fields.color")}
          groupLabel={t("habits.fields.color")}
          value={form.color}
          onChange={(v) => set("color", v)}
        />
      </form>
    </Sheet>
  );
}
