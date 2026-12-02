"use client";

import {
  Plus,
  X,
  Wheat,
  Beef,
  Soup,
  Salad,
  CookingPot,
  Cookie,
  Zap,
  Clock,
  ChefHat,
  Package,
  Utensils,
  Carrot,
  Sprout,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { Sheet } from "@/components/shared/Sheet";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  createRecipeAction,
  updateRecipeAction,
} from "@/features/meals/actions";
import {
  defaultKeeps,
  DISH_TYPES,
  type DishType,
  type Effort,
  EFFORTS,
  INGREDIENT_KINDS,
  type IngredientKind,
  isSeasoningName,
  KEEPS,
  type Keeps,
  normalizeRecipeText,
  parseQuantity,
  type RecipeIngredient,
  type RecipeRecord,
} from "@/features/meals/logic";
import {
  findNutritionFood,
  INGREDIENT_GRAMS_MAX,
} from "@/features/meals/calories";
import {
  RECIPE_INGREDIENTS_MAX,
  RECIPE_TAGS_MAX,
  recipeSchema,
} from "@/features/meals/schema";
import { segmentStateClass } from "@/lib/active-style";
import { SegmentedField } from "@/components/shared/Segmented";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { canAdjustCalories, IngredientCalorie } from "./IngredientCalorie";
import {
  type ImportedRecipe,
  RecipeImportFooter,
  RecipeImportPanel,
  useRecipeImport,
} from "./RecipeImportPanel";

const DISH_ICONS: Record<DishType, LucideIcon> = {
  starch: Wheat,
  savory: Beef,
  soup: Soup,
  vegetable: Salad,
  one_bowl: CookingPot,
  snack: Cookie,
};

const EFFORT_ICONS: Record<Effort, LucideIcon> = {
  quick: Zap,
  medium: Clock,
  elaborate: ChefHat,
};

const KEEPS_ICONS: Record<Keeps, LucideIcon> = {
  keeps: Package,
  eat_fresh: Utensils,
};

const INGREDIENT_ICONS: Record<IngredientKind, LucideIcon> = {
  main: Carrot,
  seasoning: Sprout,
};

const UNIT_SUGGESTIONS = [
  "g",
  "kg",
  "ml",
  "lít",
  "quả",
  "củ",
  "bó",
  "muỗng canh",
  "muỗng cà phê",
  "chén",
];

type IngredientRow = {
  key: number;
  name: string;
  qty: string;
  unit: string;
  toTaste: boolean;
  kind: IngredientKind;
  /** Mục dinh dưỡng người tạo chọn; 0 là không tính; bỏ trống là tự nhận. */
  foodId?: number;
  /** Gam người tạo nhập cho cả dòng, giữ dạng chữ đang gõ. */
  grams: string;
  /** Người dùng đã tự chọn loại thì không gợi ý đè nữa. */
  kindTouched: boolean;
  /** Dòng lấy từ link mà app không tách được số lượng. */
  flagged?: boolean;
};

type Form = {
  name: string;
  servings: string;
  dishType: DishType | null;
  ingredients: IngredientRow[];
  steps: string;
  totalMinutes: string;
  activeMinutes: string;
  effort: Effort;
  keeps: Keeps;
  keepsTouched: boolean;
  tags: string[];
  tagDraft: string;
  sourceUrl: string;
};

const emptyRow = (key: number): IngredientRow => ({
  key,
  name: "",
  qty: "",
  unit: "",
  toTaste: false,
  kind: "main",
  grams: "",
  kindTouched: false,
});

