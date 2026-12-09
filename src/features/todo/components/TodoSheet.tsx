"use client";

import { Info } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { DatePicker } from "@/components/shared/DatePicker";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import {
  createTodoAction,
  updateTodoAction,
} from "@/features/todo/actions";
import type { TodoRecord } from "@/features/todo/logic";
import { type TodoRepeat, todoSchema } from "@/features/todo/schema";
import { t, type ViKey } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { RepeatField } from "./RepeatField";
import { SaveButtonLabel } from "@/components/shared/SaveButtonLabel";
import { flashRow } from "@/lib/row-feedback-store";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Chế độ sửa: truyền bản ghi cần sửa; không truyền là thêm mới. */
  todo?: TodoRecord | null;
  /** Ngày mặc định khi thêm mới (YYYY-MM-DD). */
  defaultDate?: string;
  /** Gọi sau khi tạo hoặc sửa thành công. */
  onSaved?: (saved: TodoRecord) => void;
};

type FieldErrors = Partial<
  Record<
    | "title"
    | "dueDate"
    | "dueTime"
    | "durationMin"
    | "tag"
    | "repeat"
    | "repeatDays"
    | "repeatUntil",
    string
  >
>;

function initialValues(todo?: TodoRecord | null, defaultDate?: string) {
  return {
    title: todo?.title ?? "",
    dueDate: todo?.dueDate ?? defaultDate ?? "",
    dueTime: todo?.dueTime ? todo.dueTime.slice(0, 5) : "",
    durationMin:
      typeof todo?.durationMin === "number" ? String(todo.durationMin) : "",
    tag: todo?.tag ?? "",
    repeat: (todo?.repeat ?? null) as TodoRepeat | null,
    repeatDays: todo?.repeat === "weekly" ? [...(todo?.repeatDays ?? [])] : [],
    repeatUntil: todo?.repeat ? (todo?.repeatUntil ?? "") : "",
  };
}

