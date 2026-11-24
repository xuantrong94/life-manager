"use client";

import { Check } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import {
  createEventAction,
  updateEventAction,
} from "@/features/calendar/actions";
import type { EventRecord } from "@/features/calendar/logic";
import {
  EVENT_COLORS,
  type EventColor,
  eventSchema,
} from "@/features/calendar/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chế độ sửa: truyền bản ghi cần sửa; không truyền là thêm mới. */
  event?: EventRecord | null;
  /** Ngày mặc định khi thêm mới (`YYYY-MM-DD`). */
  defaultDate?: string;
  /** Gọi sau khi tạo hoặc sửa thành công. */
  onSaved?: (saved: EventRecord) => void;
};

type FieldErrors = Partial<
  Record<
    | "title"
    | "startDate"
    | "endDate"
    | "startTime"
    | "endTime"
    | "color"
    | "note",
    string
  >
>;

const COLOR_DOT_CLASSES: Record<EventColor, string> = {
  blue: "bg-card-blue",
  green: "bg-card-green",
  purple: "bg-card-purple",
  pink: "bg-card-pink",
  orange: "bg-card-orange",
  yellow: "bg-card-yellow",
};

function initialValues(event?: EventRecord | null, defaultDate?: string) {
  const start = event?.startDate ?? defaultDate ?? "";
  return {
    title: event?.title ?? "",
    allDay: event?.allDay ?? false,
    startDate: start,
    endDate: event?.endDate ?? start,
    startTime: event?.startTime ? event.startTime.slice(0, 5) : "",
    endTime: event?.endTime ? event.endTime.slice(0, 5) : "",
    color: (event?.color ?? "green") as EventColor,
    note: event?.note ?? "",
  };
}

/**
 * Sheet thêm hoặc sửa Sự kiện (UX-DR3, Story 2.5):
 * Tiêu đề (bắt buộc 1–120), công tắc Cả ngày (`role="switch"`, ẩn ô giờ khi bật),
 * Bắt đầu (ngày + giờ), Kết thúc (ngày + giờ, tối đa 366 ngày sau),
 * 6 chip màu có chấm màu + tên màu + dấu tích (`role="group"`), Ghi chú (≤1000);
 * nút Lưu dính đáy có `requiresOnline`; nhập dở thì hỏi "Bỏ thay đổi?".
 */
