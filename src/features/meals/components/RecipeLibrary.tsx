"use client";

import {
  ArrowRight,
  CalendarRange,
  Check,
  ChefHat,
  ChevronDown,
  Clock,
  HeartPulse,
  ImageIcon,
  Loader2,
  Plus,
  Refrigerator,
  Search,
  SearchX,
  ShoppingBasket,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useOptimistic,
  useRef,
  useState,
  useTransition,
} from "react";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { EmptyState } from "@/components/shared/EmptyState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { normalizeRecipeText, type RecipeRecord } from "@/features/meals/logic";
import {
  RECIPE_NAME_MAX,
  recipeListHref,
  type RecipeView,
} from "@/features/meals/schema";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import {
  RecipeFilterSheet,
  type RecipeFilterSelection,
} from "./RecipeFilterSheet";
import { RecipeSheet } from "./RecipeSheet";
import { useSheetNavigate } from "./useSheetNavigate";

const SEARCH_DELAY_MS = 300;

function RecipeThumb({
  imageId,
  name,
}: {
  imageId: string | null;
  name: string;
}) {
  const [failed, setFailed] = useState(false);
  if (!imageId || failed) {
    return (
      <div
        aria-hidden="true"
        className="flex size-[72px] shrink-0 items-center justify-center rounded-control bg-surface-subtle text-ink-secondary sm:size-[88px]"
      >
        <ImageIcon className="size-5" strokeWidth={1.75} />
      </div>
    );
  }
  return (
    <div className="size-[72px] shrink-0 overflow-hidden rounded-control bg-surface-subtle sm:size-[88px]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/api/meals/images/${imageId}?size=thumb`}
        alt={t("meals.library.thumbnailAlt").replace("{name}", name)}
        loading="lazy"
        onError={() => setFailed(true)}
        className="size-full object-cover"
      />
    </div>
  );
}

/** "60 phút (đứng bếp 20)"; thiếu cả hai thì rỗng. */
export function recipeTimeText(recipe: RecipeRecord): string {
  const { totalMinutes, activeMinutes } = recipe;
  return [
    totalMinutes
      ? t("meals.totalMinutes").replace("{n}", String(totalMinutes))
      : null,
    activeMinutes
      ? t(totalMinutes ? "meals.activeIn" : "meals.activeOnly").replace(
          "{n}",
          String(activeMinutes),
        )
      : null,
  ]
    .filter(Boolean)
    .join(" ");
}

/** "Món mặn · 4 suất · 60 phút (đứng bếp 20) · Vừa". */
function summary(recipe: RecipeRecord): string {
  return [
    t(`meals.dishTypes.${recipe.dishType}` as const),
    t("meals.servingsShort").replace("{n}", String(recipe.servings)),
    recipeTimeText(recipe),
    t(`meals.efforts.${recipe.effort}` as const),
  ]
    .filter(Boolean)
    .join(" · ");
}

type Props = {
  items: RecipeRecord[];
  hasMore: boolean;
  tags: string[];
  view: RecipeView;
  /** Số lượt lấy từ link còn lại. */
  importRemaining: number;
};

