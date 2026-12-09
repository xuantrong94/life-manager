"use client";

import {
  BookOpen,
  ChefHat,
  ChevronLeft,
  CircleAlert,
  ExternalLink,
  Info,
  Link2,
  SearchX,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { SparklesBusy } from "@/components/shared/motion-icons";
import { Chip } from "@/components/shared/Chip";
import { EmptyState } from "@/components/shared/EmptyState";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Skeleton } from "@/components/shared/Skeleton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { suggestDishesAction } from "../actions";
import { normalizeRecipeText } from "../logic";
import { recipeListHref } from "../schema";
import {
  AI_TEXT_MAX,
  googleRecipeHref,
  MEAL_GOALS,
  type MealGoal,
  parseStoredSuggest,
  type SuggestedDish,
  suggestStorageKey,
} from "../suggest";
import { RecipeSheet } from "./RecipeSheet";
import { useSheetNavigate } from "./useSheetNavigate";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

type Phase =
  | { name: "idle" }
  | { name: "result"; dishes: SuggestedDish[] }
  | { name: "none" }
  | { name: "error"; message: string }
  | { name: "quota" }
  | { name: "disabled" };

type Props = {
  userId: string;
  enabled: boolean;
  remaining: number;
  importRemaining: number;
  tags: string[];
};

function subscribeNothing() {
  return () => {};
}