export function EventSheet({
  open,
  onOpenChange,
  event,
  defaultDate,
  onSaved,
}: Props) {
  const baseId = useId();
  const isEdit = Boolean(event?.id);
  const init = initialValues(event, defaultDate);

  const [title, setTitle] = useState(init.title);
  const [allDay, setAllDay] = useState(init.allDay);
  const [startDate, setStartDate] = useState(init.startDate);
  const [endDate, setEndDate] = useState(init.endDate);
  const [startTime, setStartTime] = useState(init.startTime);
  const [endTime, setEndTime] = useState(init.endTime);
  const [color, setColor] = useState<EventColor>(init.color);
  const [note, setNote] = useState(init.note);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const resetKey = `${open ? "open" : "closed"}-${event?.id ?? "new"}-${defaultDate ?? ""}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = initialValues(event, defaultDate);
    setTitle(next.title);
    setAllDay(next.allDay);
    setStartDate(next.startDate);
    setEndDate(next.endDate);
    setStartTime(next.startTime);
    setEndTime(next.endTime);
    setColor(next.color);
    setNote(next.note);
    setErrors({});
  }

  const resetForm = () => {
    const next = initialValues(event, defaultDate);
    setTitle(next.title);
    setAllDay(next.allDay);
    setStartDate(next.startDate);
    setEndDate(next.endDate);
    setStartTime(next.startTime);
    setEndTime(next.endTime);
    setColor(next.color);
    setNote(next.note);
    setErrors({});
  };

  const dirty =
    title !== init.title ||
    allDay !== init.allDay ||
    startDate !== init.startDate ||
    endDate !== init.endDate ||
    (!allDay && (startTime !== init.startTime || endTime !== init.endTime)) ||
    color !== init.color ||
    note !== init.note;

  const fieldId = (name: keyof FieldErrors) => `${baseId}-${name}`;
  const errId = (name: keyof FieldErrors) => `${baseId}-${name}-error`;
  const allDayLabelId = `${baseId}-allDay-label`;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = eventSchema.safeParse({
      title,
      allDay,
      startDate,
      endDate: endDate || startDate,
      startTime: allDay ? null : startTime,
      endTime: allDay ? null : endTime,
      color,
      note,
    });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors | undefined;
        if (field && !nextErrors[field]) {
          const msg = issue.message.startsWith("calendar.errors.")
            ? t(issue.message as ViKey)
            : issue.message;
          nextErrors[field] = msg;
        }
      }
      setErrors(nextErrors);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }

    setErrors({});
    startTransition(async () => {
      const res =
        isEdit && event
          ? await updateEventAction({ id: event.id, ...parsed.data })
          : await createEventAction(parsed.data);
      if (!res.ok) {
        notifyError(res.error.message || t("calendar.toasts.saveFailed"));
        return;
      }
      notifyInfo(
        isEdit ? t("calendar.toasts.saved") : t("calendar.toasts.added"),
      );
      onSaved?.(res.data);
      onOpenChange(false);
    });
  }

  const errorItems = (
    Object.entries(errors) as [keyof FieldErrors, string | undefined][]
  )
    .filter((entry): entry is [keyof FieldErrors, string] => Boolean(entry[1]))
    .map(([field, message]) => ({ id: fieldId(field), message }));

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={
        isEdit ? t("calendar.sheet.editTitle") : t("calendar.sheet.addTitle")
      }
      dirty={dirty}
      onDiscard={resetForm}
      footer={
        <Button
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          {pending ? t("calendar.sheet.saving") : t("common.save")}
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

        <div>
          <label
            htmlFor={fieldId("title")}
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            {t("calendar.fields.title")}
          </label>
          <input
            id={fieldId("title")}
            name="title"
            type="text"
            data-autofocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("calendar.placeholders.title")}
            aria-invalid={Boolean(errors.title) || undefined}
            aria-describedby={errors.title ? errId("title") : undefined}
            className={`h-11 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              errors.title ? "border-danger" : "border-field"
            }`}
          />
          {errors.title ? (
            <p
              id={errId("title")}
              className="mt-1.5 text-[0.8125rem] text-danger"
            >
              {errors.title}
            </p>
          ) : null}
        </div>

        <div className="flex min-h-11 items-center justify-between">
          <span
            id={allDayLabelId}
            className="text-[0.9375rem] font-medium text-ink-primary"
          >
            {t("calendar.fields.allDay")}
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={allDay}
            aria-labelledby={allDayLabelId}
            onClick={() => {
              const next = !allDay;
              setAllDay(next);
              if (next) {
                setStartTime("");
                setEndTime("");
                setErrors((prev) => ({
                  ...prev,
                  startTime: undefined,
                  endTime: undefined,
                }));
              }
            }}
            className="inline-flex min-h-11 min-w-13 cursor-pointer items-center justify-end outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-pill"
          >
            <span
              className={`relative inline-block h-8 w-13 rounded-pill border transition-colors ${
                allDay
                  ? "border-accent bg-accent"
                  : "border-field bg-surface-subtle"
              }`}
            >
              <span
                className={`absolute top-[3px] size-6 rounded-full transition-all ${
                  allDay
                    ? "left-[23px] bg-on-accent"
                    : "left-[3px] bg-ink-primary"
                }`}
              />
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={fieldId("startDate")}
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              {t("calendar.fields.startDate")}
            </label>
            <input
              id={fieldId("startDate")}
              name="startDate"
              type="date"
              value={startDate}
              onChange={(e) => {
                const nextStart = e.target.value;
                setStartDate(nextStart);
                if (!endDate || endDate < nextStart) {
                  setEndDate(nextStart);
                }
              }}
              aria-invalid={Boolean(errors.startDate) || undefined}
              aria-describedby={
                errors.startDate ? errId("startDate") : undefined
              }
              className={`h-11 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.startDate ? "border-danger" : "border-field"
              }`}
            />
            {errors.startDate ? (
              <p
                id={errId("startDate")}
                className="mt-1.5 text-[0.8125rem] text-danger"
              >
                {errors.startDate}
              </p>
            ) : null}

            {!allDay ? (
              <div className="mt-1.5">
                <label htmlFor={fieldId("startTime")} className="sr-only">
                  {t("calendar.fields.startTime")}
                </label>
                <input
                  id={fieldId("startTime")}
                  name="startTime"
                  type="time"
                  aria-label={t("calendar.fields.startTime")}
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  aria-invalid={Boolean(errors.startTime) || undefined}
                  aria-describedby={
                    errors.startTime ? errId("startTime") : undefined
                  }
                  className={`h-11 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    errors.startTime ? "border-danger" : "border-field"
                  }`}
                />
                {errors.startTime ? (
                  <p
                    id={errId("startTime")}
                    className="mt-1.5 text-[0.8125rem] text-danger"
                  >
                    {errors.startTime}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div>
            <label
              htmlFor={fieldId("endDate")}
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              {t("calendar.fields.endDate")}
            </label>
            <input
              id={fieldId("endDate")}
              name="endDate"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              aria-invalid={
                Boolean(errors.endDate || errors.endTime) || undefined
              }
              aria-describedby={errors.endDate ? errId("endDate") : undefined}
              className={`h-11 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.endDate || errors.endTime
                  ? "border-danger"
                  : "border-field"
              }`}
            />
            {errors.endDate ? (
              <p
                id={errId("endDate")}
                className="mt-1.5 text-[0.8125rem] text-danger"
              >
                {errors.endDate}
              </p>
            ) : null}

            {!allDay ? (
              <div className="mt-1.5">
                <label htmlFor={fieldId("endTime")} className="sr-only">
                  {t("calendar.fields.endTime")}
                </label>
                <input
                  id={fieldId("endTime")}
                  name="endTime"
                  type="time"
                  aria-label={t("calendar.fields.endTime")}
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  aria-invalid={Boolean(errors.endTime) || undefined}
                  aria-describedby={
                    errors.endTime ? errId("endTime") : undefined
                  }
                  className={`h-11 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                    errors.endTime ? "border-danger" : "border-field"
                  }`}
                />
                {errors.endTime ? (
                  <p
                    id={errId("endTime")}
                    className="mt-1.5 text-[0.8125rem] text-danger"
                  >
                    {errors.endTime}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink-primary">
            {t("calendar.fields.color")}
          </span>
          <div
            role="group"
            aria-label={t("calendar.fields.colorGroupLabel")}
            className="flex flex-wrap gap-2"
          >
            {EVENT_COLORS.map((colorKey) => {
              const selected = color === colorKey;
              return (
                <Chip
                  key={colorKey}
                  selected={selected}
                  onSelect={() => setColor(colorKey)}
                  className="h-11 pr-3 pl-2.5 text-sm before:inset-0"
                >
                  <span
                    aria-hidden="true"
                    className={`size-4 shrink-0 rounded-full border border-field ${COLOR_DOT_CLASSES[colorKey]}`}
                  />
                  <span>{t(`calendar.colors.${colorKey}` as const)}</span>
                  {selected ? (
                    <Check
                      aria-hidden="true"
                      className="size-4 text-accent"
                      strokeWidth={2.25}
                    />
                  ) : null}
                </Chip>
              );
            })}
          </div>
        </div>

        <div>
          <label
            htmlFor={fieldId("note")}
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            {t("calendar.fields.note")}
          </label>
          <input
            id={fieldId("note")}
            name="note"
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t("calendar.placeholders.note")}
            aria-invalid={Boolean(errors.note) || undefined}
            aria-describedby={errors.note ? errId("note") : undefined}
            className={`h-11 w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              errors.note ? "border-danger" : "border-field"
            }`}
          />
          {errors.note ? (
            <p
              id={errId("note")}
              className="mt-1.5 text-[0.8125rem] text-danger"
            >
              {errors.note}
            </p>
          ) : null}
        </div>
      </form>
    </Sheet>
  );
}