/** Thư viện Công thức dùng chung ở /meals: tìm, lọc, xem thêm. */
export function RecipeLibrary({
  items,
  hasMore,
  tags,
  view,
  importRemaining,
}: Props) {
  const router = useRouter();
  const [loading, startTransition] = useTransition();
  const [query, setQuery] = useState(view.q);
  /** Bộ lọc vừa chọn, kể cả khi máy chủ chưa trả về: bấm nhanh hai chip không mất cái trước. */
  const [next, setNext] = useOptimistic(view);
  /** `?q` do chính ô tìm gửi đi, và `?q` đã thấy: URL đổi từ nơi khác thì ô tìm đổi theo. */
  const [sentQ, setSentQ] = useState(view.q);
  const [seenQ, setSeenQ] = useState(view.q);
  if (view.q !== seenQ) {
    setSeenQ(view.q);
    if (view.q !== sentQ) {
      setSentQ(view.q);
      setQuery(view.q);
    }
  }
  const [sheet, setSheet] = useState({ open: false, key: 0 });
  const [filterSheet, setFilterSheet] = useState({ open: false, key: 0 });
  const [remaining, setRemaining] = useState(importRemaining);
  const [seenRemaining, setSeenRemaining] = useState(importRemaining);
  // Máy chủ gửi số mới (ví dụ sau khi lượt cũ hết hạn) thì dùng số đó.
  if (importRemaining !== seenRemaining) {
    setSeenRemaining(importRemaining);
    setRemaining(importRemaining);
  }
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const navigate = useSheetNavigate(() =>
    setSheet((s) => ({ ...s, open: false })),
  );
  const filtered = Boolean(
    view.q ||
      view.tag ||
      view.mine ||
      view.types.length > 0 ||
      view.efforts.length > 0 ||
      view.keeps.length > 0,
  );
  const activeFilterCount =
    next.types.length + next.efforts.length + next.keeps.length;

  useEffect(() => () => clearTimeout(timer.current), []);

  function go(patch: Partial<RecipeView>) {
    clearTimeout(timer.current);
    const target = {
      ...next,
      q: normalizeRecipeText(query),
      page: 1,
      ...patch,
    };
    setSentQ(target.q);
    startTransition(() => {
      setNext(target);
      router.replace(recipeListHref(target), { scroll: false });
    });
  }

  /** Đóng bảng Bộ lọc (để Sheet hoàn tất history.back()) rồi mới cập nhật URL lọc. */
  function applyFilters(selection: RecipeFilterSelection) {
    window.addEventListener(
      "popstate",
      () => setTimeout(() => go(selection), 0),
      { once: true },
    );
    setFilterSheet((s) => ({ ...s, open: false }));
  }

  function search(value: string) {
    setQuery(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => go({ q: normalizeRecipeText(value) }),
      SEARCH_DELAY_MS,
    );
  }

  function clear() {
    setQuery("");
    go({
      q: "",
      tag: "",
      mine: false,
      types: [],
      efforts: [],
      keeps: [],
    });
  }

  const addButton = (
    <Button
      type="button"
      requiresOnline
      onClick={() => setSheet((s) => ({ open: true, key: s.key + 1 }))}
      className="cursor-pointer shrink-0 px-[clamp(0.75rem,calc(32px-1rem),1.25rem)] text-[0.9375rem]"
    >
      <Plus aria-hidden="true" strokeWidth={2} />
      <span>{t("meals.add")}</span>
    </Button>
  );

  const chip = "h-control px-4 text-[0.9375rem] whitespace-nowrap before:inset-0";
  // Thẻ đang lọc luôn có chip để bỏ được, kể cả khi không nằm trong 20 thẻ đầu.
  const sameTag = (a: string, b: string) =>
    a.toLocaleLowerCase("vi-VN") === b.toLocaleLowerCase("vi-VN");
  const chipTags =
    view.tag && !tags.some((tag) => sameTag(tag, view.tag))
      ? [view.tag, ...tags]
      : tags;
  const isEmptyLibrary = items.length === 0 && !filtered;

  const shortcuts = [
    {
      href: "/meals/plan",
      label: t("meals.plan.entry"),
      sub: t("meals.shortcuts.planSub"),
      icon: CalendarRange,
      tone: "bg-card-green text-ink-green",
    },
    {
      href: "/meals/shopping",
      label: t("meals.shopping.entry"),
      sub: t("meals.shortcuts.shoppingSub"),
      icon: ShoppingBasket,
      tone: "bg-card-orange text-ink-orange",
    },
    {
      href: "/meals/room",
      label: t("meals.room.openRoom"),
      sub: t("meals.shortcuts.roomSub"),
      icon: Users,
      tone: "bg-card-purple text-ink-purple",
    },
    {
      href: "/meals/health",
      label: t("meals.health.entry"),
      sub: t("meals.shortcuts.healthSub"),
      icon: HeartPulse,
      tone: "bg-card-pink text-ink-pink",
    },
    {
      href: "/meals/suggest",
      label: t("meals.suggest.entry"),
      sub: t("meals.shortcuts.suggestSub"),
      icon: Sparkles,
      tone: "bg-card-blue text-ink-blue",
    },
  ];

  return (
    <div className="RecipeLibrary flex w-full flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
            {t("meals.title")}
          </h1>
          <p className="mt-0.5 text-meta text-ink-secondary">
            {t("meals.subtitle")}
          </p>
        </div>
        {isEmptyLibrary ? null : addButton}
      </header>

      <section
        aria-label={t("meals.shortcutsLabel")}
        className="grid grid-cols-2 items-stretch gap-3 sm:grid-cols-3 lg:grid-cols-5"
      >
        {shortcuts.map((item, idx) => {
          const Icon = item.icon;
          const isLast = idx === shortcuts.length - 1;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-control min-w-0 items-center justify-between gap-3 rounded-card border border-hairline bg-surface-base p-3.5 transition-colors hover:border-accent lg:flex-col lg:items-start lg:justify-between lg:p-4",
                isLast && "col-span-2 sm:col-span-1",
                FOCUS_RING_OFFSET,
              )}
            >
              <div className="flex w-full min-w-0 items-center gap-3 lg:flex-col lg:items-start">
                <span
                  className={cn(
                    "inline-flex size-9 shrink-0 items-center justify-center rounded-control",
                    item.tone,
                  )}
                >
                  <Icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                </span>
                <div className="w-full min-w-0">
                  <p className="truncate text-[0.9375rem] font-semibold text-ink-primary">
                    {item.label}
                  </p>
                  <p className="truncate text-meta text-ink-secondary">
                    {item.sub}
                  </p>
                </div>
              </div>
              {isLast ? (
                <ArrowRight
                  aria-hidden="true"
                  className="size-5 shrink-0 text-ink-secondary sm:hidden"
                  strokeWidth={1.75}
                />
              ) : null}
            </Link>
          );
        })}
      </section>

      {isEmptyLibrary ? (
        <EmptyState
          icon={ChefHat}
          title={t("meals.emptyTitle")}
          message={t("meals.emptyMessage")}
          titleAs="h2"
          action={addButton}
        />
      ) : (
        <>
          <section
            aria-label={t("meals.filtersLabel")}
            className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4"
          >
            <div className="flex items-center gap-2">
              <form
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  go({});
                }}
                className="relative min-w-0 flex-1"
              >
                <Label htmlFor="recipe-search" className="sr-only">
                  {t("meals.searchLabel")}
                </Label>
                <Search
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-secondary"
                  strokeWidth={1.75}
                />
                <Input
                  id="recipe-search"
                  type="search"
                  value={query}
                  maxLength={RECIPE_NAME_MAX}
                  autoComplete="off"
                  placeholder={t("meals.searchPlaceholder")}
                  onChange={(e) => search(e.target.value)}
                  className="min-h-control bg-surface-subtle pl-11"
                />
              </form>

              <Button
                type="button"
                variant="outline"
                aria-label={
                  activeFilterCount > 0
                    ? t("meals.filter.buttonActiveLabel").replace(
                        "{n}",
                        String(activeFilterCount),
                      )
                    : t("meals.filter.button")
                }
                onClick={() =>
                  setFilterSheet((s) => ({ open: true, key: s.key + 1 }))
                }
                className="min-h-control shrink-0 cursor-pointer px-3 sm:px-4"
              >
                <SlidersHorizontal aria-hidden="true" strokeWidth={1.75} />
                <span className="hidden sm:inline">
                  {t("meals.filter.button")}
                </span>
                {activeFilterCount > 0 ? (
                  <span className="inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-accent px-1.5 text-xs font-semibold tabular-nums text-on-accent">
                    {activeFilterCount}
                  </span>
                ) : null}
              </Button>
            </div>

            <ChipRow label={t("meals.filtersLabel")}>
              <Chip
                selected={!next.mine && !next.tag}
                onSelect={() => go({ mine: false, tag: "" })}
                className={chip}
              >
                {!next.mine && !next.tag ? (
                  <Check
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                    strokeWidth={2.25}
                  />
                ) : null}
                <span>{t("meals.all")}</span>
              </Chip>
              <Chip
                selected={next.mine}
                onSelect={() => go({ mine: !next.mine })}
                className={chip}
              >
                {next.mine ? (
                  <Check
                    aria-hidden="true"
                    className="size-3.5 shrink-0"
                    strokeWidth={2.25}
                  />
                ) : null}
                <span>{t("meals.mine")}</span>
              </Chip>
              {chipTags.map((tag) => {
                const selected = sameTag(tag, next.tag);
                return (
                  <Chip
                    key={tag}
                    selected={selected}
                    onSelect={() => go({ tag: selected ? "" : tag })}
                    className={chip}
                  >
                    {selected ? (
                      <Check
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                        strokeWidth={2.25}
                      />
                    ) : null}
                    <span>{tag}</span>
                  </Chip>
                );
              })}
            </ChipRow>

            {activeFilterCount > 0 ? (
              <div
                role="group"
                aria-label={t("meals.filter.appliedGroupLabel")}
                className="flex flex-wrap items-center gap-2"
              >
                {next.types.map((item) => {
                  const label = t(`meals.dishTypes.${item}` as const);
                  return (
                    <button
                      key={`type:${item}`}
                      type="button"
                      aria-label={t("meals.filter.removeChip").replace(
                        "{label}",
                        label,
                      )}
                      onClick={() =>
                        go({
                          types: next.types.filter((x) => x !== item),
                        })
                      }
                      className={cn(
                        "inline-flex min-h-control shrink-0 cursor-pointer items-center gap-1.5 rounded-pill bg-card-green px-3.5 text-sm whitespace-nowrap text-ink-primary transition-opacity hover:opacity-85",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      <span>{label}</span>
                      <X
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                        strokeWidth={2}
                      />
                    </button>
                  );
                })}
                {next.efforts.map((item) => {
                  const label = t(`meals.efforts.${item}` as const);
                  return (
                    <button
                      key={`effort:${item}`}
                      type="button"
                      aria-label={t("meals.filter.removeChip").replace(
                        "{label}",
                        label,
                      )}
                      onClick={() =>
                        go({
                          efforts: next.efforts.filter((x) => x !== item),
                        })
                      }
                      className={cn(
                        "inline-flex min-h-control shrink-0 cursor-pointer items-center gap-1.5 rounded-pill bg-card-green px-3.5 text-sm whitespace-nowrap text-ink-primary transition-opacity hover:opacity-85",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      <span>{label}</span>
                      <X
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                        strokeWidth={2}
                      />
                    </button>
                  );
                })}
                {next.keeps.map((item) => {
                  const label = t(`meals.keeps.${item}` as const);
                  return (
                    <button
                      key={`keeps:${item}`}
                      type="button"
                      aria-label={t("meals.filter.removeChip").replace(
                        "{label}",
                        label,
                      )}
                      onClick={() =>
                        go({
                          keeps: next.keeps.filter((x) => x !== item),
                        })
                      }
                      className={cn(
                        "inline-flex min-h-control shrink-0 cursor-pointer items-center gap-1.5 rounded-pill bg-card-green px-3.5 text-sm whitespace-nowrap text-ink-primary transition-opacity hover:opacity-85",
                        FOCUS_RING_OFFSET,
                      )}
                    >
                      <span>{label}</span>
                      <X
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                        strokeWidth={2}
                      />
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => go({ types: [], efforts: [], keeps: [] })}
                  className={cn(
                    "inline-flex min-h-control shrink-0 cursor-pointer items-center rounded-control px-1.5 text-sm font-semibold whitespace-nowrap text-accent underline underline-offset-3",
                    FOCUS_RING_OFFSET,
                  )}
                >
                  {t("meals.filter.clearGroups")}
                </button>
              </div>
            ) : null}
          </section>

          <section
            aria-labelledby="recipe-list-heading"
            aria-live="polite"
            aria-busy={loading || undefined}
            className="flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2
                id="recipe-list-heading"
                className="text-title text-ink-primary"
              >
                {t("meals.listTitle")}
              </h2>
              <span className="text-meta tabular-nums text-ink-secondary">
                {loading
                  ? t("meals.filter.loading")
                  : t("meals.listCount").replace("{n}", String(items.length))}
              </span>
            </div>

            {items.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title={t("meals.noResultTitle")}
                message={t("meals.noResultMessage")}
                titleAs="h2"
                action={
                  <Button type="button" variant="outline" onClick={clear}>
                    {t("meals.clearFilters")}
                  </Button>
                }
              />
            ) : (
              <ul
                className={cn(
                  "grid grid-cols-1 items-stretch gap-3 transition-opacity md:grid-cols-2",
                  loading && "opacity-55",
                )}
              >
                {items.map((recipe) => {
                  const KeepsIcon =
                    recipe.keeps === "keeps" ? Refrigerator : Clock;
                  return (
                    <li key={recipe.id} className="min-w-0">
                      <Link
                        href={`/meals/recipes/${recipe.id}`}
                        className={cn(
                          "flex h-full items-center gap-3.5 rounded-card border border-hairline bg-surface-base p-3.5 transition-colors hover:border-accent md:p-4",
                          FOCUS_RING_OFFSET,
                        )}
                      >
                        <RecipeThumb
                          imageId={recipe.thumbnailImageId}
                          name={recipe.name}
                        />
                        <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-base font-semibold wrap-anywhere text-ink-primary">
                                {recipe.name}
                              </h3>
                              {recipe.isMine ? (
                                <Badge className="shrink-0 bg-card-green text-ink-green">
                                  {t("meals.mine")}
                                </Badge>
                              ) : null}
                            </div>
                            <p className="text-meta tabular-nums text-ink-secondary">
                              {summary(recipe)}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge className="inline-flex items-center gap-1 bg-surface-subtle text-ink-secondary">
                              <KeepsIcon
                                aria-hidden="true"
                                className="size-3.5 shrink-0"
                                strokeWidth={1.75}
                              />
                              {t(`meals.keeps.${recipe.keeps}` as const)}
                            </Badge>
                            {recipe.tags.map((tag) => (
                              <Badge
                                key={tag}
                                className="max-w-full bg-surface-subtle whitespace-normal wrap-anywhere text-ink-secondary"
                              >
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}

            {hasMore ? (
              <div className="flex justify-center pt-1">
                <Button
                  type="button"
                  variant="outline"
                  disabled={loading}
                  onClick={() => go({ page: view.page + 1 })}
                  className="cursor-pointer"
                >
                  {loading ? (
                    <Loader2
                      aria-hidden="true"
                      className="size-4 animate-spin motion-reduce:animate-none"
                    />
                  ) : null}
                  <span>{t("meals.loadMore")}</span>
                  {!loading ? (
                    <ChevronDown aria-hidden="true" className="size-4" />
                  ) : null}
                </Button>
              </div>
            ) : null}
          </section>
        </>
      )}

      <RecipeFilterSheet
        key={`filter-${filterSheet.key}`}
        open={filterSheet.open}
        onOpenChange={(open) => setFilterSheet((s) => ({ ...s, open }))}
        value={{
          types: next.types,
          efforts: next.efforts,
          keeps: next.keeps,
        }}
        onApply={applyFilters}
      />

      <RecipeSheet
        key={`recipe-${sheet.key}`}
        open={sheet.open}
        onOpenChange={(open) => setSheet((s) => ({ ...s, open }))}
        recipe={null}
        usedTags={tags}
        onNavigate={navigate}
        linkImport={{ remaining, onRemaining: setRemaining }}
      />
    </div>
  );
}
