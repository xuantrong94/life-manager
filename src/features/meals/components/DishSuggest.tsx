"use client";

import { ChefHat, CircleAlert, Search, SearchX, Sparkles } from "lucide-react";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
} from "react";
import { EmptyState } from "@/components/shared/EmptyState";
import { Chip } from "@/components/shared/Chip";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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

/** Trang hỏi AI gợi ý tên món (Story 5.10, FR-46): chọn mục tiêu, nhập nguyên liệu, nhận tối đa 6 tên món. */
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
      <Button type="button" onClick={openSheet}>
        {t("meals.suggest.pasteLink")}
      </Button>
      <Button asChild variant="outline">
        <Link href="/meals">{t("meals.suggest.manual")}</Link>
      </Button>
    </div>
  );

  return (
    <div className="DishSuggest mx-auto flex w-full max-w-[640px] flex-col gap-3">
      <div>
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("meals.suggest.title")}
        </h1>
        <p className="text-sm text-ink-secondary">{t("meals.suggest.intro")}</p>
      </div>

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
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            ask();
          }}
          className="flex flex-col gap-3"
        >
          <fieldset className="flex flex-col gap-1.5">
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
                  className="h-11 px-4 text-[0.9375rem] before:inset-0"
                >
                  {goals.includes(goal) ? (
                    <span aria-hidden="true">✓</span>
                  ) : null}
                  {t(`meals.suggest.goals.${goal}`)}
                </Chip>
              ))}
            </div>
            {needInput ? (
              <p className="text-sm text-danger">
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

          <div className="rounded-lg border border-hairline bg-surface-subtle p-3 text-sm">
            <p className="font-medium text-ink-primary">
              {t("meals.suggest.sentTitle")}
            </p>
            <p className="text-ink-secondary">{t("meals.suggest.sentBody")}</p>
            <p className="mt-1 text-ink-secondary">
              {t("meals.suggest.remaining").replace("{n}", String(remaining))}
            </p>
          </div>

          <Button
            type="submit"
            requiresOnline
            disabled={pending}
            aria-busy={pending}
            className="w-full"
          >
            <Sparkles aria-hidden="true" />
            {pending ? t("meals.suggest.asking") : t("meals.suggest.submit")}
          </Button>
        </form>
      )}

      <div aria-live="polite" className="flex flex-col gap-3">
        {pending ? (
          <p className="sr-only">{t("meals.suggest.asking")}</p>
        ) : null}
        {phase.name === "error" && !pending ? (
          <FormErrorSummary
            title={t("meals.suggest.errorTitle")}
            message={phase.message}
          >
            <div className="mt-2 flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={ask}>
                {t("meals.suggest.retry")}
              </Button>
              <Button type="button" variant="outline" onClick={openSheet}>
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
          <section className="flex flex-col gap-2.5">
            <h2
              ref={resultRef}
              tabIndex={-1}
              className="text-lg font-semibold text-ink-primary outline-none"
            >
              {t("meals.suggest.resultTitle")}
            </h2>
            <p className="text-sm text-ink-secondary">
              {t("meals.suggest.disclaimer")}
            </p>
            <ul className="flex flex-col gap-2.5">
              {phase.dishes.map((dish) => (
                <li
                  key={dish.name}
                  className="flex flex-col gap-2 rounded-card border border-hairline bg-surface-base p-3.5"
                >
                  <h3 className="flex items-center gap-2 text-base font-semibold text-ink-primary">
                    <ChefHat
                      aria-hidden="true"
                      className="size-4 shrink-0 text-ink-secondary"
                    />
                    {dish.name}
                  </h3>
                  <p className="text-sm text-ink-primary">{dish.reason}</p>
                  {dish.ingredients.length ? (
                    <p className="text-sm text-ink-secondary">
                      {t("meals.suggest.mainIngredients")}:{" "}
                      {dish.ingredients.join(", ")}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <Button type="button" onClick={openSheet}>
                      {t("meals.suggest.pasteLink")}
                    </Button>
                    <Button asChild variant="outline">
                      <a
                        href={googleRecipeHref(dish.name)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Search aria-hidden="true" />
                        {t("meals.suggest.google")}
                      </a>
                    </Button>
                    <Button asChild variant="outline">
                      <Link
                        href={recipeListHref({
                          q: normalizeRecipeText(dish.name),
                        })}
                      >
                        {t("meals.suggest.library")}
                      </Link>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>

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
