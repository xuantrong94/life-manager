"use client";

import { Circle, CircleDot, CircleCheck, type LucideIcon } from "lucide-react";
import { useId, useRef, useState, useTransition } from "react";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createHabitItemAction,
  updateHabitItemAction,
} from "@/features/habits/actions";
import {
  HABIT_ITEM_STATUSES,
  type HabitItem,
  type HabitItemStatus,
} from "@/features/habits/logic";
import {
  HABIT_ITEM_DUE_MAX,
  HABIT_ITEM_DUE_MIN,
  updateHabitItemSchema,
} from "@/features/habits/schema";
import { SegmentedField } from "@/components/shared/Segmented";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";

const STATUS_ICONS: Record<string, LucideIcon> = {
  todo: Circle,
  doing: CircleDot,
  done: CircleCheck,
};

type Form = { title: string; dueDate: string; status: HabitItemStatus };
type Field = "title" | "dueDate";
type FieldErrors = Partial<Record<Field, string>>;
const FIELD_ORDER: readonly Field[] = ["title", "dueDate"];

const initialForm = (item: HabitItem | null): Form => ({
  title: item?.title ?? "",
  dueDate: item?.dueDate ?? "",
  status: item?.status ?? "todo",
});

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  habitId: string;
  /** Bài tập đang sửa; `null` là thêm mới. */
  item: HabitItem | null;
  fallbackFocus: () => HTMLElement | null;
};

/** Sheet thêm hoặc sửa Bài tập (Story 4.5, FR-30). */
export function HabitItemSheet({
  open,
  onOpenChange,
  habitId,
  item,
  fallbackFocus,
}: Props) {
  const baseId = useId();
  const init = initialForm(item);
  const [form, setForm] = useState<Form>(init);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);
  const dueRef = useRef<HTMLInputElement>(null);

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
  const ids = {
    title: `${baseId}-title`,
    dueDate: `${baseId}-due`,
  } satisfies Record<Field, string>;

  function set<K extends keyof Form>(key: K, value: Form[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key !== "status") {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  }

  function showErrors(next: FieldErrors) {
    setErrors(next);
    setTimeout(() => summaryRef.current?.focus(), 0);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const parsed = updateHabitItemSchema.safeParse({
      // Khi thêm chưa có id: mượn mã Thói quen để dùng chung một schema.
      id: item?.id ?? habitId,
      ...form,
    });
    const next: FieldErrors = {};
    for (const issue of parsed.error?.issues ?? []) {
      next[issue.path[0] as Field] ??= issue.message;
    }
    // Ngày gõ dở cho giá trị rỗng: không được lặng lẽ lưu thành "không có hạn".
    if (dueRef.current?.validity.badInput) {
      next.dueDate = t("habits.items.errors.dueInvalid");
    }
    if (!parsed.success || Object.keys(next).length > 0) {
      showErrors(next);
      return;
    }
    setErrors({});
    const { title, dueDate, status } = parsed.data;
    startTransition(async () => {
      let res: Awaited<ReturnType<typeof createHabitItemAction>>;
      try {
        res = item
          ? await updateHabitItemAction({
              id: item.id,
              title,
              dueDate,
              status,
            })
          : await createHabitItemAction({ habitId, title, dueDate, status });
      } catch {
        // Mất mạng giữa chừng hoặc máy chủ lỗi: giữ sheet và dữ liệu đã nhập.
        notifyError(t("habits.items.toasts.saveFailed"));
        return;
      }
      if (!res.ok) {
        if (res.error.message === t("habits.items.errors.limitReached")) {
          showErrors({ title: res.error.message });
          return;
        }
        notifyError(res.error.message);
        return;
      }
      notifyInfo(
        t(item ? "habits.items.toasts.saved" : "habits.items.toasts.added"),
      );
      onOpenChange(false);
    });
  }

  const errorItems = FIELD_ORDER.flatMap((f) =>
    errors[f] ? [{ id: ids[f], message: errors[f] }] : [],
  );

  const errorText = (field: Field) =>
    errors[field] ? (
      <p
        id={`${ids[field]}-error`}
        className="mt-1.5 text-[0.8125rem] text-danger"
      >
        {errors[field]}
      </p>
    ) : null;

  const invalid = (field: Field) => ({
    "aria-invalid": Boolean(errors[field]) || undefined,
    "aria-describedby": errors[field] ? `${ids[field]}-error` : undefined,
  });

  return (
    <Sheet
      className="HabitItemSheet"
      open={open}
      onOpenChange={onOpenChange}
      title={t(
        item ? "habits.items.sheet.editTitle" : "habits.items.sheet.addTitle",
      )}
      dirty={dirty}
      fallbackFocus={fallbackFocus}
      onDiscard={() => {
        setForm(init);
        setErrors({});
      }}
      footer={
        <Button
          type="submit"
          form={`${baseId}-form`}
          requiresOnline
          disabled={pending}
          className="w-full cursor-pointer"
        >
          {pending ? t("habits.sheet.saving") : t("common.save")}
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
          <Label htmlFor={ids.title} className="mb-1.5 block">
            {t("habits.items.sheet.name")}
          </Label>
          <Input
            id={ids.title}
            value={form.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder={t("habits.items.sheet.placeholder")}
            autoComplete="off"
            data-autofocus=""
            {...invalid("title")}
          />
          {errorText("title")}
        </div>

        <div>
          <Label htmlFor={ids.dueDate} className="mb-1.5 block">
            {t("habits.items.sheet.due")}
          </Label>
          <Input
            ref={dueRef}
            id={ids.dueDate}
            type="date"
            min={HABIT_ITEM_DUE_MIN}
            max={HABIT_ITEM_DUE_MAX}
            value={form.dueDate}
            onChange={(e) => set("dueDate", e.target.value)}
            {...invalid("dueDate")}
          />
          {errorText("dueDate")}
        </div>

        <div>
          <span className="mb-1.5 block text-sm font-medium text-ink-primary">
            {t("habits.items.sheet.status")}
          </span>
          <SegmentedField
            label={t("habits.items.sheet.status")}
            value={form.status}
            onChange={(status) => set("status", status)}
            options={HABIT_ITEM_STATUSES.map((status) => {
              const Icon = STATUS_ICONS[status];
              return {
                value: status,
                label: t(`habits.items.statuses.${status}` as const),
                icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
              };
            })}
          />
        </div>
      </form>
    </Sheet>
  );
}