function readSession(key: string): string | null {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Trang hỏi AI gợi ý tên món: chọn mục tiêu, nhập nguyên liệu, nhận tối đa 6 tên món. */
export function DishSuggest({
  userId,
  enabled,
  remaining: initialRemaining,
  importRemaining,
  tags,
}: Props) {
  const storageKey = suggestStorageKey(userId);
  // Kết quả lần hỏi cuối trong phiên (sessionStorage); máy chủ và lần vẽ đầu không có.
  const rawStored = useSyncExternalStore(
    subscribeNothing,
    () => readSession(storageKey),
    () => null,
  );
  const stored = useMemo(() => parseStoredSuggest(rawStored), [rawStored]);
  const restored = stored && stored.dishes.length > 0 ? stored : null;
  const [goalsEdit, setGoals] = useState<MealGoal[] | null>(null);
  const [otherEdit, setOtherGoal] = useState<string | null>(null);
  const [ingredientsEdit, setIngredients] = useState<string | null>(null);
  const goals = goalsEdit ?? restored?.input.goals ?? [];
  const otherGoal = otherEdit ?? restored?.input.otherGoal ?? "";
  const ingredients = ingredientsEdit ?? restored?.input.ingredients ?? "";
  const [remaining, setRemaining] = useState(initialRemaining);
  const [asked, setPhase] = useState<Phase | null>(null);
  const phase: Phase =
    asked ??
    (!enabled
      ? { name: "disabled" }
      : initialRemaining === 0
        ? { name: "quota" }
        : restored
          ? { name: "result", dishes: restored.dishes }
          : { name: "idle" });
  const [needInput, setNeedInput] = useState(false);
  const [pending, start] = useTransition();
  const [importLeft, setImportLeft] = useState(importRemaining);
  const [sheet, setSheet] = useState({ open: false, key: 0 });
  const summaryRef = useRef<HTMLDivElement>(null);
  const resultRef = useRef<HTMLHeadingElement>(null);
  const navigate = useSheetNavigate(() =>
    setSheet((s) => ({ ...s, open: false })),
  );

  const showingResult = phase.name === "result" && !pending;
  useEffect(() => {
    if (showingResult) resultRef.current?.focus();
  }, [showingResult]);

  function toggle(goal: MealGoal) {
    setGoals(
      goals.includes(goal) ? goals.filter((x) => x !== goal) : [...goals, goal],
    );
    setNeedInput(false);
  }

  function ask() {
    if (pending) return;
    const hasInput =
      goals.length > 0 || otherGoal.trim() !== "" || ingredients.trim() !== "";
    if (!hasInput) {
      setNeedInput(true);
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }
    setNeedInput(false);
    const input = { goals, otherGoal, ingredients };
    start(async () => {
      const r = await suggestDishesAction(input);
      if (!r.ok) {
        setPhase({ name: "error", message: r.error.message });
        return;
      }
      const d = r.data;
      if (d.status === "disabled") return setPhase({ name: "disabled" });
      if (d.status === "quota") {
        setRemaining(0);
        return setPhase({ name: "quota" });
      }
      setRemaining(d.remaining);
      if (d.status === "none") return setPhase({ name: "none" });
      if (d.status === "error") {
        return setPhase({
          name: "error",
          message: t(`meals.suggest.errors.${d.reason}`),
        });
      }
      setPhase({ name: "result", dishes: d.dishes });
      try {
        window.sessionStorage.setItem(
          storageKey,
          JSON.stringify({ input, dishes: d.dishes }),
        );
      } catch {
        // sessionStorage bị chặn: bỏ qua, chỉ mất khả năng giữ kết quả.
      }
    });
  }

  function openSheet() {
    setSheet((s) => ({ open: true, key: s.key + 1 }));
  }

  const manualActions = (
    <div className="flex flex-wrap justify-center gap-2">
      <Button type="button" onClick={openSheet} className="cursor-pointer">
        {t("meals.suggest.pasteLink")}
      </Button>
      <Button asChild variant="outline">
        <Link href="/meals">{t("meals.suggest.manual")}</Link>
      </Button>
    </div>
  );

  const cardActionLink = cn(
    "inline-flex min-h-control items-center gap-1.5 rounded-control px-2 text-sm font-medium transition-colors hover:bg-surface-subtle",
    FOCUS_RING_OFFSET,
  );

  return (
    <div className="DishSuggest flex w-full flex-col gap-5">
      <header className="flex flex-col gap-1.5">
        <Link
          href="/meals"
          className={cn(
            "inline-flex min-h-control items-center gap-1 self-start rounded-control pr-2.5 text-[0.9375rem] font-medium text-ink-primary transition-colors hover:bg-surface-subtle",
            FOCUS_RING_OFFSET,
          )}
        >
          <ChevronLeft aria-hidden="true" className="size-5 shrink-0" />
          <span>{t("meals.backToList")}</span>
        </Link>
        <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("meals.suggest.title")}
        </h1>
        <p className="text-meta text-ink-secondary">{t("meals.suggest.intro")}</p>
      </header>
      <FeedbackSlot />

      {phase.name === "disabled" ? (
        <EmptyState
          icon={CircleAlert}
          title={t("meals.suggest.disabledTitle")}
          message={t("meals.suggest.disabledMessage")}
          titleAs="h2"
          action={manualActions}
        />
      ) : phase.name === "quota" ? (
        <EmptyState
          icon={CircleAlert}
          title={t("meals.suggest.quotaTitle")}
          message={t("meals.suggest.quotaMessage")}
          titleAs="h2"
          action={manualActions}
        />
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              ask();
            }}
            className="flex flex-col gap-4 rounded-card border border-hairline bg-surface-base p-5 lg:col-span-5"
          >
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1.5 text-sm font-medium text-ink-primary">
                {t("meals.suggest.goalsLabel")}
              </legend>
              <div className="flex flex-wrap gap-2">
                {MEAL_GOALS.map((goal) => (
                  <Chip
                    key={goal}
                    selected={goals.includes(goal)}
                    onSelect={() => toggle(goal)}
                    disabled={pending}
                    className="h-control px-4 text-[0.9375rem] before:inset-0"
                  >
                    {goals.includes(goal) ? (
                      <span aria-hidden="true">✓</span>
                    ) : null}
                    {t(`meals.suggest.goals.${goal}`)}
                  </Chip>
                ))}
              </div>
              {needInput ? (
                <p className="text-meta text-danger">
                  {t("meals.suggest.errors.needInput")}
                </p>
              ) : null}
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="suggest-other">
                {t("meals.suggest.otherGoalLabel")}
              </Label>
              <Textarea
                id="suggest-other"
                rows={2}
                value={otherGoal}
                maxLength={AI_TEXT_MAX}
                disabled={pending}
                placeholder={t("meals.suggest.otherGoalPlaceholder")}
                onChange={(e) => {
                  setOtherGoal(e.target.value);
                  setNeedInput(false);
                }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="suggest-ingredients">
                {t("meals.suggest.ingredientsLabel")}
              </Label>
              <Textarea
                id="suggest-ingredients"
                rows={2}
                value={ingredients}
                maxLength={AI_TEXT_MAX}
                disabled={pending}
                placeholder={t("meals.suggest.ingredientsPlaceholder")}
                onChange={(e) => {
                  setIngredients(e.target.value);
                  setNeedInput(false);
                }}
              />
            </div>

            {needInput ? (
              <FormErrorSummary
                ref={summaryRef}
                title={t("meals.suggest.errors.needInput")}
              />
            ) : null}

            <div className="flex items-start gap-2.5 rounded-control border border-hairline bg-surface-subtle p-3.5 text-meta">
              <Info
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-ink-secondary"
              />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink-primary">
                  {t("meals.suggest.sentTitle")}
                </p>
                <p className="mt-0.5 text-ink-secondary">
                  {t("meals.suggest.sentBody")}
                </p>
                <p className="mt-1 font-medium tabular-nums text-ink-primary">
                  {t("meals.suggest.remaining").replace(
                    "{n}",
                    String(remaining),
                  )}
                </p>
              </div>
            </div>

            <Button
              type="submit"
              requiresOnline
              disabled={pending}
              aria-busy={pending}
              className="w-full cursor-pointer"
            >
              {/* Đang hỏi AI thì ba ngôi sao lấp lánh; có kết quả hoặc lỗi thì dừng. */}
              <SparklesBusy busy={pending} className="size-4" />
              <span>
                {pending
                  ? t("meals.suggest.asking")
                  : t("meals.suggest.submit")}
              </span>
            </Button>
          </form>

          <div
            aria-live="polite"
            className="flex flex-col gap-3.5 lg:col-span-7"
          >
            {pending ? (
              <div
                role="status"
                aria-busy="true"
                className="flex flex-col gap-3"
              >
                <span className="sr-only">{t("meals.suggest.asking")}</span>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-5"
                  >
                    <Skeleton className="h-5 w-1/2 rounded-md" />
                    <Skeleton className="h-4 w-5/6 rounded-md" />
                    <Skeleton className="h-4 w-2/3 rounded-md" />
                  </div>
                ))}
              </div>
            ) : null}

            {phase.name === "idle" && !pending ? (
              <EmptyState
                icon={Sparkles}
                title={t("meals.suggest.idleTitle")}
                message={t("meals.suggest.idleMessage")}
                titleAs="h2"
              />
            ) : null}

            {phase.name === "error" && !pending ? (
              <FormErrorSummary
                title={t("meals.suggest.errorTitle")}
                message={phase.message}
              >
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={ask}
                    className="cursor-pointer"
                  >
                    {t("meals.suggest.retry")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={openSheet}
                    className="cursor-pointer"
                  >
                    {t("meals.suggest.pasteLink")}
                  </Button>
                </div>
              </FormErrorSummary>
            ) : null}

            {phase.name === "none" && !pending ? (
              <EmptyState
                icon={SearchX}
                title={t("meals.suggest.noneTitle")}
                message={t("meals.suggest.noneMessage")}
                titleAs="h2"
              />
            ) : null}

            {phase.name === "result" && !pending ? (
              <section className="flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <h2
                    ref={resultRef}
                    tabIndex={-1}
                    className="text-title text-ink-primary outline-none"
                  >
                    {t("meals.suggest.resultTitle")} ({phase.dishes.length})
                  </h2>
                  <p className="text-meta text-ink-secondary">
                    {t("meals.suggest.disclaimer")}
                  </p>
                </div>

                <ul className="flex flex-col gap-3">
                  {phase.dishes.map((dish) => (
                    <li
                      key={dish.name}
                      className="flex flex-col gap-2.5 rounded-card border border-hairline bg-surface-base p-5"
                    >
                      <h3 className="flex items-center gap-2 text-base font-semibold text-ink-primary">
                        <ChefHat
                          aria-hidden="true"
                          className="size-4 shrink-0 text-ink-secondary"
                        />
                        <span className="wrap-anywhere">{dish.name}</span>
                      </h3>
                      <p className="text-sm leading-relaxed text-ink-secondary">
                        {dish.reason}
                      </p>
                      {dish.ingredients.length ? (
                        <p className="text-meta font-medium text-ink-green">
                          {t("meals.suggest.mainIngredients")}:{" "}
                          {dish.ingredients.join(", ")}
                        </p>
                      ) : null}
                      <div className="-mx-2 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-hairline pt-2">
                        <button
                          type="button"
                          onClick={openSheet}
                          className={cn(
                            cardActionLink,
                            "cursor-pointer text-accent",
                          )}
                        >
                          <Link2 aria-hidden="true" className="size-4 shrink-0" />
                          <span>{t("meals.suggest.pasteLink")}</span>
                        </button>
                        <Link
                          href={recipeListHref({
                            q: normalizeRecipeText(dish.name),
                          })}
                          className={cn(cardActionLink, "text-ink-primary")}
                        >
                          <BookOpen
                            aria-hidden="true"
                            className="size-4 shrink-0 text-ink-secondary"
                          />
                          <span>{t("meals.suggest.library")}</span>
                        </Link>
                        <a
                          href={googleRecipeHref(dish.name)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(cardActionLink, "text-ink-secondary")}
                        >
                          <ExternalLink
                            aria-hidden="true"
                            className="size-4 shrink-0"
                          />
                          <span>{t("meals.suggest.google")}</span>
                        </a>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>
        </div>
      )}

      <RecipeSheet
        key={sheet.key}
        open={sheet.open}
        onOpenChange={(open) => setSheet((s) => ({ ...s, open }))}
        recipe={null}
        usedTags={tags}
        onNavigate={navigate}
        initialTab="link"
        linkImport={{ remaining: importLeft, onRemaining: setImportLeft }}
      />
    </div>
  );
}
