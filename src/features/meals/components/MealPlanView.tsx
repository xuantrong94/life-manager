"use client";

import {
  CalendarDays,
  CalendarRange,
  Check,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Flame,
  Info,
  RotateCcw,
  ShoppingBasket,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { Spinner } from "@/components/shared/motion-icons";
import { EmptyState } from "@/components/shared/EmptyState";
import { SegmentedNav } from "@/components/shared/Segmented";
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
import type { MealScope, MyRoom } from "@/features/meals/access";
import {
  addPlanItemAction,
  deletePlanAction,
  movePlanItemAction,
  removePlanItemAction,
  replacePlanItemAction,
  setPlanServingsAction,
  setPlanStatusAction,
} from "@/features/meals/actions";
import {
  DEFAULT_BUSY_DAYS,
  isWeekEditable,
  PLAN_SERVINGS_MAX,
  PLAN_SLOTS,
  planDayKcal,
  type PlanSlot,
} from "@/features/meals/plan";
import type {
  MealPlanRecord,
  PlanItemRecord,
  PlanRecipeOption,
  RoomMemberKcalRecord,
} from "@/features/meals/queries";
import { roomKcalCards } from "@/features/meals/room";
import {
  planPageHref,
  type PlanViewMode,
  shoppingPageHref,
} from "@/features/meals/schema";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import {
  addDays,
  formatLongDate,
  formatWeekdayDayMonth,
  formatWeekRange,
  startOfWeek,
} from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyUndo } from "@/lib/notify";
import { AiDraftSheet } from "./AiDraftSheet";
import { PlanCreateSheet } from "./PlanCreateSheet";
import { PlanRecipePicker } from "./PlanRecipePicker";
import { PlanWeekGrid } from "./PlanWeekGrid";
import { ScopeSwitch } from "./ScopeSwitch";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

const KCAL_FMT = new Intl.NumberFormat("vi-VN");

type PickerState =
  | { open: false }
  | { open: true; mode: "add"; date: string; slot: PlanSlot }
  | { open: true; mode: "replace"; item: PlanItemRecord };

type SheetState = {
  open: boolean;
  purpose: "create" | "regenerate" | "options";
  key: number;
};

type Props = {
  plan: MealPlanRecord | null;
  recipes: readonly PlanRecipeOption[];
  targetKcal: number | null;
  aiEnabled: boolean;
  aiRemaining: number;
  weekStart: string;
  today: string;
  view: PlanViewMode;
  scope: MealScope;
  room: MyRoom | null;
  requestedRoomMissing: boolean;
  memberKcal: readonly RoomMemberKcalRecord[];
};

