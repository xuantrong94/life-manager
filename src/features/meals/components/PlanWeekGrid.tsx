"use client";

import {
  type Announcements,
  closestCenter,
  DndContext,
  type DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, MoreVertical, Plus } from "lucide-react";
import Link from "next/link";
import { useId, useMemo, useState } from "react";
import { useOnline } from "@/components/shared/OnlineProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { buildWeekDays } from "@/features/calendar/logic";
import {
  findRepeatedRecipes,
  PLAN_SLOTS,
  planDayKcal,
  type PlanSlot,
  type RepeatedRecipeInfo,
} from "@/features/meals/plan";
import type { MealPlanRecord, PlanItemRecord } from "@/features/meals/queries";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { formatWeekdayDayMonth, isoWeekday } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";

const KCAL_FMT = new Intl.NumberFormat("vi-VN");
const SHORT_DAYS: Record<number, string> = {
  1: "T2",
  2: "T3",
  3: "T4",
  4: "T5",
  5: "T6",
  6: "T7",
  7: "CN",
};

function shortDayHeader(date: string): string {
  const wd = SHORT_DAYS[isoWeekday(date)] ?? "";
  const [, m, d] = date.split("-").map(Number);
  return `${wd} ${d}/${m}`;
}

function dayKcalText(
  items: readonly PlanItemRecord[],
  kcalByRecipe: Record<string, number | null>,
  targetKcal: number | null,
  compact: boolean,
): string {
  const summary = planDayKcal(
    items.map((i) => ({ recipeId: i.recipeId, deleted: i.recipeDeleted })),
    kcalByRecipe,
    targetKcal,
  );
  if (summary.totalKcal === null) {
    return compact
      ? t("meals.plan.verdict.unknown")
      : t("meals.plan.dayKcalUnknown");
  }
  const formatted = KCAL_FMT.format(summary.totalKcal);
  if (summary.verdict === "unknown") {
    return (
      compact ? t("meals.plan.dayKcalCompact") : t("meals.plan.dayKcal")
    ).replace("{kcal}", formatted);
  }
  const verdict = t(`meals.plan.verdict.${summary.verdict}` as const);
  return (
    compact
      ? t("meals.plan.dayKcalCompactWithVerdict")
      : t("meals.plan.dayKcalWithVerdict")
  )
    .replace("{kcal}", formatted)
    .replace("{verdict}", verdict);
}

type ItemActionsProps = {
  item: PlanItemRecord;
  editable: boolean;
  onReplace: (item: PlanItemRecord) => void;
  onEditServings: (item: PlanItemRecord) => void;
  onRequestMove: (item: PlanItemRecord) => void;
  onRemove: (item: PlanItemRecord) => void;
};