function sameDays(a: readonly number[], b: readonly number[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((v, i) => v === sb[i]);
}

/**
 * Sheet thêm hoặc sửa Việc (UX-DR3, Story 2.1 + 2.4):
 * Tiêu đề (bắt buộc 1–120), Ngày / Ngày bắt đầu, Giờ (tùy chọn), Thời lượng phút (1–1440),
 * Thẻ (≤30 + chip gợi ý Routine), Lặp lại (Không / Hằng ngày / Hằng tuần + các thứ + Đến ngày);
 * khi sửa Việc lặp hiện dòng ghi chú áp dụng cho cả chuỗi;
 * nút Lưu dính đáy có requiresOnline; nhập dở thì hỏi "Bỏ thay đổi?".
 */
export function TodoSheet({
  open,
  onOpenChange,
  todo,
  defaultDate,
  onSaved,
}: Props) {
  const baseId = useId();
  const isEdit = Boolean(todo?.id);
  const init = initialValues(todo, defaultDate);

  const [title, setTitle] = useState(init.title);
  const [dueDate, setDueDate] = useState(init.dueDate);
  const [dueTime, setDueTime] = useState(init.dueTime);
  const [durationMin, setDurationMin] = useState(init.durationMin);
  const [tag, setTag] = useState(init.tag);
  const [repeat, setRepeat] = useState<TodoRepeat | null>(init.repeat);
  const [repeatDays, setRepeatDays] = useState<number[]>(init.repeatDays);
  const [repeatUntil, setRepeatUntil] = useState(init.repeatUntil);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);

  const resetKey = `${open ? "open" : "closed"}-${todo?.id ?? "new"}-${defaultDate ?? ""}`;
  const [prevKey, setPrevKey] = useState(resetKey);
  if (prevKey !== resetKey) {
    setPrevKey(resetKey);
    const next = initialValues(todo, defaultDate);
    setTitle(next.title);
    setDueDate(next.dueDate);
    setDueTime(next.dueTime);
    setDurationMin(next.durationMin);
    setTag(next.tag);
    setRepeat(next.repeat);
    setRepeatDays(next.repeatDays);
    setRepeatUntil(next.repeatUntil);
    setErrors({});
  }

  const resetForm = () => {
    const next = initialValues(todo, defaultDate);
    setTitle(next.title);
    setDueDate(next.dueDate);
    setDueTime(next.dueTime);
    setDurationMin(next.durationMin);
    setTag(next.tag);
    setRepeat(next.repeat);
    setRepeatDays(next.repeatDays);
    setRepeatUntil(next.repeatUntil);
    setErrors({});
  };

  const dirty =
    title !== init.title ||
    dueDate !== init.dueDate ||
    dueTime !== init.dueTime ||
    durationMin !== init.durationMin ||
    tag !== init.tag ||
    repeat !== init.repeat ||
    (repeat === "weekly" && !sameDays(repeatDays, init.repeatDays)) ||
    (repeat !== null && repeatUntil !== init.repeatUntil);

  const fieldId = (name: keyof FieldErrors) => `${baseId}-${name}`;
  const errId = (name: keyof FieldErrors) => `${baseId}-${name}-error`;

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = todoSchema.safeParse({
      title,
      dueDate,
      dueTime,
      durationMin,
      tag,
      repeat,
      repeatDays: repeat === "weekly" ? repeatDays : null,
      repeatUntil: repeat ? repeatUntil : null,
    });
    if (!parsed.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0] as keyof FieldErrors | undefined;
        if (field && !nextErrors[field]) {
          const msg = issue.message.startsWith("todo.errors.")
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
        isEdit && todo
          ? await updateTodoAction({ id: todo.id, ...parsed.data })
          : await createTodoAction(parsed.data);
      if (!res.ok) {
        notifyError(res.error.message || t("todo.toasts.saveFailed"));
        return;
      }
      notifyInfo(isEdit ? t("todo.toasts.saved") : t("todo.toasts.added"), {
        kind: isEdit ? "success" : "added",
      });
      flashRow(res.data.id, isEdit ? "updated" : "added");
      onSaved?.(res.data);
      onOpenChange(false);
    });
  }

  const errorItems = (
    Object.entries(errors) as [keyof FieldErrors, string | undefined][]
  )
    .filter((entry): entry is [keyof FieldErrors, string] => Boolean(entry[1]))
    .map(([field, message]) => ({ id: fieldId(field), message }));

  const routineTag = t("todo.chips.routine");
  const isRoutine = tag.trim() === routineTag;
  const showSeriesNote = isEdit && Boolean(todo?.repeat || repeat);

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      className="TodoSheet"
      title={isEdit ? t("todo.sheet.editTitle") : t("todo.sheet.addTitle")}
      dirty={dirty}
      onDiscard={resetForm}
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
            pendingText={t("todo.sheet.saving")}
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

        <div>
          <label
            htmlFor={fieldId("title")}
            className="mb-1.5 block text-sm font-medium text-ink-primary"
          >
            {t("todo.fields.title")}
          </label>
          <input
            id={fieldId("title")}
            name="title"
            type="text"
            data-autofocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t("todo.placeholders.title")}
            aria-invalid={Boolean(errors.title) || undefined}
            aria-describedby={errors.title ? errId("title") : undefined}
            className={`h-control-lg w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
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

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={fieldId("dueDate")}
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              {repeat !== null
                ? t("todo.fields.startDate")
                : t("todo.fields.dueDate")}
            </label>
            <DatePicker
              id={fieldId("dueDate")}
              name="dueDate"
              value={dueDate}
              onChange={setDueDate}
              aria-invalid={Boolean(errors.dueDate) || undefined}
              aria-describedby={errors.dueDate ? errId("dueDate") : undefined}
            />
            {errors.dueDate ? (
              <p
                id={errId("dueDate")}
                className="mt-1.5 text-[0.8125rem] text-danger"
              >
                {errors.dueDate}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor={fieldId("dueTime")}
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              {t("todo.fields.dueTime")}
            </label>
            <input
              id={fieldId("dueTime")}
              name="dueTime"
              type="time"
              value={dueTime}
              onChange={(e) => setDueTime(e.target.value)}
              aria-invalid={Boolean(errors.dueTime) || undefined}
              aria-describedby={errors.dueTime ? errId("dueTime") : undefined}
              className={`h-control-lg w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.dueTime ? "border-danger" : "border-field"
              }`}
            />
            {errors.dueTime ? (
              <p
                id={errId("dueTime")}
                className="mt-1.5 text-[0.8125rem] text-danger"
              >
                {errors.dueTime}
              </p>
            ) : null}
          </div>
        </div>

        <RepeatField
          baseId={baseId}
          repeat={repeat}
          onRepeatChange={(next) => {
            setRepeat(next);
            if (next !== "weekly" && errors.repeatDays) {
              setErrors((prev) => ({ ...prev, repeatDays: undefined }));
            }
            if (next === null && errors.repeatUntil) {
              setErrors((prev) => ({ ...prev, repeatUntil: undefined }));
            }
          }}
          repeatDays={repeatDays}
          onRepeatDaysChange={(next) => {
            setRepeatDays(next);
            if (next.length > 0 && errors.repeatDays) {
              setErrors((prev) => ({ ...prev, repeatDays: undefined }));
            }
          }}
          repeatUntil={repeatUntil}
          onRepeatUntilChange={(next) => {
            setRepeatUntil(next);
            if (errors.repeatUntil) {
              setErrors((prev) => ({ ...prev, repeatUntil: undefined }));
            }
          }}
          minUntilDate={dueDate}
          repeatDaysError={errors.repeatDays}
          repeatUntilError={errors.repeatUntil}
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor={fieldId("durationMin")}
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              {t("todo.fields.durationMin")}
            </label>
            <input
              id={fieldId("durationMin")}
              name="durationMin"
              type="number"
              inputMode="numeric"
              min={1}
              max={1440}
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
              placeholder={t("todo.placeholders.durationMin")}
              aria-invalid={Boolean(errors.durationMin) || undefined}
              aria-describedby={
                errors.durationMin ? errId("durationMin") : undefined
              }
              className={`h-control-lg w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.durationMin ? "border-danger" : "border-field"
              }`}
            />
            {errors.durationMin ? (
              <p
                id={errId("durationMin")}
                className="mt-1.5 text-[0.8125rem] text-danger"
              >
                {errors.durationMin}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor={fieldId("tag")}
              className="mb-1.5 block text-sm font-medium text-ink-primary"
            >
              {t("todo.fields.tag")}
            </label>
            <input
              id={fieldId("tag")}
              name="tag"
              type="text"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder={t("todo.placeholders.tag")}
              aria-invalid={Boolean(errors.tag) || undefined}
              aria-describedby={errors.tag ? errId("tag") : undefined}
              className={`h-control-lg w-full rounded-xl border bg-surface-subtle px-3.5 text-base text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent ${
                errors.tag ? "border-danger" : "border-field"
              }`}
            />
            {errors.tag ? (
              <p
                id={errId("tag")}
                className="mt-1.5 text-[0.8125rem] text-danger"
              >
                {errors.tag}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-0.5">
          <Chip
            selected={isRoutine}
            onSelect={() => setTag(isRoutine ? "" : routineTag)}
          >
            {routineTag}
          </Chip>
        </div>

        {showSeriesNote ? (
          <p
            data-todo-series-note=""
            className="mt-1 flex items-start gap-1.5 text-[0.8125rem] text-ink-secondary"
          >
            <Info
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0"
              strokeWidth={1.75}
            />
            <span>{t("todo.repeat.seriesNote")}</span>
          </p>
        ) : null}
      </form>
    </Sheet>
  );
}