/** Trang Thực đơn tuần: thanh chuyển tuần, tab Cả tuần / Hôm nay, lưới bữa, duyệt và chỉnh sửa. */
export function MealPlanView({
  plan,
  recipes,
  targetKcal,
  aiEnabled,
  aiRemaining,
  weekStart,
  today,
  view,
  scope,
  room,
  requestedRoomMissing,
  memberKcal,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [sheet, setSheet] = useState<SheetState>({
    open: false,
    purpose: "create",
    key: 0,
  });
  const [aiSheet, setAiSheet] = useState({ open: false, key: 0 });
  const [picker, setPicker] = useState<PickerState>({ open: false });
  const [servingsTarget, setServingsTarget] = useState<PlanItemRecord | null>(
    null,
  );
  const [servingsText, setServingsText] = useState("2");
  const [moveTarget, setMoveTarget] = useState<PlanItemRecord | null>(null);
  const [confirmRegenerate, setConfirmRegenerate] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const currentMonday = startOfWeek(today);
  const isCurrentWeek = weekStart === currentMonday;
  const editable = isWeekEditable(weekStart, today);
  const isPastWeek = weekStart < currentMonday;
  const prevWeek = addDays(weekStart, -7);
  const nextWeek = addDays(weekStart, 7);
  const weekRange = formatWeekRange(weekStart);

  const weekDays = useMemo(
    () => buildWeekDays(weekStart).map((c) => c.date),
    [weekStart],
  );

  function refresh() {
    router.refresh();
  }

  function openSheet(purpose: SheetState["purpose"]) {
    setSheet((s) => ({ open: true, purpose, key: s.key + 1 }));
  }

  function handleSelectRecipe(recipe: PlanRecipeOption) {
    if (!plan || !picker.open) return;
    const current = picker;
    setPicker({ open: false });
    startTransition(async () => {
      if (current.mode === "add") {
        const res = await addPlanItemAction({
          planId: plan.id,
          date: current.date,
          slot: current.slot,
          recipeId: recipe.id,
        });
        if (!res.ok) {
          notifyError(res.error.message);
          return;
        }
        notifyInfo(
          res.data.revertedToDraft
            ? t("meals.plan.toasts.revertedToDraft")
            : t("meals.plan.toasts.added").replace("{name}", recipe.name),
        );
        refresh();
      } else {
        const res = await replacePlanItemAction({
          itemId: current.item.id,
          recipeId: recipe.id,
        });
        if (!res.ok) {
          notifyError(res.error.message);
          return;
        }
        notifyInfo(
          res.data.revertedToDraft
            ? t("meals.plan.toasts.revertedToDraft")
            : t("meals.plan.toasts.replaced").replace("{name}", recipe.name),
        );
        refresh();
      }
    });
  }

  function handleRemoveItem(item: PlanItemRecord) {
    startTransition(async () => {
      const res = await removePlanItemAction({ itemId: item.id });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      const removedSnapshots = res.data.removed;
      const dishName = item.recipeDeleted
        ? t("meals.plan.deletedRecipe")
        : item.recipeName;
      const msg = t("meals.plan.toasts.removed")
        .replace("{name}", dishName)
        .replace("{slot}", t(`meals.plan.slots.${item.slot}` as const))
        .replace("{day}", formatWeekdayDayMonth(item.date));

      if (!item.recipeDeleted && removedSnapshots.length > 0) {
        notifyUndo(msg, () => {
          startTransition(async () => {
            for (const snap of removedSnapshots) {
              const undoRes = await addPlanItemAction(snap);
              if (!undoRes.ok) {
                notifyError(undoRes.error.message);
                return;
              }
            }
            notifyInfo(t("meals.plan.toasts.restored"), { kind: "undone" });
            refresh();
          });
        });
      } else {
        notifyInfo(msg);
      }
      refresh();
    });
  }

  function handleMove(
    item: PlanItemRecord,
    targetDate: string,
    targetSlot: PlanSlot,
  ) {
    setMoveTarget(null);
    startTransition(async () => {
      const res = await movePlanItemAction({
        itemId: item.id,
        targetDate,
        targetSlot,
      });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      notifyInfo(
        res.data.revertedToDraft
          ? t("meals.plan.toasts.revertedToDraft")
          : t("meals.plan.toasts.moved")
              .replace("{name}", item.recipeName)
              .replace("{slot}", t(`meals.plan.slots.${targetSlot}` as const))
              .replace("{day}", formatWeekdayDayMonth(targetDate)),
      );
      refresh();
    });
  }

  function handleSaveServings() {
    if (!servingsTarget) return;
    const servings = Number(servingsText);
    if (
      !Number.isInteger(servings) ||
      servings < 1 ||
      servings > PLAN_SERVINGS_MAX
    ) {
      notifyError(t("meals.plan.errors.servings"));
      return;
    }
    const target = servingsTarget;
    setServingsTarget(null);
    startTransition(async () => {
      const res = await setPlanServingsAction({
        itemId: target.id,
        servings,
      });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      notifyInfo(
        res.data.revertedToDraft
          ? t("meals.plan.toasts.revertedToDraft")
          : t("meals.plan.toasts.servingsUpdated"),
      );
      refresh();
    });
  }

  function handleToggleStatus() {
    if (!plan) return;
    const nextStatus = plan.status === "approved" ? "draft" : "approved";
    startTransition(async () => {
      const res = await setPlanStatusAction({
        planId: plan.id,
        status: nextStatus,
      });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      notifyInfo(
        nextStatus === "approved"
          ? t("meals.plan.toasts.approved")
          : t("meals.plan.toasts.drafted"),
      );
      refresh();
    });
  }

  function handleDeletePlan() {
    if (!plan) return;
    setConfirmDelete(false);
    startTransition(async () => {
      const res = await deletePlanAction({ planId: plan.id });
      if (!res.ok) {
        notifyError(res.error.message);
        return;
      }
      notifyInfo(t("meals.plan.toasts.deleted"), { kind: "deleted" });
      refresh();
    });
  }

  const todayItems = useMemo(
    () => (plan ? plan.items.filter((i) => i.date === today) : []),
    [plan, today],
  );

  const todayKcalByRecipe = useMemo(() => {
    const rec: Record<string, number | null> = {};
    for (const item of todayItems) rec[item.recipeId] = item.kcalPerServing;
    return rec;
  }, [todayItems]);

  const todayKcalSummary = useMemo(
    () =>
      planDayKcal(
        todayItems.map((i) => ({
          recipeId: i.recipeId,
          deleted: i.recipeDeleted,
        })),
        todayKcalByRecipe,
        targetKcal,
      ),
    [todayItems, todayKcalByRecipe, targetKcal],
  );

  const arrowClass =
    "grid size-control shrink-0 place-items-center rounded-pill border border-hairline bg-surface-subtle text-ink-primary outline-none transition-colors hover:border-accent hover:bg-surface-base focus-visible:ring-2 focus-visible:ring-accent";

  const pickerTitle = picker.open
    ? picker.mode === "add"
      ? t("meals.plan.picker.title")
          .replace("{slot}", t(`meals.plan.slots.${picker.slot}` as const))
          .replace("{day}", formatWeekdayDayMonth(picker.date))
      : t("meals.plan.picker.replaceTitle")
          .replace("{slot}", t(`meals.plan.slots.${picker.item.slot}` as const))
          .replace("{day}", formatWeekdayDayMonth(picker.item.date))
    : "";

  return (
    <div className="MealPlanView flex w-full flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Link
            href="/meals"
            className={cn(
              "inline-flex min-h-control items-center gap-1 self-start rounded-control pr-2.5 text-[0.9375rem] font-medium text-ink-primary transition-colors hover:bg-surface-subtle",
              FOCUS_RING_OFFSET,
            )}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
            <span>{t("meals.plan.back")}</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
              {t("meals.plan.title")}
            </h1>
            {plan ? (
              <Badge
                className={cn(
                  "inline-flex items-center gap-1 px-3 py-1 text-meta",
                  plan.status === "approved"
                    ? "bg-card-green text-ink-green"
                    : "bg-surface-subtle text-ink-secondary",
                )}
              >
                {plan.status === "approved" ? (
                  <Check aria-hidden="true" className="size-3.5" />
                ) : null}
                {t(`meals.plan.status.${plan.status}` as const)}
              </Badge>
            ) : null}
          </div>
          <FeedbackSlot />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            asChild
            variant="outline"
            className="min-h-control rounded-pill px-4 text-sm"
          >
            <Link href={shoppingPageHref(scope)}>
              <ShoppingBasket aria-hidden="true" className="size-4" />
              <span>{t("meals.shopping.entry")}</span>
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="min-h-control rounded-pill px-4 text-sm"
          >
            <Link href="/meals/room">
              <Users aria-hidden="true" className="size-4" />
              <span>
                {room ? t("meals.room.manageRoom") : t("meals.room.openRoom")}
              </span>
            </Link>
          </Button>
        </div>
      </header>

      {/* Thanh điều khiển hợp nhất: Phạm vi · Tuần · Góc nhìn */}
      <section
        aria-label={t("meals.plan.viewsGroupLabel")}
        className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between"
      >
        <ScopeSwitch
          scope={scope}
          hasRoom={Boolean(room)}
          roomName={room?.name}
          privateHref={planPageHref(
            { week: weekStart, view, scope: "private" },
            today,
          )}
          roomHref={planPageHref(
            { week: weekStart, view, scope: "room" },
            today,
          )}
        />

        <div className="flex flex-wrap items-center gap-2">
          {view === "week" ? (
            <div className="flex items-center gap-1.5">
              <Link
                href={planPageHref(
                  { week: prevWeek, view: "week", scope },
                  today,
                )}
                scroll={false}
                aria-label={t("meals.plan.prevWeek")}
                className={arrowClass}
              >
                <ChevronLeft aria-hidden="true" className="size-5" />
              </Link>
              {isCurrentWeek ? (
                <span
                  aria-current="date"
                  className="inline-flex min-h-control items-center rounded-pill border border-hairline bg-surface-subtle px-4 text-sm font-semibold whitespace-nowrap text-ink-secondary"
                >
                  {t("meals.plan.thisWeek")}
                </span>
              ) : (
                <Link
                  href={planPageHref(
                    { week: currentMonday, view: "week", scope },
                    today,
                  )}
                  scroll={false}
                  className="inline-flex min-h-control items-center rounded-pill border border-hairline bg-surface-subtle px-4 text-sm font-semibold whitespace-nowrap text-ink-primary outline-none transition-colors hover:border-accent focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {t("meals.plan.thisWeek")}
                </Link>
              )}
              <Link
                href={planPageHref(
                  { week: nextWeek, view: "week", scope },
                  today,
                )}
                scroll={false}
                aria-label={t("meals.plan.nextWeek")}
                className={arrowClass}
              >
                <ChevronRight aria-hidden="true" className="size-5" />
              </Link>
            </div>
          ) : null}

          <p className="min-w-0 text-[0.9375rem] font-semibold tabular-nums wrap-anywhere text-ink-primary">
            {view === "today" ? formatLongDate(today) : weekRange}
          </p>
        </div>

        <SegmentedNav
          className="w-full lg:w-auto"
          scroll={false}
          label={t("meals.plan.viewsGroupLabel")}
          activeKey={view}
          items={[
            {
              key: "week",
              label: t("meals.plan.viewWeek"),
              icon: <CalendarRange aria-hidden="true" strokeWidth={1.75} />,
              href: planPageHref(
                { week: weekStart, view: "week", scope },
                today,
              ),
            },
            {
              key: "today",
              label: t("meals.plan.viewToday"),
              icon: <CalendarDays aria-hidden="true" strokeWidth={1.75} />,
              href: planPageHref(
                { week: currentMonday, view: "today", scope },
                today,
              ),
            },
          ]}
        />
      </section>

      {requestedRoomMissing ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-surface-subtle px-4 py-3.5"
        >
          <div className="flex min-w-0 items-start gap-2.5">
            <Info
              aria-hidden="true"
              className="mt-0.5 size-5 shrink-0 text-accent"
            />
            <div className="flex flex-col gap-0.5">
              <p className="text-sm font-semibold text-ink-primary">
                {t("meals.room.noRoomBannerTitle")}
              </p>
              <p className="text-meta text-ink-secondary">
                {t("meals.room.noRoomBannerBody")}
              </p>
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            className="min-h-control rounded-pill px-4 text-sm"
          >
            <Link href="/meals/room">{t("meals.room.noRoomBannerCta")}</Link>
          </Button>
        </div>
      ) : null}

      {!editable && view === "week" ? (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-card border border-hairline bg-surface-subtle px-4 py-3 text-meta text-ink-secondary"
        >
          <Info aria-hidden="true" className="size-4 shrink-0" />
          <span>
            {isPastWeek
              ? t("meals.plan.pastReadOnly")
              : t("meals.plan.futureLimit")}
          </span>
        </div>
      ) : null}

      {/* Nội dung chính */}
      {!plan ? (
        recipes.length === 0 ? (
          <EmptyState
            icon={ChefHat}
            title={t("meals.plan.empty.noRecipeTitle")}
            message={t("meals.plan.empty.noRecipeMessage")}
            titleAs="h2"
            action={
              <Button asChild>
                <Link href="/meals">
                  {t("meals.plan.empty.addRecipeButton")}
                </Link>
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={CalendarRange}
            title={
              view === "today"
                ? t("meals.plan.empty.todayNoPlanTitle")
                : t("meals.plan.empty.noPlanTitle")
            }
            message={
              view === "today"
                ? t("meals.plan.empty.todayNoPlanMessage")
                : t("meals.plan.empty.noPlanMessage")
            }
            titleAs="h2"
            action={
              editable ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="flex flex-wrap justify-center gap-2">
                    <Button
                      type="button"
                      requiresOnline
                      onClick={() => openSheet("create")}
                      className="cursor-pointer"
                    >
                      {t("meals.plan.empty.createButton")}
                    </Button>
                    {recipes.length > 0 ? (
                      <Button
                        type="button"
                        variant="outline"
                        requiresOnline
                        disabled={!aiEnabled}
                        onClick={() =>
                          setAiSheet((s) => ({ open: true, key: s.key + 1 }))
                        }
                        className="cursor-pointer"
                      >
                        <Sparkles aria-hidden="true" className="size-4" />
                        <span>{t("meals.plan.ai.entry")}</span>
                      </Button>
                    ) : null}
                  </div>
                  {!aiEnabled && recipes.length > 0 ? (
                    <p className="text-meta text-ink-secondary">
                      {t("meals.plan.ai.disabledHint")}
                    </p>
                  ) : null}
                </div>
              ) : undefined
            }
          />
        )
      ) : view === "today" ? (
        /* Tab Hôm nay: 3 bữa + tóm tắt calo + thẻ thành viên phòng */
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {PLAN_SLOTS.map((slot) => {
              const slotItems = todayItems.filter((i) => i.slot === slot);
              return (
                <section
                  key={slot}
                  className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2.5">
                    <h2 className="text-base font-semibold text-ink-primary">
                      {t(`meals.plan.slots.${slot}` as const)}
                    </h2>
                    {editable ? (
                      <Button
                        type="button"
                        variant="outline"
                        requiresOnline
                        onClick={() =>
                          setPicker({
                            open: true,
                            mode: "add",
                            date: today,
                            slot,
                          })
                        }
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
                      {slotItems.map((item) => (
                        <li key={item.id}>
                          {item.recipeDeleted ? (
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-danger/40 bg-card-pink p-3">
                              <span className="font-semibold text-danger">
                                {t("meals.plan.deletedRecipe")}
                              </span>
                              {editable ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  requiresOnline
                                  onClick={() =>
                                    setPicker({
                                      open: true,
                                      mode: "replace",
                                      item,
                                    })
                                  }
                                  className="min-h-control cursor-pointer px-3 text-sm"
                                >
                                  {t("meals.plan.replaceDish")}
                                </Button>
                              ) : null}
                            </div>
                          ) : (
                            <Link
                              href={`/meals/recipes/${item.recipeId}`}
                              className={cn(
                                "flex flex-col gap-1 rounded-control border border-hairline bg-surface-subtle p-3 transition-colors hover:border-accent",
                                FOCUS_RING_OFFSET,
                              )}
                            >
                              <span className="font-semibold wrap-anywhere text-ink-primary">
                                {item.recipeName}
                              </span>
                              <span className="text-meta tabular-nums text-ink-secondary">
                                {t("meals.plan.servingsCount").replace(
                                  "{n}",
                                  String(item.servings),
                                )}{" "}
                                · {t("meals.plan.viewRecipe")} ›
                              </span>
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
          </div>

          <div className="flex items-center gap-2.5 rounded-card border border-hairline bg-card-green px-4 py-3 text-sm font-medium tabular-nums text-ink-green">
            <Flame aria-hidden="true" className="size-4 shrink-0" />
            <span>
              {todayKcalSummary.totalKcal === null
                ? t("meals.plan.dayKcalUnknown")
                : todayKcalSummary.verdict === "unknown"
                  ? t("meals.plan.dayKcal").replace(
                      "{kcal}",
                      KCAL_FMT.format(todayKcalSummary.totalKcal),
                    )
                  : t("meals.plan.dayKcalWithVerdict")
                      .replace(
                        "{kcal}",
                        KCAL_FMT.format(todayKcalSummary.totalKcal),
                      )
                      .replace(
                        "{verdict}",
                        t(
                          `meals.plan.verdict.${todayKcalSummary.verdict}` as const,
                        ),
                      )}
            </span>
          </div>

          {scope === "room" && memberKcal.length > 0 ? (
            <section className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
              <div className="flex flex-col gap-0.5">
                <h2 className="text-base font-semibold text-ink-primary">
                  {t("meals.room.kcalTitle")}
                </h2>
                <p className="text-meta text-ink-secondary">
                  {t("meals.room.kcalNote")}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {roomKcalCards(memberKcal, todayKcalSummary.totalKcal).map(
                  (card) => (
                    <div
                      key={card.userId}
                      className="flex items-center justify-between gap-2 rounded-control border border-hairline bg-surface-subtle px-3.5 py-2.5"
                    >
                      <span className="truncate text-sm font-medium text-ink-primary">
                        {card.name}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5 text-meta tabular-nums">
                        {card.targetKcal === null ? (
                          <span className="text-ink-secondary">
                            {t("meals.room.kcalUnset")}
                          </span>
                        ) : todayKcalSummary.totalKcal !== null ? (
                          <span className="font-semibold text-ink-primary">
                            {t("meals.room.kcalDayCompare")
                              .replace(
                                "{day}",
                                KCAL_FMT.format(todayKcalSummary.totalKcal),
                              )
                              .replace(
                                "{target}",
                                KCAL_FMT.format(card.targetKcal),
                              )}
                          </span>
                        ) : (
                          <span className="font-semibold text-ink-primary">
                            {KCAL_FMT.format(card.targetKcal)} kcal
                          </span>
                        )}
                      </div>
                    </div>
                  ),
                )}
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        /* Tab Cả tuần */
        <>
          <PlanWeekGrid
            plan={plan}
            today={today}
            targetKcal={targetKcal}
            editable={editable}
            onAdd={(date, slot) =>
              setPicker({ open: true, mode: "add", date, slot })
            }
            onReplace={(item) =>
              setPicker({ open: true, mode: "replace", item })
            }
            onEditServings={(item) => {
              setServingsTarget(item);
              setServingsText(String(item.servings));
            }}
            onRequestMove={(item) => setMoveTarget(item)}
            onMoveDrop={handleMove}
            onRemove={handleRemoveItem}
          />

          {editable ? (
            <section className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-4">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    aria-busy={pending}
                    type="button"
                    requiresOnline
                    disabled={pending}
                    variant={plan.status === "approved" ? "outline" : "default"}
                    onClick={handleToggleStatus}
                    className="min-h-control cursor-pointer px-4 text-sm"
                  >
                    {pending ? <Spinner size={16} /> : null}
                    <span>
                      {plan.status === "approved"
                        ? t("meals.plan.actions.backToDraft")
                        : t("meals.plan.actions.approve")}
                    </span>
                  </Button>
                  {recipes.length > 0 ? (
                    <Button
                      type="button"
                      variant="outline"
                      requiresOnline
                      disabled={pending || !aiEnabled}
                      onClick={() =>
                        setAiSheet((s) => ({ open: true, key: s.key + 1 }))
                      }
                      className="min-h-control cursor-pointer px-4 text-sm"
                    >
                      <Sparkles aria-hidden="true" className="size-4" />
                      <span>{t("meals.plan.ai.entry")}</span>
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    requiresOnline
                    disabled={pending}
                    onClick={() => setConfirmRegenerate(true)}
                    className="min-h-control cursor-pointer px-4 text-sm"
                  >
                    <RotateCcw aria-hidden="true" className="size-4" />
                    <span>{t("meals.plan.actions.regenerate")}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    requiresOnline
                    disabled={pending}
                    onClick={() => openSheet("options")}
                    className="min-h-control cursor-pointer px-4 text-sm"
                  >
                    <SlidersHorizontal aria-hidden="true" className="size-4" />
                    <span>{t("meals.plan.actions.options")}</span>
                  </Button>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  requiresOnline
                  disabled={pending}
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-control cursor-pointer border-danger/40 px-4 text-sm text-danger hover:bg-card-pink"
                >
                  <Trash2 aria-hidden="true" className="size-4" />
                  <span>{t("meals.plan.actions.deletePlan")}</span>
                </Button>
              </div>
              {!aiEnabled && recipes.length > 0 ? (
                <p className="text-meta text-ink-secondary">
                  {t("meals.plan.ai.disabledHint")}
                </p>
              ) : null}
            </section>
          ) : null}
        </>
      )}

      {/* Sheet lập tuần mới / lập lại / tùy chọn */}
      <PlanCreateSheet
        key={sheet.key}
        open={sheet.open}
        onOpenChange={(open) => setSheet((s) => ({ ...s, open }))}
        purpose={sheet.purpose}
        scope={scope}
        weekStart={weekStart}
        planId={plan?.id}
        initialMode={plan?.mode ?? "simple_dinner"}
        initialWeekendComplex={plan?.weekendComplex ?? true}
        initialPeople={
          plan?.people ?? (scope === "room" && room ? room.memberCount : 2)
        }
        initialBusyDays={plan?.busyDays}
        onCompleted={refresh}
      />

      {/* Sheet AI lập bản nháp hai bước */}
      <AiDraftSheet
        key={aiSheet.key}
        open={aiSheet.open}
        onOpenChange={(open) => setAiSheet((s) => ({ ...s, open }))}
        scope={scope}
        weekStart={weekStart}
        recipes={recipes}
        initialMode={plan?.mode ?? "simple_dinner"}
        initialWeekendComplex={plan?.weekendComplex ?? true}
        initialPeople={
          plan?.people ?? (scope === "room" && room ? room.memberCount : 2)
        }
        initialBusyDays={plan?.busyDays ?? DEFAULT_BUSY_DAYS}
        existingItemCount={plan?.items.length ?? 0}
        existingStatus={plan?.status ?? null}
        initialRemaining={aiRemaining}
        onApplied={refresh}
        onFallbackManual={() => openSheet(plan ? "regenerate" : "create")}
      />

      {/* Sheet chọn công thức */}
      <PlanRecipePicker
        key={
          picker.open
            ? picker.mode === "add"
              ? `add-${picker.date}-${picker.slot}`
              : `replace-${picker.item.id}`
            : "closed"
        }
        open={picker.open}
        onOpenChange={(open) => {
          if (!open) setPicker({ open: false });
        }}
        title={pickerTitle}
        recipes={recipes}
        initialDishType={
          picker.open && picker.mode === "replace"
            ? picker.item.dishType
            : "all"
        }
        disabled={pending}
        onSelect={handleSelectRecipe}
      />

      {/* Hộp thoại chỉnh số suất */}
      <Dialog
        open={servingsTarget !== null}
        onOpenChange={(open) => {
          if (!open) setServingsTarget(null);
        }}
      >
        <DialogContent>
          <DialogTitle>{t("meals.plan.servingsDialog.title")}</DialogTitle>
          <DialogDescription>
            {servingsTarget?.cookGroup
              ? t("meals.plan.servingsDialog.sharedNote")
              : servingsTarget?.recipeName}
          </DialogDescription>
          <div className="flex flex-col gap-2 py-2">
            <Label htmlFor="plan-item-servings">
              {t("meals.plan.servingsDialog.label")}
            </Label>
            <Input
              id="plan-item-servings"
              type="number"
              inputMode="numeric"
              min={1}
              max={PLAN_SERVINGS_MAX}
              value={servingsText}
              onChange={(e) => setServingsText(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 cursor-pointer"
              onClick={() => setServingsTarget(null)}
            >
              {t("meals.plan.servingsDialog.cancel")}
            </Button>
            <Button
              type="button"
              requiresOnline
              className="flex-1 cursor-pointer"
              onClick={handleSaveServings}
            >
              {t("meals.plan.servingsDialog.save")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Hộp thoại Chuyển sang… (WCAG 2.2 thay thế kéo thả) */}
      <Dialog
        open={moveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setMoveTarget(null);
        }}
      >
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogTitle>{t("meals.plan.actions.moveTo")}</DialogTitle>
          <DialogDescription>{moveTarget?.recipeName}</DialogDescription>
          <div className="flex flex-col gap-2 py-1">
            {weekDays.map((date) => (
              <div
                key={date}
                className="flex flex-col gap-1.5 rounded-control border border-hairline bg-surface-subtle p-2.5"
              >
                <span className="text-meta font-semibold text-ink-secondary">
                  {formatWeekdayDayMonth(date)}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {PLAN_SLOTS.map((slot) => {
                    const isSame =
                      moveTarget?.date === date && moveTarget?.slot === slot;
                    return (
                      <Button
                        key={slot}
                        type="button"
                        variant={isSame ? "default" : "outline"}
                        requiresOnline
                        disabled={isSame || pending}
                        onClick={() =>
                          moveTarget && handleMove(moveTarget, date, slot)
                        }
                        className="min-h-control flex-1 cursor-pointer px-3 text-sm"
                      >
                        {t(`meals.plan.slots.${slot}` as const)}
                      </Button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Xác nhận Lập lại tuần */}
      <Dialog open={confirmRegenerate} onOpenChange={setConfirmRegenerate}>
        <DialogContent role="alertdialog">
          <DialogTitle>{t("meals.plan.confirm.regenerateTitle")}</DialogTitle>
          <DialogDescription>
            {t("meals.plan.confirm.regenerateBody").replace(
              "{range}",
              weekRange,
            )}
          </DialogDescription>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 cursor-pointer"
              onClick={() => setConfirmRegenerate(false)}
            >
              {t("meals.plan.confirm.keep")}
            </Button>
            <Button
              type="button"
              variant="danger"
              requiresOnline
              className="flex-1 cursor-pointer"
              onClick={() => {
                setConfirmRegenerate(false);
                openSheet("regenerate");
              }}
            >
              {t("meals.plan.confirm.regenerateConfirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Xác nhận Xóa thực đơn tuần */}
      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent role="alertdialog">
          <DialogTitle>{t("meals.plan.confirm.deleteTitle")}</DialogTitle>
          <DialogDescription>
            {t("meals.plan.confirm.deleteBody").replace("{range}", weekRange)}
          </DialogDescription>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 cursor-pointer"
              onClick={() => setConfirmDelete(false)}
            >
              {t("meals.plan.confirm.keep")}
            </Button>
            <Button
              type="button"
              variant="danger"
              requiresOnline
              className="flex-1 cursor-pointer"
              onClick={handleDeletePlan}
            >
              {t("meals.plan.confirm.deleteConfirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