function initialForm(recipe: RecipeRecord | null, copy: boolean): Form {
  if (!recipe) {
    return {
      name: "",
      servings: "",
      dishType: null,
      ingredients: [emptyRow(0)],
      steps: "",
      totalMinutes: "",
      activeMinutes: "",
      effort: "medium",
      keeps: "keeps",
      keepsTouched: false,
      tags: [],
      tagDraft: "",
      sourceUrl: "",
    };
  }
  return {
    name: recipe.name,
    servings: String(recipe.servings),
    dishType: recipe.dishType,
    ingredients: recipe.ingredients.map((item, key) => ({
      key,
      name: item.name,
      qty: item.qty === null ? "" : String(item.qty).replace(".", ","),
      unit: item.unit,
      toTaste: item.toTaste,
      kind: item.kind,
      // Mục không còn trong bảng thì quay về tự nhận, để vẫn lưu được.
      foodId:
        item.foodId === 0 || findNutritionFood(item.foodId ?? 0)
          ? item.foodId
          : undefined,
      grams:
        item.grams === undefined ? "" : String(item.grams).replace(".", ","),
      kindTouched: true,
    })),
    steps: recipe.steps,
    totalMinutes: recipe.totalMinutes?.toString() ?? "",
    activeMinutes: recipe.activeMinutes?.toString() ?? "",
    effort: recipe.effort,
    keeps: recipe.keeps,
    keepsTouched: true,
    tags: recipe.tags,
    tagDraft: "",
    // Bản sao không mang link nguồn.
    sourceUrl: copy ? "" : (recipe.sourceUrl ?? ""),
  };
}

/** Biểu mẫu điền từ bản nháp lấy ở link; loại món luôn để người dùng chọn. */
function formFromDraft({ draft, sourceUrl }: ImportedRecipe): Form {
  return {
    ...initialForm(null, false),
    name: draft.name,
    servings: draft.servings?.toString() ?? "",
    ingredients: draft.ingredients.map((item, key) => ({
      key,
      name: item.name,
      qty: item.qty === null ? "" : String(item.qty).replace(".", ","),
      unit: item.unit,
      toTaste: item.toTaste,
      kind: isSeasoningName(item.name) ? "seasoning" : "main",
      grams: "",
      kindTouched: false,
      flagged: item.unparsed,
    })),
    steps: draft.steps,
    totalMinutes: draft.totalMinutes?.toString() ?? "",
    sourceUrl,
  };
}

/** Dòng được đánh dấu còn thiếu số hoặc đơn vị. */
const needsCheck = (row: IngredientRow) =>
  Boolean(row.flagged) && !row.toTaste && (!row.qty.trim() || !row.unit.trim());

/** Ô số nguyên: trống là null, gõ sai là NaN để schema báo lỗi. */
const minutesValue = (v: string) =>
  v.trim() === "" ? null : /^\d+$/.test(v.trim()) ? Number(v) : Number.NaN;

/** Dòng đang nhập ở dạng để tính calo; số gam chưa đọc được thì coi như chưa nhập. */
function calorieItem(row: IngredientRow): RecipeIngredient {
  const grams = parseQuantity(row.grams);
  return {
    name: row.name,
    qty: row.toTaste ? null : parseQuantity(row.qty) || null,
    unit: row.unit,
    toTaste: row.toTaste,
    kind: row.kind,
    ...(row.foodId === undefined ? {} : { foodId: row.foodId }),
    ...(grams > 0 && grams <= INGREDIENT_GRAMS_MAX ? { grams } : {}),
  };
}

function ingredientPayload(row: IngredientRow) {
  const item = calorieItem(row);
  delete item.grams;
  // Chỉ gửi gam khi ô nhập đang hiện; gõ sai thì gửi NaN để schema báo lỗi.
  const typed =
    row.foodId !== 0 && row.grams.trim() !== "" && canAdjustCalories(item);
  return {
    ...item,
    qty: row.toTaste ? null : parseQuantity(row.qty) || 0,
    ...(typed ? { grams: parseQuantity(row.grams) } : {}),
  };
}

function payload(form: Form) {
  const draft = normalizeRecipeText(form.tagDraft);
  return {
    name: form.name,
    servings: /^\d+$/.test(form.servings.trim())
      ? Number(form.servings)
      : Number.NaN,
    dishType: form.dishType,
    ingredients: form.ingredients.map(ingredientPayload),
    steps: form.steps,
    totalMinutes: minutesValue(form.totalMinutes),
    activeMinutes: minutesValue(form.activeMinutes),
    effort: form.effort,
    keeps: form.keeps,
    tags: draft ? [...form.tags, draft] : form.tags,
    sourceUrl: form.sourceUrl,
  };
}

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** null: thêm mới. */
  recipe: RecipeRecord | null;
  /** true: `recipe` là bản gốc để tạo bản sao. */
  copy?: boolean;
  usedTags: string[];
  /** Đóng sheet rồi mới chuyển trang. */
  onNavigate: (href: string) => void;
  /** Lưu xong một công thức mới. */
  onCreated?: (id: string) => void;
  fallbackFocus?: () => HTMLElement | null;
  /** Tab mở đầu khi có `linkImport`; mặc định "manual". */
  initialTab?: "manual" | "link";
  /** Chỉ truyền khi thêm mới: bật tab "Lấy từ link". */
  linkImport?: {
    remaining: number;
    onRemaining: (remaining: number) => void;
  };
};