function ItemActionMenu({
  item,
  editable,
  compact = false,
  onReplace,
  onEditServings,
  onRequestMove,
  onRemove,
}: ItemActionsProps & { compact?: boolean }) {
  const online = useOnline();
  if (!editable) return null;
  const label = t("meals.plan.actions.itemMenu").replace(
    "{name}",
    item.recipeDeleted ? t("meals.plan.deletedRecipe") : item.recipeName,
  );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={label}
          disabled={!online}
          className={cn(
            "relative grid shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary transition-colors hover:bg-surface-subtle hover:text-ink-primary disabled:opacity-50",
            compact
              ? "size-6 before:absolute before:-inset-2 before:content-['']"
              : "size-control",
            FOCUS_RING_OFFSET,
          )}
        >
          <MoreVertical aria-hidden="true" className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={() => onReplace(item)}>
          {t("meals.plan.actions.changeDish")}
        </DropdownMenuItem>
        {!item.recipeDeleted ? (
          <DropdownMenuItem onSelect={() => onEditServings(item)}>
            {t("meals.plan.actions.editServings")}
          </DropdownMenuItem>
        ) : null}
        {item.cookGroup === null && !item.recipeDeleted ? (
          <DropdownMenuItem onSelect={() => onRequestMove(item)}>
            {t("meals.plan.actions.moveTo")}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuItem variant="danger" onSelect={() => onRemove(item)}>
          {t("meals.plan.actions.removeItem")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function DesktopDraggableItem({
  item,
  editable,
  repeated,
  onReplace,
  onEditServings,
  onRequestMove,
  onRemove,
}: {
  item: PlanItemRecord;
  editable: boolean;
  repeated: RepeatedRecipeInfo | undefined;
  onReplace: (item: PlanItemRecord) => void;
  onEditServings: (item: PlanItemRecord) => void;
  onRequestMove: (item: PlanItemRecord) => void;
  onRemove: (item: PlanItemRecord) => void;
}) {
  const online = useOnline();
  const canDrag =
    editable && online && item.cookGroup === null && !item.recipeDeleted;
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: item.id,
      disabled: !canDrag,
      data: { item },
    });

  const style = transform
    ? { transform: CSS.Translate.toString(transform) }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex flex-col gap-1.5 rounded-control border p-2 text-xs transition-colors",
        item.recipeDeleted
          ? "border-danger/40 bg-card-pink"
          : "border-hairline bg-surface-subtle hover:border-field",
        isDragging ? "z-20 opacity-85 shadow-md" : "",
      )}
    >
      <div className="min-w-0">
        {item.recipeDeleted ? (
          <span className="font-semibold wrap-break-word text-danger">
            {t("meals.plan.deletedRecipe")}
          </span>
        ) : (
          <Link
            href={`/meals/recipes/${item.recipeId}`}
            className={cn(
              "block font-semibold wrap-break-word text-ink-primary hover:text-accent hover:underline",
              FOCUS_RING_OFFSET,
            )}
          >
            {item.recipeName}
          </Link>
        )}
      </div>
      <div className="flex items-center justify-between gap-1">
        <div className="flex min-w-0 items-center gap-1">
          {canDrag ? (
            <button
              type="button"
              aria-label={t("meals.plan.drag.handleLabel").replace(
                "{name}",
                item.recipeName,
              )}
              className="relative grid size-6 shrink-0 cursor-grab place-items-center rounded text-ink-secondary hover:bg-surface-base focus-visible:ring-2 focus-visible:ring-accent active:cursor-grabbing before:absolute before:-inset-2 before:content-['']"
              {...listeners}
              {...attributes}
            >
              <GripVertical aria-hidden="true" className="size-3.5" />
            </button>
          ) : null}
          <span className="text-[0.75rem] whitespace-nowrap tabular-nums text-ink-secondary">
            {t("meals.plan.servingsCount").replace("{n}", String(item.servings))}
          </span>
        </div>
        <ItemActionMenu
          item={item}
          editable={editable}
          compact
          onReplace={onReplace}
          onEditServings={onEditServings}
          onRequestMove={onRequestMove}
          onRemove={onRemove}
        />
      </div>
      {item.recipeDeleted || repeated || item.cookGroup ? (
        <div className="flex flex-wrap gap-1">
          {item.recipeDeleted ? (
            <Badge className="bg-surface-base text-[0.6875rem] text-danger">
              {t("meals.plan.deletedTag")}
            </Badge>
          ) : null}
          {repeated ? (
            <Badge className="bg-card-orange text-[0.6875rem] text-ink-orange">
              {t("meals.plan.repeatedTag")}
            </Badge>
          ) : null}
          {item.cookGroup ? (
            <Badge className="bg-card-green text-[0.6875rem] text-ink-green">
              {t("meals.plan.sharedPairTag")}
            </Badge>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function DesktopDroppableSlot({
  date,
  slot,
  items,
  editable,
  repeats,
  onAdd,
  onReplace,
  onEditServings,
  onRequestMove,
  onRemove,
}: {
  date: string;
  slot: PlanSlot;
  items: readonly PlanItemRecord[];
  editable: boolean;
  repeats: Record<string, RepeatedRecipeInfo>;
  onAdd: (date: string, slot: PlanSlot) => void;
  onReplace: (item: PlanItemRecord) => void;
  onEditServings: (item: PlanItemRecord) => void;
  onRequestMove: (item: PlanItemRecord) => void;
  onRemove: (item: PlanItemRecord) => void;
}) {
  const dropId = `${date}:${slot}`;
  const { setNodeRef, isOver } = useDroppable({
    id: dropId,
    disabled: !editable,
  });

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex flex-col gap-1.5 rounded-control p-1 transition-colors",
        isOver
          ? "bg-card-green/40 outline-2 outline-dashed outline-accent"
          : "",
      )}
    >
      <div className="flex items-center justify-between gap-1">
        <span className="text-xs font-semibold text-ink-secondary">
          {t(`meals.plan.slots.${slot}` as const)}
        </span>
        {editable ? (
          <Button
            type="button"
            variant="ghost"
            requiresOnline
            aria-label={`${t("meals.plan.addDish")} ${t(`meals.plan.slots.${slot}` as const)} ${shortDayHeader(date)}`}
            onClick={() => onAdd(date, slot)}
            className="relative size-8 min-h-8 cursor-pointer rounded-full border border-hairline bg-surface-base p-0 text-ink-secondary hover:border-accent hover:text-accent before:absolute before:-inset-1.5 before:content-['']"
          >
            <Plus aria-hidden="true" className="size-3.5" />
          </Button>
        ) : null}
      </div>
      {items.length === 0 ? (
        <p className="text-xs text-ink-secondary/80">
          {t("meals.plan.slotEmpty")}
        </p>
      ) : (
        items.map((item) => (
          <DesktopDraggableItem
            key={item.id}
            item={item}
            editable={editable}
            repeated={item.recipeDeleted ? undefined : repeats[item.recipeId]}
            onReplace={onReplace}
            onEditServings={onEditServings}
            onRequestMove={onRequestMove}
            onRemove={onRemove}
          />
        ))
      )}
    </div>
  );
}

type Props = {
  plan: MealPlanRecord;
  today: string;
  targetKcal: number | null;
  editable: boolean;
  onAdd: (date: string, slot: PlanSlot) => void;
  onReplace: (item: PlanItemRecord) => void;
  onEditServings: (item: PlanItemRecord) => void;
  onRequestMove: (item: PlanItemRecord) => void;
  onMoveDrop: (
    item: PlanItemRecord,
    targetDate: string,
    targetSlot: PlanSlot,
  ) => void;
  onRemove: (item: PlanItemRecord) => void;
};

/**
 * Lưới Thực đơn tuần:
 * - Điện thoại/máy tính bảng (< 1024px): dải 7 ngày + danh sách bữa Trưa, Tối, Phụ của ngày chọn.
 * - Máy tính (≥ 1024px): 7 cột với kéo thả `@dnd-kit` (PointerSensor + KeyboardSensor) và menu "Chuyển sang…".
 */
export function PlanWeekGrid({
  plan,
  today,
  targetKcal,
  editable,
  onAdd,
  onReplace,
  onEditServings,
  onRequestMove,
  onMoveDrop,
  onRemove,
}: Props) {
  const dndId = useId();
  const days = useMemo(
    () => buildWeekDays(plan.weekStart).map((c) => c.date),
    [plan.weekStart],
  );
  const defaultSelected = days.includes(today) ? today : days[0];
  const [selectedDate, setSelectedDate] = useState(defaultSelected);
  const activeDate = days.includes(selectedDate)
    ? selectedDate
    : defaultSelected;
  const [liveMessage, setLiveMessage] = useState("");

  const busySet = useMemo(() => new Set(plan.busyDays), [plan.busyDays]);

  const itemsByDaySlot = useMemo(() => {
    const map = new Map<string, PlanItemRecord[]>();
    for (const item of plan.items) {
      const k = `${item.date}:${item.slot}`;
      const list = map.get(k);
      if (list) list.push(item);
      else map.set(k, [item]);
    }
    return map;
  }, [plan.items]);

  const itemsByDay = useMemo(() => {
    const map = new Map<string, PlanItemRecord[]>();
    for (const item of plan.items) {
      const list = map.get(item.date);
      if (list) list.push(item);
      else map.set(item.date, [item]);
    }
    return map;
  }, [plan.items]);

  const kcalByRecipe = useMemo(() => {
    const rec: Record<string, number | null> = {};
    for (const item of plan.items) {
      rec[item.recipeId] = item.kcalPerServing;
    }
    return rec;
  }, [plan.items]);

  const repeats = useMemo(
    () =>
      findRepeatedRecipes(
        plan.items
          .filter((i) => !i.recipeDeleted)
          .map((i) => ({
            recipeId: i.recipeId,
            dishType: i.dishType,
            date: i.date,
            cookGroup: i.cookGroup,
          })),
      ),
    [plan.items],
  );

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );

  const itemById = useMemo(
    () => new Map(plan.items.map((i) => [i.id, i])),
    [plan.items],
  );

  function parseDropTarget(
    id: string,
  ): { date: string; slot: PlanSlot } | null {
    const [date, slot] = id.split(":");
    if (!date || !PLAN_SLOTS.includes(slot as PlanSlot)) return null;
    return { date, slot: slot as PlanSlot };
  }

  const announcements: Announcements = {
    onDragStart({ active }) {
      const item = itemById.get(String(active.id));
      return t("meals.plan.drag.pickedUp").replace(
        "{name}",
        item?.recipeName ?? "",
      );
    },
    onDragOver({ over }) {
      if (!over) return undefined;
      const target = parseDropTarget(String(over.id));
      if (!target) return undefined;
      return t("meals.plan.drag.over")
        .replace("{slot}", t(`meals.plan.slots.${target.slot}` as const))
        .replace("{day}", shortDayHeader(target.date));
    },
    onDragEnd({ active, over }) {
      const item = itemById.get(String(active.id));
      if (!item || !over) return undefined;
      const target = parseDropTarget(String(over.id));
      if (!target) return undefined;
      return t("meals.plan.drag.dropped")
        .replace("{name}", item.recipeName)
        .replace("{slot}", t(`meals.plan.slots.${target.slot}` as const))
        .replace("{day}", shortDayHeader(target.date));
    },
    onDragCancel({ active }) {
      const item = itemById.get(String(active.id));
      return t("meals.plan.drag.cancelled").replace(
        "{name}",
        item?.recipeName ?? "",
      );
    },
  };

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;
    const item = itemById.get(String(active.id));
    const target = parseDropTarget(String(over.id));
    if (!item || !target) return;
    if (item.date === target.date && item.slot === target.slot) return;
    setLiveMessage(
      t("meals.plan.drag.dropped")
        .replace("{name}", item.recipeName)
        .replace("{slot}", t(`meals.plan.slots.${target.slot}` as const))
        .replace("{day}", shortDayHeader(target.date)),
    );
    onMoveDrop(item, target.date, target.slot);
  }

  const selectedWeekday = isoWeekday(activeDate);
  const selectedIsBusy = busySet.has(selectedWeekday);
  const selectedDayItems = itemsByDay.get(activeDate) ?? [];

  function slotHint(date: string, slot: PlanSlot): string | null {
    if (slot === "snack") return null;
    const wd = isoWeekday(date);
    const weekendSimple = !plan.weekendComplex || (wd !== 6 && wd !== 7);
    if (plan.mode === "simple_dinner" && slot === "lunch" && wd === 1) {
      return t("meals.plan.mondayLunchNote");
    }
    if (plan.mode === "simple_dinner" && slot === "dinner" && weekendSimple) {
      const nextWd = wd + 1;
      if (nextWd <= 7 && (!plan.weekendComplex || nextWd <= 5)) {
        return t("meals.plan.simpleDinnerNote");
      }
    }
    if (plan.mode === "simple_morning" && slot === "lunch" && weekendSimple) {
      return t("meals.plan.simpleMorningNote");
    }
    return null;
  }

  return (
    <div className="PlanWeekGrid flex flex-col gap-3">
      <div role="status" aria-live="polite" className="sr-only">
        {liveMessage}
      </div>

      {/* Điện thoại & máy tính bảng (< 1024px) */}
      <div className="flex min-w-0 flex-col gap-3 lg:hidden">
        <div className="w-full max-w-full overflow-x-auto pb-0.5">
          <div
            role="group"
            aria-label={t("meals.plan.selectDayLabel")}
            className="grid min-w-full grid-cols-7 gap-1.5"
          >
            {days.map((date) => {
              const wd = isoWeekday(date);
              const isBusy = busySet.has(wd);
              const isSelected = date === activeDate;
              const isToday = date === today;
              const dayNum = Number(date.slice(8, 10));
              return (
                <button
                  key={date}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDate(date)}
                  className={cn(
                    "flex min-h-14 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-control border px-1 py-1.5 text-xs transition-colors",
                    isSelected
                      ? "border-accent bg-accent text-on-accent"
                      : isToday
                        ? "border-accent bg-card-green text-ink-primary"
                        : "border-hairline bg-surface-base text-ink-primary hover:bg-surface-subtle",
                    FOCUS_RING_OFFSET,
                  )}
                >
                  <span className="text-[0.6875rem]">{SHORT_DAYS[wd]}</span>
                  <span className="text-[0.9375rem] font-semibold tabular-nums">
                    {dayNum}
                  </span>
                  <span className="text-[0.6875rem] opacity-85">
                    {isBusy
                      ? t("meals.plan.busyShort")
                      : t("meals.plan.freeShort")}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-meta text-ink-secondary">
          {[
            formatWeekdayDayMonth(activeDate),
            selectedIsBusy ? t("meals.plan.busy") : t("meals.plan.free"),
            selectedIsBusy
              ? t("meals.plan.busyRule")
              : t("meals.plan.freeRule"),
            t("meals.plan.peopleCount").replace("{n}", String(plan.people)),
          ].join(" · ")}
        </p>

        {PLAN_SLOTS.map((slot) => {
          const slotItems = itemsByDaySlot.get(`${activeDate}:${slot}`) ?? [];
          const hint = slotHint(activeDate, slot);
          return (
            <section
              key={slot}
              className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2">
                <h2 className="text-base font-semibold text-ink-primary">
                  {t(`meals.plan.slots.${slot}` as const)}
                </h2>
                {editable ? (
                  <Button
                    type="button"
                    variant="outline"
                    requiresOnline
                    onClick={() => onAdd(activeDate, slot)}
                    className="min-h-control cursor-pointer rounded-pill px-3.5 text-sm"
                  >
                    {t("meals.plan.addDish")}
                  </Button>
                ) : null}
              </div>

              {slotItems.length === 0 ? (
                <p className="text-meta text-ink-secondary">
                  {slot === "snack"
                    ? t("meals.plan.snackEmpty")
                    : t("meals.plan.slotEmpty")}
                </p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {slotItems.map((item) => {
                    const rep = item.recipeDeleted
                      ? undefined
                      : repeats[item.recipeId];
                    const showRepeatBanner =
                      rep !== undefined && item.date !== rep.firstDate;
                    return (
                      <li key={item.id} className="flex flex-col gap-2">
                        <div
                          className={cn(
                            "flex items-start justify-between gap-2 rounded-control border p-3",
                            item.recipeDeleted
                              ? "border-danger/40 bg-card-pink"
                              : "border-hairline bg-surface-subtle",
                          )}
                        >
                          <div className="flex min-w-0 flex-1 flex-col gap-1">
                            {item.recipeDeleted ? (
                              <span className="text-[0.9375rem] font-semibold wrap-anywhere text-danger">
                                {t("meals.plan.deletedRecipe")}
                              </span>
                            ) : (
                              <Link
                                href={`/meals/recipes/${item.recipeId}`}
                                className={cn(
                                  "text-[0.9375rem] font-semibold wrap-anywhere text-ink-primary hover:text-accent hover:underline",
                                  FOCUS_RING_OFFSET,
                                )}
                              >
                                {item.recipeName}
                              </Link>
                            )}

                            {!item.recipeDeleted ? (
                              <span className="text-meta tabular-nums text-ink-secondary">
                                {[
                                  t("meals.plan.servingsCount").replace(
                                    "{n}",
                                    String(item.servings),
                                  ),
                                  t(`meals.efforts.${item.effort}` as const),
                                ].join(" · ")}
                              </span>
                            ) : null}

                            <div className="flex flex-wrap gap-1.5 pt-0.5">
                              {item.recipeDeleted ? (
                                <Badge className="bg-surface-base text-xs text-danger">
                                  {t("meals.plan.deletedTag")}
                                </Badge>
                              ) : (
                                <>
                                  <Badge className="bg-surface-base text-xs text-ink-secondary">
                                    {t(
                                      `meals.dishTypes.${item.dishType}` as const,
                                    )}
                                  </Badge>
                                  <Badge
                                    className={cn(
                                      "text-xs",
                                      item.keeps === "eat_fresh"
                                        ? "bg-card-orange text-ink-orange"
                                        : "bg-card-green text-ink-green",
                                    )}
                                  >
                                    {t(`meals.keeps.${item.keeps}` as const)}
                                  </Badge>
                                  {item.cookGroup ? (
                                    <Badge className="bg-card-green text-xs text-ink-green">
                                      {t("meals.plan.sharedPairTag")}
                                    </Badge>
                                  ) : null}
                                  {rep ? (
                                    <Badge className="bg-card-orange text-xs text-ink-orange">
                                      {t("meals.plan.repeatedTag")}
                                    </Badge>
                                  ) : null}
                                </>
                              )}
                            </div>
                          </div>

                          <ItemActionMenu
                            item={item}
                            editable={editable}
                            onReplace={onReplace}
                            onEditServings={onEditServings}
                            onRequestMove={onRequestMove}
                            onRemove={onRemove}
                          />
                        </div>

                        {item.recipeDeleted && editable ? (
                          <Button
                            type="button"
                            variant="outline"
                            requiresOnline
                            className="w-full cursor-pointer"
                            onClick={() => onReplace(item)}
                          >
                            {t("meals.plan.replaceDish")}
                          </Button>
                        ) : null}

                        {showRepeatBanner ? (
                          <div className="flex flex-col gap-2 rounded-control border border-hairline bg-surface-subtle p-3 text-meta text-ink-primary">
                            <p>
                              {t("meals.plan.repeatedBanner").replace(
                                "{day}",
                                formatWeekdayDayMonth(rep.firstDate),
                              )}
                            </p>
                            <Button
                              asChild
                              variant="outline"
                              className="w-full"
                            >
                              <Link href="/meals">
                                {t("meals.plan.addRecipeCta")}
                              </Link>
                            </Button>
                          </div>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              )}

              {hint ? (
                <p className="text-meta text-ink-secondary">{hint}</p>
              ) : null}
            </section>
          );
        })}

        <p className="text-right text-meta font-medium tabular-nums text-ink-green">
          {dayKcalText(selectedDayItems, kcalByRecipe, targetKcal, false)}
        </p>
      </div>

      {/* Máy tính (≥ 1024px): 7 cột + kéo thả @dnd-kit */}
      <div className="hidden lg:block">
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          accessibility={{ announcements }}
          onDragEnd={handleDragEnd}
        >
          <div className="grid grid-cols-7 gap-2.5">
            {days.map((date) => {
              const wd = isoWeekday(date);
              const isBusy = busySet.has(wd);
              const isToday = date === today;
              const dayItems = itemsByDay.get(date) ?? [];
              return (
                <section
                  key={date}
                  className={cn(
                    "flex min-w-0 flex-col gap-2.5 rounded-card border bg-surface-base p-3",
                    isToday
                      ? "border-accent ring-1 ring-accent/20"
                      : "border-hairline",
                  )}
                >
                  <header className="flex flex-wrap items-center justify-between gap-1 border-b border-hairline pb-2">
                    <h2
                      className={cn(
                        "text-sm font-semibold tabular-nums",
                        isToday ? "text-accent" : "text-ink-primary",
                      )}
                    >
                      {shortDayHeader(date)}
                    </h2>
                    <span className="rounded-pill bg-surface-subtle px-2 py-0.5 text-[0.6875rem] font-medium text-ink-secondary">
                      {isBusy
                        ? t("meals.plan.busyShort")
                        : t("meals.plan.freeShort")}
                    </span>
                  </header>

                  {PLAN_SLOTS.map((slot) => (
                    <DesktopDroppableSlot
                      key={slot}
                      date={date}
                      slot={slot}
                      items={itemsByDaySlot.get(`${date}:${slot}`) ?? []}
                      editable={editable}
                      repeats={repeats}
                      onAdd={onAdd}
                      onReplace={onReplace}
                      onEditServings={onEditServings}
                      onRequestMove={onRequestMove}
                      onRemove={onRemove}
                    />
                  ))}

                  <p className="mt-auto border-t border-hairline pt-2 text-xs font-medium tabular-nums text-ink-green">
                    {dayKcalText(dayItems, kcalByRecipe, targetKcal, true)}
                  </p>
                </section>
              );
            })}
          </div>
        </DndContext>
      </div>
    </div>
  );
}