/** Sheet thêm, sửa, sao chép Công thức (Story 5.1). Gắn `key` mới mỗi lần mở để nạp lại dữ liệu. */
export function RecipeSheet({
  open,
  onOpenChange,
  recipe,
  copy = false,
  usedTags,
  onNavigate,
  onCreated,
  fallbackFocus,
  initialTab = "manual",
  linkImport,
}: Props) {
  const baseId = useId();
  const id = (name: string) => `${baseId}-${name}`;
  const [init] = useState(() => initialForm(recipe, copy));
  const [form, setForm] = useState(init);
  const nextKey = useRef(init.ingredients.length);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [duplicate, setDuplicate] = useState<{
    id: string;
    name: string;
  } | null>(null);
  /** id công thức đang giữ link, khi chờ đồng ý bỏ nội dung để mở nó. */
  const [leaving, setLeaving] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const summaryRef = useRef<HTMLDivElement>(null);
  const duplicateRef = useRef<HTMLDivElement>(null);
  const isEdit = Boolean(recipe) && !copy;
  const dirty = JSON.stringify(form) !== JSON.stringify(init);
  const withTabs = !recipe && Boolean(linkImport);
  const [tab, setTab] = useState<"manual" | "link">(
    !recipe && linkImport ? initialTab : "manual",
  );
  /** Có khi biểu mẫu đang chứa dữ liệu lấy từ link. */
  const [imported, setImported] = useState<{
    host: string;
    truncated: boolean;
  } | null>(null);
  /** Việc chờ người dùng đồng ý thay nội dung đang nhập. */
  const [replacing, setReplacing] = useState<{ run: () => void } | null>(null);
  const bannerRef = useRef<HTMLDivElement>(null);
  // Chỉ có link (do nút "Nhập tay" điền) thì chưa tính là nội dung đã nhập.
  const hasContent =
    JSON.stringify({ ...form, sourceUrl: "" }) !==
    JSON.stringify({ ...init, sourceUrl: "" });
  const linkState = useRecipeImport({
    onRemaining: (remaining) => linkImport?.onRemaining(remaining),
    confirmStart: (proceed) => {
      if (!hasContent) return true;
      setReplacing({ run: proceed });
      return false;
    },
    onImported: (result) => {
      const next = formFromDraft(result);
      nextKey.current = next.ingredients.length;
      setForm(next);
      setErrors({});
      setDuplicate(null);
      setImported({ host: result.host, truncated: result.draft.truncated });
      setTab("manual");
    },
  });

  useEffect(() => {
    if (imported) setTimeout(() => bannerRef.current?.focus(), 0);
  }, [imported]);

  function enterManually() {
    setForm((prev) =>
      prev.sourceUrl ? prev : { ...prev, sourceUrl: linkState.url.trim() },
    );
    setTab("manual");
    setTimeout(() => document.getElementById(id("name"))?.focus(), 0);
  }

  const missing = imported
    ? [
        form.name.trim() ? null : t("meals.import.missingName"),
        form.servings.trim() ? null : t("meals.import.missingServings"),
        form.dishType ? null : t("meals.import.missingDishType"),
        form.steps.trim() ? null : t("meals.import.missingSteps"),
        form.ingredients.some(needsCheck)
          ? t("meals.import.missingRows").replace(
              "{n}",
              String(form.ingredients.filter(needsCheck).length),
            )
          : null,
      ].filter(Boolean)
    : [];

  // Chạy sau khi dòng báo trùng đã hiện: đưa tiêu điểm về ô link và cuộn cho thấy lời báo.
  const linkId = `${baseId}-sourceUrl`;
  useEffect(() => {
    if (!duplicate) return;
    document.getElementById(linkId)?.focus({ preventScroll: true });
    duplicateRef.current?.scrollIntoView({ block: "nearest" });
  }, [duplicate, linkId]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (key === "sourceUrl") setDuplicate(null);
  };

  function setRow(key: number, patch: Partial<IngredientRow>) {
    setForm((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((row) => {
        if (row.key !== key) return row;
        const next = { ...row, ...patch };
        // Đổi tên hoặc lượng thì số gam đã nhập không còn đúng.
        if (
          (["name", "qty", "unit", "toTaste"] as const).some(
            (f) => patch[f] !== undefined && patch[f] !== row[f],
          )
        ) {
          next.grams = "";
        }
        if (patch.name !== undefined && !next.kindTouched) {
          next.kind = isSeasoningName(patch.name) ? "seasoning" : "main";
        }
        return next;
      }),
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.ingredients;
      for (const field of Object.keys(patch)) delete next[`${key}.${field}`];
      // Mọi thay đổi trên dòng đều có thể xóa hoặc ẩn ô gam.
      delete next[`${key}.grams`];
      if (patch.toTaste) {
        delete next[`${key}.qty`];
        delete next[`${key}.unit`];
      }
      return next;
    });
  }

  function addRow() {
    const key = nextKey.current++;
    set("ingredients", [...form.ingredients, emptyRow(key)]);
    setTimeout(() => document.getElementById(id(`${key}.name`))?.focus(), 0);
  }

  function removeRow(key: number) {
    set(
      "ingredients",
      form.ingredients.filter((row) => row.key !== key),
    );
    setTimeout(() => document.getElementById(id("ingredients"))?.focus(), 0);
  }

  function addTag(value: string) {
    const tag = normalizeRecipeText(value);
    if (!tag) return;
    const exists = form.tags.some(
      (x) => x.toLocaleLowerCase("vi-VN") === tag.toLocaleLowerCase("vi-VN"),
    );
    if (!exists && form.tags.length >= RECIPE_TAGS_MAX) {
      setErrors((prev) => ({ ...prev, tags: t("meals.errors.tagLimit") }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      tags: exists ? prev.tags : [...prev.tags, tag],
      tagDraft: "",
    }));
  }

  /** Lỗi theo thứ tự ô trên biểu mẫu: [khóa, thông báo trong khối tóm tắt]. */
  function summaryItems(current: Record<string, string>) {
    const rowKeys = form.ingredients.flatMap((row, i) =>
      ["name", "qty", "unit", "grams"].map((f) => ({
        key: `${row.key}.${f}`,
        n: i + 1,
      })),
    );
    const order: { key: string; n?: number }[] = [
      { key: "name" },
      { key: "servings" },
      { key: "dishType" },
      { key: "ingredients" },
      ...rowKeys,
      ...["steps", "totalMinutes", "activeMinutes", "tags", "sourceUrl"].map(
        (key) => ({ key }),
      ),
    ];
    return order.flatMap(({ key, n }) =>
      current[key]
        ? [
            {
              id: id(key),
              message: n
                ? t("meals.sheet.ingredientError")
                    .replace("{n}", String(n))
                    .replace("{message}", current[key])
                : current[key],
            },
          ]
        : [],
    );
  }

  function validate(data: ReturnType<typeof payload>) {
    const next: Record<string, string> = {};
    const parsed = recipeSchema.safeParse(data);
    for (const issue of parsed.error?.issues ?? []) {
      const [field, index, sub] = issue.path;
      const key =
        field === "ingredients" && typeof index === "number"
          ? `${form.ingredients[index].key}.${String(sub)}`
          : String(field);
      next[key] ??= issue.message;
    }
    const { totalMinutes, activeMinutes } = data;
    if (totalMinutes && activeMinutes && activeMinutes > totalMinutes) {
      next.activeMinutes ??= t("meals.errors.activeMinutes");
    }
    return next;
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = payload(form);
    const next = validate(data);
    setErrors(next);
    setDuplicate(null);
    if (Object.keys(next).length > 0) {
      setTimeout(() => summaryRef.current?.focus(), 0);
      return;
    }
    startTransition(async () => {
      let res: Awaited<ReturnType<typeof createRecipeAction>>;
      try {
        res = isEdit
          ? await updateRecipeAction({ ...data, id: recipe!.id })
          : await createRecipeAction({
              ...data,
              copiedFromId: copy ? recipe!.id : null,
            });
      } catch {
        // Mất mạng giữa chừng hoặc máy chủ lỗi: giữ sheet và dữ liệu đã nhập.
        notifyError(t("meals.toasts.saveFailed"));
        return;
      }
      if (!res.ok) {
        notifyError(res.error.message || t("meals.toasts.saveFailed"));
        return;
      }
      if (!res.data.saved) {
        setDuplicate(res.data.duplicate);
        return;
      }
      notifyInfo(t(isEdit ? "meals.toasts.saved" : "meals.toasts.added"));
      if (!isEdit && onCreated) onCreated(res.data.id);
      else onOpenChange(false);
    });
  }

  const items = summaryItems(errors);
  const errorText = (key: string) =>
    errors[key] ? (
      <p
        id={id(`${key}-error`)}
        className="mt-1.5 text-[0.8125rem] text-danger"
      >
        {errors[key]}
      </p>
    ) : null;
  const invalid = (key: string) => ({
    "aria-invalid": Boolean(errors[key]) || undefined,
    "aria-describedby": errors[key] ? id(`${key}-error`) : undefined,
  });

  function field(
    key: string,
    label: string,
    value: string,
    onChange: (v: string) => void,
    extra?: React.ComponentProps<typeof Input>,
  ) {
    return (
      <div className="min-w-0">
        <Label htmlFor={id(key)} className="mb-1.5 block">
          {label}
        </Label>
        <Input
          id={id(key)}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete="off"
          {...invalid(key)}
          {...extra}
        />
        {errorText(key)}
      </div>
    );
  }

  function choiceGroup<T extends string>(
    key: string,
    label: string,
    values: readonly T[],
    selected: T | null,
    text: (v: T) => string,
    icons: Record<T, LucideIcon>,
    onSelect: (v: T) => void,
    placeholder?: string,
  ) {
    return (
      <div>
        <span className="mb-1.5 block text-sm font-medium text-ink-primary">
          {label}
        </span>
        <SegmentedField
          id={id(key)}
          label={label}
          placeholder={placeholder}
          invalid={Boolean(errors[key])}
          describedBy={errors[key] ? id(`${key}-error`) : undefined}
          value={selected}
          onChange={onSelect}
          options={values.map((value) => {
            const Icon: LucideIcon = icons[value];
            return {
              value,
              label: text(value),
              icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
            };
          })}
        />
        {errorText(key)}
      </div>
    );
  }

  const unusedTags = usedTags.filter(
    (tag) =>
      !form.tags.some(
        (x) => x.toLocaleLowerCase("vi-VN") === tag.toLocaleLowerCase("vi-VN"),
      ),
  );

  return (
    <>
      <Sheet
        className="RecipeSheet"
        open={open}
        onOpenChange={onOpenChange}
        title={t(
          copy
            ? "meals.sheet.copyTitle"
            : recipe
              ? "meals.sheet.editTitle"
              : "meals.sheet.addTitle",
        )}
        dirty={dirty}
        onDiscard={() => {
          setForm(init);
          setErrors({});
          setDuplicate(null);
          setImported(null);
          setTab("manual");
          linkState.reset();
        }}
        fallbackFocus={fallbackFocus}
        footer={
          withTabs && tab === "link" ? (
            <RecipeImportFooter
              state={linkState}
              formId={id("import")}
              onManual={enterManually}
              onOpenExisting={(existingId) => {
                if (dirty) setLeaving(existingId);
                else onNavigate(`/meals/recipes/${existingId}`);
              }}
            />
          ) : (
            <Button
              type="submit"
              form={id("form")}
              requiresOnline
              disabled={pending}
              className="w-full cursor-pointer"
            >
              {pending ? t("meals.sheet.saving") : t("common.save")}
            </Button>
          )
        }
      >
        <Tabs
          value={withTabs ? tab : "manual"}
          onValueChange={(v) => setTab(v as "manual" | "link")}
        >
          {withTabs ? (
            <TabsList
              aria-label={t("meals.import.tabsLabel")}
              className="mx-4 mt-2"
            >
              {(["manual", "link"] as const).map((value) => (
                <TabsTrigger
                  key={value}
                  value={value}
                  disabled={linkState.pending && value !== tab}
                  className={segmentStateClass(tab === value)}
                >
                  {t(`meals.import.${value}Tab` as const)}
                </TabsTrigger>
              ))}
            </TabsList>
          ) : null}
          {withTabs ? (
            <TabsContent value="link" forceMount>
              <RecipeImportPanel
                state={linkState}
                remaining={linkImport!.remaining}
                formId={id("import")}
              />
            </TabsContent>
          ) : null}
          <TabsContent value="manual" forceMount>
            <form
              id={id("form")}
              onSubmit={handleSubmit}
              noValidate
              className="flex flex-col gap-3 px-4 py-2"
            >
              {items.length > 0 ? (
                <FormErrorSummary
                  ref={summaryRef}
                  title={t("auth.errors.summaryTitle").replace(
                    "{n}",
                    String(items.length),
                  )}
                  items={items}
                />
              ) : null}
              {imported ? (
                <div
                  ref={bannerRef}
                  tabIndex={-1}
                  role="status"
                  className="rounded-lg border border-hairline bg-surface-subtle px-3 py-2 text-[0.8125rem] wrap-anywhere text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <strong>
                    {t("meals.import.filledTitle").replace(
                      "{host}",
                      imported.host,
                    )}
                  </strong>{" "}
                  {t("meals.import.filledText")}
                  {missing.length > 0
                    ? ` ${t("meals.import.missing").replace("{list}", missing.join(", "))}`
                    : ""}
                  {imported.truncated ? ` ${t("meals.import.truncated")}` : ""}
                </div>
              ) : null}
              <p className="text-[0.8125rem] text-ink-secondary">
                {t("meals.sheet.shared")}
              </p>
              {field(
                "name",
                t("meals.sheet.name"),
                form.name,
                (v) => set("name", v),
                { type: "text", ...{ "data-autofocus": true } },
              )}
              {field(
                "servings",
                t("meals.sheet.servings"),
                form.servings,
                (v) => set("servings", v),
                { inputMode: "numeric" },
              )}
              {choiceGroup(
                "dishType",
                t("meals.sheet.dishType"),
                DISH_TYPES,
                form.dishType,
                (v) => t(`meals.dishTypes.${v}` as const),
                DISH_ICONS,
                (v) => {
                  set("dishType", v);
                  if (!form.keepsTouched) set("keeps", defaultKeeps(v));
                },
                t("meals.sheet.dishTypePlaceholder"),
              )}

              <h3 className="mt-1 text-lg font-semibold text-ink-primary">
                {t("meals.sheet.ingredients")}
              </h3>
              {form.ingredients.map((row, index) => (
                <fieldset
                  key={row.key}
                  className="flex min-w-0 flex-col gap-2 rounded-card border border-hairline p-2.5"
                >
                  <legend className="sr-only">
                    {t("meals.sheet.ingredientGroup").replace(
                      "{n}",
                      String(index + 1),
                    )}
                  </legend>
                  <div className="flex items-start gap-1">
                    <div className="min-w-0 flex-1">
                      {field(
                        `${row.key}.name`,
                        t("meals.sheet.ingredientName"),
                        row.name,
                        (v) => setRow(row.key, { name: v }),
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label={t("meals.sheet.removeIngredient").replace(
                        "{n}",
                        String(index + 1),
                      )}
                      onClick={() => removeRow(row.key)}
                      className="mt-7 grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary outline-none hover:text-ink-primary focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      <X
                        aria-hidden="true"
                        className="size-5"
                        strokeWidth={1.75}
                      />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <div className="min-w-[6rem] flex-1">
                      {field(
                        `${row.key}.qty`,
                        t("meals.sheet.quantity"),
                        row.toTaste ? "" : row.qty,
                        (v) => setRow(row.key, { qty: v }),
                        {
                          inputMode: "decimal",
                          disabled: row.toTaste,
                          ...(needsCheck(row) && !row.qty.trim()
                            ? { "aria-invalid": true }
                            : {}),
                        },
                      )}
                    </div>
                    <div className="min-w-[6rem] flex-1">
                      {field(
                        `${row.key}.unit`,
                        t("meals.sheet.unit"),
                        row.toTaste ? "" : row.unit,
                        (v) => setRow(row.key, { unit: v }),
                        {
                          list: id("units"),
                          disabled: row.toTaste,
                          ...(needsCheck(row) && !row.unit.trim()
                            ? { "aria-invalid": true }
                            : {}),
                        },
                      )}
                    </div>
                  </div>
                  {needsCheck(row) ? (
                    <p className="text-[0.8125rem] text-danger">
                      {t("meals.import.flagged")}
                    </p>
                  ) : null}
                  <label className="flex min-h-11 cursor-pointer items-center gap-2 self-start text-[0.9375rem] text-ink-primary">
                    <input
                      type="checkbox"
                      checked={row.toTaste}
                      onChange={(e) =>
                        setRow(row.key, { toTaste: e.target.checked })
                      }
                      className="size-6 accent-accent"
                    />
                    {t("meals.sheet.toTaste")}
                  </label>
                  <SegmentedField
                    label={t("meals.sheet.kind")}
                    value={row.kind}
                    onChange={(kind) =>
                      setRow(row.key, { kind, kindTouched: true })
                    }
                    options={INGREDIENT_KINDS.map((kind) => {
                      const Icon = INGREDIENT_ICONS[kind];
                      return {
                        value: kind,
                        label: t(`meals.kinds.${kind}` as const),
                        icon: <Icon aria-hidden="true" strokeWidth={1.75} />,
                      };
                    })}
                  />
                  <IngredientCalorie
                    index={index + 1}
                    item={calorieItem(row)}
                    gramsInput={row.grams}
                    foodSelectId={id(`${row.key}.foodId`)}
                    gramsInputId={id(`${row.key}.grams`)}
                    error={errors[`${row.key}.grams`]}
                    onFood={(foodId) => setRow(row.key, { foodId })}
                    onGrams={(grams) => setRow(row.key, { grams })}
                  />
                </fieldset>
              ))}
              <datalist id={id("units")}>
                {UNIT_SUGGESTIONS.map((unit) => (
                  <option key={unit} value={unit} />
                ))}
              </datalist>
              <p className="text-[0.8125rem] text-ink-secondary">
                {t("meals.sheet.kindHint")}
              </p>
              <div>
                <Button
                  id={id("ingredients")}
                  type="button"
                  variant="outline"
                  disabled={form.ingredients.length >= RECIPE_INGREDIENTS_MAX}
                  onClick={addRow}
                  className="w-full cursor-pointer px-3 text-[0.9375rem]"
                >
                  <Plus aria-hidden="true" strokeWidth={2} />
                  <span>{t("meals.sheet.addIngredient")}</span>
                </Button>
                {errorText("ingredients")}
              </div>

              <div>
                <Label htmlFor={id("steps")} className="mb-1.5 block">
                  {t("meals.sheet.steps")}
                </Label>
                <Textarea
                  id={id("steps")}
                  value={form.steps}
                  onChange={(e) => set("steps", e.target.value)}
                  {...invalid("steps")}
                />
                {errorText("steps")}
              </div>
              <div className="flex flex-wrap gap-2">
                {(["totalMinutes", "activeMinutes"] as const).map((key) => (
                  <div key={key} className="min-w-[8rem] flex-1">
                    {field(
                      key,
                      t(`meals.sheet.${key}` as const),
                      form[key],
                      (v) => set(key, v),
                      { inputMode: "numeric" },
                    )}
                  </div>
                ))}
              </div>
              {choiceGroup(
                "effort",
                t("meals.sheet.effort"),
                EFFORTS,
                form.effort,
                (v) => t(`meals.efforts.${v}` as const),
                EFFORT_ICONS,
                (v) => set("effort", v),
              )}
              {choiceGroup(
                "keeps",
                t("meals.sheet.keeps"),
                KEEPS,
                form.keeps,
                (v) => t(`meals.keeps.${v}` as const),
                KEEPS_ICONS,
                (v) =>
                  setForm((prev) => ({
                    ...prev,
                    keeps: v,
                    keepsTouched: true,
                  })),
              )}
              <p className="-mt-1.5 text-[0.8125rem] text-ink-secondary">
                {t("meals.sheet.keepsHint")}
              </p>

              <div>
                {field(
                  "tags",
                  t("meals.sheet.tags"),
                  form.tagDraft,
                  (v) => set("tagDraft", v),
                  {
                    enterKeyHint: "done",
                    onKeyDown: (e) => {
                      if (e.key !== "Enter" || e.nativeEvent.isComposing)
                        return;
                      e.preventDefault();
                      addTag(form.tagDraft);
                    },
                  },
                )}
                {form.tags.length > 0 ? (
                  <ul className="mt-2 flex flex-wrap gap-2">
                    {form.tags.map((tag) => (
                      <li key={tag} className="max-w-full">
                        <button
                          type="button"
                          aria-label={t("meals.sheet.removeTag").replace(
                            "{tag}",
                            tag,
                          )}
                          onClick={() =>
                            set(
                              "tags",
                              form.tags.filter((x) => x !== tag),
                            )
                          }
                          className="inline-flex min-h-11 max-w-full cursor-pointer items-center gap-1 rounded-pill border border-field px-3 text-sm wrap-anywhere text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent"
                        >
                          {tag}
                          <X aria-hidden="true" className="size-4 shrink-0" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {unusedTags.length > 0 ? (
                  <>
                    <p className="mt-2 mb-1.5 text-[0.8125rem] text-ink-secondary">
                      {t("meals.sheet.usedTags")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {unusedTags.map((tag) => (
                        <Chip
                          key={tag}
                          onSelect={() => addTag(tag)}
                          className="h-11 px-4 text-[0.9375rem] before:inset-0"
                        >
                          {tag}
                        </Chip>
                      ))}
                    </div>
                  </>
                ) : null}
              </div>

              <div>
                {field(
                  "sourceUrl",
                  t("meals.sheet.sourceUrl"),
                  form.sourceUrl,
                  (v) => set("sourceUrl", v),
                  {
                    type: "url",
                    inputMode: "url",
                    ...(duplicate
                      ? {
                          "aria-invalid": true,
                          "aria-describedby": id("duplicate"),
                        }
                      : {}),
                  },
                )}
                {duplicate ? (
                  <div ref={duplicateRef} role="alert" className="mt-1.5">
                    <p
                      id={id("duplicate")}
                      className="text-[0.8125rem] text-danger"
                    >
                      {t("meals.sheet.duplicate").replace(
                        "{name}",
                        duplicate.name,
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setLeaving(duplicate.id)}
                      className="min-h-11 cursor-pointer text-[0.9375rem] text-accent underline underline-offset-2"
                    >
                      {t("meals.sheet.openExisting")}
                    </button>
                  </div>
                ) : null}
              </div>
            </form>
          </TabsContent>
        </Tabs>
      </Sheet>
      <Dialog
        open={leaving !== null}
        onOpenChange={(next) => !next && setLeaving(null)}
      >
        <DialogContent role="alertdialog">
          <DialogTitle>{t("meals.sheet.leaveTitle")}</DialogTitle>
          <DialogDescription>{t("sheet.discardBody")}</DialogDescription>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-[1_0_auto]"
              onClick={() => setLeaving(null)}
            >
              {t("sheet.keepEditing")}
            </Button>
            <Button
              type="button"
              variant="danger"
              className="flex-[1_0_auto]"
              onClick={() => {
                const target = leaving;
                setLeaving(null);
                if (target) onNavigate(`/meals/recipes/${target}`);
              }}
            >
              {t("sheet.discard")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={replacing !== null}
        onOpenChange={(next) => !next && setReplacing(null)}
      >
        <DialogContent role="alertdialog">
          <DialogTitle>{t("meals.import.replaceTitle")}</DialogTitle>
          <DialogDescription>{t("meals.import.replaceText")}</DialogDescription>
          <div className="mt-1 flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-[1_0_auto]"
              onClick={() => setReplacing(null)}
            >
              {t("meals.import.keep")}
            </Button>
            <Button
              type="button"
              className="flex-[1_0_auto]"
              onClick={() => {
                const action = replacing;
                setReplacing(null);
                action?.run();
              }}
            >
              {t("meals.import.replace")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
