"use client";

import {
  Beef,
  Carrot,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Clock,
  Cookie,
  CookingPot,
  ImageIcon,
  Info,
  Loader2,
  Package,
  Plus,
  Salad,
  Soup,
  Sprout,
  Trash2,
  Utensils,
  Wheat,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Chip } from "@/components/shared/Chip";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import { SegmentedField } from "@/components/shared/Segmented";
import { Sheet } from "@/components/shared/Sheet";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  createRecipeAction,
  updateRecipeAction,
} from "@/features/meals/actions";
import {
  estimateRecipeCalories,
  findNutritionFood,
  INGREDIENT_GRAMS_MAX,
} from "@/features/meals/calories";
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
  RECIPE_STEPS_MAX_COUNT,
  type RecipeIngredient,
  type RecipeRecord,
} from "@/features/meals/logic";
import {
  RECIPE_INGREDIENTS_MAX,
  RECIPE_TAGS_MAX,
  recipeSchema,
} from "@/features/meals/schema";
import { pillStateClass, segmentStateClass } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo, notifyUndo } from "@/lib/notify";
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

type SectionTab = "basic" | "steps" | "meta" | "tags";

const SECTION_TABS: readonly { key: SectionTab; labelKey: string }[] = [
  { key: "basic", labelKey: "meals.sheet.tabBasic" },
  { key: "steps", labelKey: "meals.sheet.tabSteps" },
  { key: "meta", labelKey: "meals.sheet.tabMeta" },
  { key: "tags", labelKey: "meals.sheet.tabTags" },
] as const;

const kcalFormat = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });

function keyToSectionTab(fieldKey: string): SectionTab {
  if (fieldKey === "steps" || fieldKey.startsWith("step.")) return "steps";
  if (
    fieldKey === "totalMinutes" ||
    fieldKey === "activeMinutes" ||
    fieldKey === "effort" ||
    fieldKey === "keeps"
  ) {
    return "meta";
  }
  if (fieldKey === "tags" || fieldKey === "sourceUrl") return "tags";
  return "basic";
}

type StepImageItem =
  | { kind: "saved"; id: string }
  | { kind: "pending"; token: string };

type StepRow = {
  key: number;
  title: string;
  text: string;
  images: StepImageItem[];
};

const emptyStep = (key: number): StepRow => ({
  key,
  title: "",
  text: "",
  images: [],
});

function imageItemSrc(item: StepImageItem): string {
  return item.kind === "saved"
    ? `/api/meals/images/${item.id}?size=thumb`
    : `/api/meals/images/preview?token=${encodeURIComponent(item.token)}`;
}

function StepImagePreview({
  item,
  alt,
  className,
}: {
  item: StepImageItem;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center gap-1 rounded-control border border-hairline bg-surface-subtle p-1.5 text-center text-[11px] leading-tight text-ink-secondary",
          className,
        )}
      >
        <ImageIcon aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.75} />
        <span>{t("meals.sheet.previewBroken")}</span>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "overflow-hidden rounded-control border border-hairline bg-surface-subtle",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imageItemSrc(item)}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="size-full object-cover"
      />
    </div>
  );
}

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
  steps: StepRow[];
  thumbnail: StepImageItem | null;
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
      steps: [emptyStep(0)],
      thumbnail: null,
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
    steps:
      recipe.steps.length > 0
        ? recipe.steps.map((s, key) => ({
            key,
            title: s.title,
            text: s.text,
            images: s.imageIds.map((id) => ({ kind: "saved" as const, id })),
          }))
        : [emptyStep(0)],
    thumbnail: recipe.thumbnailImageId
      ? { kind: "saved", id: recipe.thumbnailImageId }
      : null,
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
    steps:
      draft.steps.length > 0
        ? draft.steps.map((s, key) => ({
            key,
            title: s.title,
            text: s.text,
            images: s.imageTokens.map((token) => ({
              kind: "pending" as const,
              token,
            })),
          }))
        : [emptyStep(0)],
    thumbnail: draft.thumbnailToken
      ? { kind: "pending", token: draft.thumbnailToken }
      : null,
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
    steps: form.steps.map((s) => ({
      title: s.title,
      text: s.text,
      imageIds: s.images
        .filter((img): img is { kind: "saved"; id: string } => img.kind === "saved")
        .map((img) => img.id),
      pendingImageTokens: s.images
        .filter(
          (img): img is { kind: "pending"; token: string } =>
            img.kind === "pending",
        )
        .map((img) => img.token),
    })),
    thumbnailImageId:
      form.thumbnail?.kind === "saved" ? form.thumbnail.id : null,
    pendingThumbnailToken:
      form.thumbnail?.kind === "pending" ? form.thumbnail.token : null,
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

/** Sheet thêm, sửa, sao chép Công thức. Gắn `key` mới mỗi lần mở để nạp lại dữ liệu. */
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
  const nextStepKey = useRef(init.steps.length);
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
  const [sectionTab, setSectionTab] = useState<SectionTab>("basic");
  /** Có khi biểu mẫu đang chứa dữ liệu lấy từ link. */
  const [imported, setImported] = useState<{
    host: string;
    truncated: boolean;
    stepCount: number;
    stepImageCount: number;
    hasThumbnail: boolean;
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
      nextStepKey.current = next.steps.length;
      setForm(next);
      setErrors({});
      setDuplicate(null);
      const stepImageCount = result.draft.steps.reduce(
        (sum, s) => sum + s.imageTokens.length,
        0,
      );
      setImported({
        host: result.host,
        truncated: result.draft.truncated,
        stepCount: result.draft.steps.length,
        stepImageCount,
        hasThumbnail: Boolean(result.draft.thumbnailToken),
      });
      setTab("manual");
      setSectionTab("basic");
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
    setSectionTab("basic");
    setTimeout(() => document.getElementById(id("name"))?.focus(), 0);
  }

  const hasValidStep = form.steps.some(
    (s) => s.title.trim() || s.text.trim() || s.images.length > 0,
  );
  const hasPendingImages =
    form.thumbnail?.kind === "pending" ||
    form.steps.some((s) => s.images.some((img) => img.kind === "pending"));

  const missing = imported
    ? [
        form.name.trim() ? null : t("meals.import.missingName"),
        form.servings.trim() ? null : t("meals.import.missingServings"),
        form.dishType ? null : t("meals.import.missingDishType"),
        hasValidStep ? null : t("meals.import.missingSteps"),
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
    setTimeout(() => {
      document.getElementById(linkId)?.focus({ preventScroll: true });
      duplicateRef.current?.scrollIntoView({ block: "nearest" });
    }, 0);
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

  function setStep(key: number, patch: Partial<Pick<StepRow, "title" | "text">>) {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((s) => (s.key === key ? { ...s, ...patch } : s)),
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.steps;
      delete next[`step.${key}`];
      return next;
    });
  }

  function addStep() {
    const key = nextStepKey.current++;
    set("steps", [...form.steps, emptyStep(key)]);
    setTimeout(() => document.getElementById(id(`step.${key}.title`))?.focus(), 0);
  }

  function moveStep(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= form.steps.length) return;
    setForm((prev) => {
      const next = [...prev.steps];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, steps: next };
    });
  }

  function removeStep(index: number) {
    const removed = form.steps[index];
    if (!removed) return;
    setForm((prev) => {
      const next = prev.steps.filter((_, i) => i !== index);
      return { ...prev, steps: next };
    });
    setErrors((prev) => {
      const next = { ...prev };
      delete next.steps;
      delete next[`step.${removed.key}`];
      return next;
    });
    notifyUndo(
      t("meals.sheet.stepDeleted").replace("{n}", String(index + 1)),
      () => {
        setForm((prev) => {
          const next = [...prev.steps];
          const insertAt = Math.min(index, next.length);
          next.splice(insertAt, 0, removed);
          return { ...prev, steps: next };
        });
      },
    );
  }

  function removeStepImage(stepKey: number, imageIndex: number) {
    setForm((prev) => ({
      ...prev,
      steps: prev.steps.map((s) =>
        s.key === stepKey
          ? { ...s, images: s.images.filter((_, i) => i !== imageIndex) }
          : s,
      ),
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.steps;
      delete next[`step.${stepKey}`];
      return next;
    });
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
    const stepKeys = form.steps.map((s) => ({ key: `step.${s.key}` }));
    const order: { key: string; n?: number }[] = [
      { key: "name" },
      { key: "servings" },
      { key: "dishType" },
      { key: "ingredients" },
      ...rowKeys,
      { key: "steps" },
      ...stepKeys,
      ...["totalMinutes", "activeMinutes", "tags", "sourceUrl"].map((key) => ({
        key,
      })),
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
      if (field === "ingredients" && typeof index === "number") {
        const key = `${form.ingredients[index].key}.${String(sub)}`;
        next[key] ??= issue.message;
      } else if (field === "steps" && typeof index === "number") {
        const stepRow = form.steps[index];
        if (stepRow) {
          const isEmpty =
            !stepRow.title.trim() &&
            !stepRow.text.trim() &&
            stepRow.images.length === 0;
          next[`step.${stepRow.key}`] ??= isEmpty
            ? t("meals.sheet.stepEmptyError").replace("{n}", String(index + 1))
            : issue.message;
        }
      } else {
        next[String(field)] ??= issue.message;
      }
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
        setSectionTab("tags");
        setDuplicate(res.data.duplicate);
        return;
      }
      if (res.data.droppedImages > 0) {
        notifyInfo(
          t("meals.toasts.savedWithDroppedImages").replace(
            "{n}",
            String(res.data.droppedImages),
          ),
        );
      } else {
        notifyInfo(t(isEdit ? "meals.toasts.saved" : "meals.toasts.added"));
      }
      if (!isEdit && onCreated) onCreated(res.data.id);
      else onOpenChange(false);
    });
  }

  const items = summaryItems(errors);
  const errorTabs = new Set(Object.keys(errors).map(keyToSectionTab));
  const prefix = `${baseId}-`;

  function handleSummaryClickCapture(e: React.MouseEvent<HTMLDivElement>) {
    const anchor = (e.target as HTMLElement).closest("a[href^='#']");
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href) return;
    const targetId = href.slice(1);
    const fieldKey = targetId.startsWith(prefix)
      ? targetId.slice(prefix.length)
      : targetId;
    const targetTab = keyToSectionTab(fieldKey);
    if (targetTab !== sectionTab) {
      e.preventDefault();
      e.stopPropagation();
      setSectionTab(targetTab);
      setTimeout(() => {
        const el = document.getElementById(targetId);
        el?.focus();
        el?.scrollIntoView({ block: "nearest" });
      }, 0);
    }
  }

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
  const liveCalories = estimateRecipeCalories(
    form.ingredients.map(calorieItem),
    Number(form.servings) || 1,
  );
  const card =
    "flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4";

  return (
    <>
      <Sheet
        className="RecipeSheet md:w-[56rem]"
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
          setSectionTab("basic");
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
              className="w-full cursor-pointer md:ml-auto md:w-auto md:min-w-44"
            >
              {pending ? (
                <Loader2
                  aria-hidden="true"
                  className="size-4 animate-spin motion-reduce:animate-none"
                />
              ) : null}
              <span>
                {pending
                  ? t(
                      hasPendingImages
                        ? "meals.sheet.savingWithImages"
                        : "meals.sheet.saving",
                    )
                  : t("common.save")}
              </span>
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
              className="flex flex-col gap-3.5 px-4 py-3"
            >
              {items.length > 0 ? (
                <div onClickCapture={handleSummaryClickCapture}>
                  <FormErrorSummary
                    ref={summaryRef}
                    title={t("auth.errors.summaryTitle").replace(
                      "{n}",
                      String(items.length),
                    )}
                    items={items}
                  />
                </div>
              ) : null}

              {imported ? (
                <div
                  ref={bannerRef}
                  tabIndex={-1}
                  role="status"
                  className="flex items-start gap-2.5 rounded-card border border-hairline bg-card-green px-3.5 py-3 text-meta wrap-anywhere text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  <Info
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-ink-green"
                  />
                  <div>
                    {imported.stepImageCount > 0 && imported.hasThumbnail ? (
                      t("meals.import.filledWithImages")
                        .replace("{host}", imported.host)
                        .replace("{steps}", String(imported.stepCount))
                        .replace("{images}", String(imported.stepImageCount))
                    ) : imported.stepImageCount > 0 ? (
                      t("meals.import.filledStepImagesOnly")
                        .replace("{host}", imported.host)
                        .replace("{steps}", String(imported.stepCount))
                        .replace("{images}", String(imported.stepImageCount))
                    ) : imported.hasThumbnail ? (
                      t("meals.import.filledThumbOnly")
                        .replace("{host}", imported.host)
                        .replace("{steps}", String(imported.stepCount))
                    ) : imported.stepCount > 0 ? (
                      <>
                        <strong>
                          {t("meals.import.filledTitle").replace(
                            "{host}",
                            imported.host,
                          )}
                        </strong>{" "}
                        {t("meals.import.noImagesNote").replace(
                          "{steps}",
                          String(imported.stepCount),
                        )}
                      </>
                    ) : (
                      <>
                        <strong>
                          {t("meals.import.filledTitle").replace(
                            "{host}",
                            imported.host,
                          )}
                        </strong>{" "}
                        {t("meals.import.filledText")}
                      </>
                    )}
                    {missing.length > 0
                      ? ` ${t("meals.import.missing").replace("{list}", missing.join(", "))}`
                      : ""}
                    {imported.truncated ? ` ${t("meals.import.truncated")}` : ""}
                  </div>
                </div>
              ) : null}

              <p className="text-meta text-ink-secondary">
                {t("meals.sheet.shared")}
              </p>

              {/* Thanh 4 tab chỉ hiện trên điện thoại; desktop hiện đủ 2 cột */}
              <div
                role="tablist"
                aria-label={t("meals.sheet.sectionsLabel")}
                className="flex gap-1.5 overflow-x-auto pb-1 md:hidden"
              >
                {SECTION_TABS.map(({ key, labelKey }) => {
                  const active = sectionTab === key;
                  const hasError = errorTabs.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSectionTab(key)}
                      className={cn(
                        "inline-flex min-h-control shrink-0 cursor-pointer items-center gap-1.5 rounded-pill px-3.5 text-sm font-medium whitespace-nowrap transition-colors",
                        pillStateClass(active),
                      )}
                    >
                      <span>{t(labelKey as "meals.sheet.tabBasic")}</span>
                      {hasError ? (
                        <span
                          aria-hidden="true"
                          className="size-2 rounded-full bg-danger"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-12">
                {/* Cột trái desktop (7/12): Cơ bản, Nguyên liệu, Cách làm */}
                <div className="flex flex-col gap-4 md:col-span-7">
                  <section
                    className={cn(
                      card,
                      sectionTab !== "basic" && "hidden md:flex",
                    )}
                  >
                    <h3 className="text-base font-semibold text-ink-primary">
                      {t("meals.sheet.sectionBasic")}
                    </h3>
                    {form.thumbnail ? (
                      <div className="flex flex-col gap-1.5">
                        <span className="text-meta font-semibold text-ink-primary">
                          {t("meals.sheet.thumbnailLabel")}
                        </span>
                        <div className="flex flex-wrap items-center gap-3">
                          <StepImagePreview
                            item={form.thumbnail}
                            alt={t("meals.sheet.thumbnailAlt")}
                            className="h-[105px] w-[140px] shrink-0"
                          />
                          <button
                            type="button"
                            onClick={() => set("thumbnail", null)}
                            className="inline-flex min-h-control cursor-pointer items-center rounded-control px-1 text-sm font-semibold text-accent underline underline-offset-3 outline-none focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            {t("meals.sheet.removeThumbnail")}
                          </button>
                        </div>
                      </div>
                    ) : null}
                    {field(
                      "name",
                      t("meals.sheet.name"),
                      form.name,
                      (v) => set("name", v),
                      { type: "text", ...{ "data-autofocus": true } },
                    )}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                    </div>
                  </section>

                  <section
                    className={cn(
                      card,
                      sectionTab !== "basic" && "hidden md:flex",
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-semibold text-ink-primary">
                        {t("meals.sheet.ingredients")}
                      </h3>
                      {liveCalories.total !== null ? (
                        <Badge className="bg-card-green tabular-nums text-ink-green">
                          {t("meals.calories.value").replace(
                            "{n}",
                            kcalFormat.format(
                              Math.round(liveCalories.total / 10) * 10,
                            ),
                          )}
                        </Badge>
                      ) : null}
                    </div>

                    {form.ingredients.map((row, index) => (
                      <fieldset
                        key={row.key}
                        className={cn(
                          "flex min-w-0 flex-col gap-2.5 rounded-control border bg-surface-subtle p-3",
                          needsCheck(row) ? "border-accent" : "border-hairline",
                        )}
                      >
                        <legend className="sr-only">
                          {t("meals.sheet.ingredientGroup").replace(
                            "{n}",
                            String(index + 1),
                          )}
                        </legend>
                        <div className="flex items-start gap-1.5">
                          <div className="min-w-0 flex-1">
                            {field(
                              `${row.key}.name`,
                              t("meals.sheet.ingredientName"),
                              row.name,
                              (v) => setRow(row.key, { name: v }),
                              { className: "bg-surface-base" },
                            )}
                          </div>
                          <button
                            type="button"
                            aria-label={t(
                              "meals.sheet.removeIngredient",
                            ).replace("{n}", String(index + 1))}
                            onClick={() => removeRow(row.key)}
                            className="mt-7 grid size-control shrink-0 cursor-pointer place-items-center rounded-full text-ink-secondary outline-none hover:bg-surface-base hover:text-danger focus-visible:ring-2 focus-visible:ring-accent"
                          >
                            <X
                              aria-hidden="true"
                              className="size-5"
                              strokeWidth={1.75}
                            />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          {field(
                            `${row.key}.qty`,
                            t("meals.sheet.quantity"),
                            row.toTaste ? "" : row.qty,
                            (v) => setRow(row.key, { qty: v }),
                            {
                              inputMode: "decimal",
                              disabled: row.toTaste,
                              className: "bg-surface-base",
                              ...(needsCheck(row) && !row.qty.trim()
                                ? { "aria-invalid": true }
                                : {}),
                            },
                          )}
                          {field(
                            `${row.key}.unit`,
                            t("meals.sheet.unit"),
                            row.toTaste ? "" : row.unit,
                            (v) => setRow(row.key, { unit: v }),
                            {
                              list: id("units"),
                              disabled: row.toTaste,
                              className: "bg-surface-base",
                              ...(needsCheck(row) && !row.unit.trim()
                                ? { "aria-invalid": true }
                                : {}),
                            },
                          )}
                        </div>

                        {needsCheck(row) ? (
                          <p className="text-meta text-danger">
                            {t("meals.import.flagged")}
                          </p>
                        ) : null}

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label className="flex min-h-control cursor-pointer items-center gap-2 text-[0.9375rem] text-ink-primary">
                            <input
                              type="checkbox"
                              checked={row.toTaste}
                              onChange={(e) =>
                                setRow(row.key, { toTaste: e.target.checked })
                              }
                              className="size-5 accent-accent"
                            />
                            {t("meals.sheet.toTaste")}
                          </label>
                          <div className="min-w-0">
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
                                  icon: (
                                    <Icon
                                      aria-hidden="true"
                                      strokeWidth={1.75}
                                    />
                                  ),
                                };
                              })}
                            />
                          </div>
                        </div>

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

                    <p className="text-meta text-ink-secondary">
                      {t("meals.sheet.kindHint")}
                    </p>

                    <div>
                      <Button
                        id={id("ingredients")}
                        type="button"
                        variant="outline"
                        disabled={
                          form.ingredients.length >= RECIPE_INGREDIENTS_MAX
                        }
                        onClick={addRow}
                        className="w-full cursor-pointer border-dashed px-3 text-[0.9375rem]"
                      >
                        <Plus aria-hidden="true" strokeWidth={2} />
                        <span>{t("meals.sheet.addIngredient")}</span>
                      </Button>
                      {errorText("ingredients")}
                    </div>
                  </section>

                  <section
                    className={cn(
                      card,
                      sectionTab !== "steps" && "hidden md:flex",
                    )}
                  >
                    <h3 className="text-base font-semibold text-ink-primary">
                      {t("meals.sheet.sectionSteps")}
                    </h3>

                    <ol className="flex flex-col gap-3">
                      {form.steps.map((step, i) => {
                        const stepErrKey = `step.${step.key}`;
                        const stepErr = errors[stepErrKey];
                        const stepNum = String(i + 1);
                        return (
                          <li
                            key={step.key}
                            id={id(stepErrKey)}
                            className={cn(
                              "flex flex-col gap-2.5 rounded-card border bg-surface-subtle p-3.5",
                              stepErr ? "border-danger" : "border-hairline",
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-ink-primary">
                                {t("meals.sheet.stepLabel").replace(
                                  "{n}",
                                  stepNum,
                                )}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={i === 0}
                                  aria-label={t("meals.sheet.moveStepUp").replace(
                                    "{n}",
                                    stepNum,
                                  )}
                                  onClick={() => moveStep(i, -1)}
                                  className="inline-flex size-control cursor-pointer items-center justify-center rounded-control border border-field bg-surface-base text-ink-primary outline-none transition-colors hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:border-hairline disabled:text-ink-disabled"
                                >
                                  <ChevronUp
                                    aria-hidden="true"
                                    className="size-5"
                                    strokeWidth={1.75}
                                  />
                                </button>
                                <button
                                  type="button"
                                  disabled={i === form.steps.length - 1}
                                  aria-label={t(
                                    "meals.sheet.moveStepDown",
                                  ).replace("{n}", stepNum)}
                                  onClick={() => moveStep(i, 1)}
                                  className="inline-flex size-control cursor-pointer items-center justify-center rounded-control border border-field bg-surface-base text-ink-primary outline-none transition-colors hover:bg-surface-subtle focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-default disabled:border-hairline disabled:text-ink-disabled"
                                >
                                  <ChevronDown
                                    aria-hidden="true"
                                    className="size-5"
                                    strokeWidth={1.75}
                                  />
                                </button>
                                <button
                                  type="button"
                                  aria-label={t("meals.sheet.removeStep").replace(
                                    "{n}",
                                    stepNum,
                                  )}
                                  onClick={() => removeStep(i)}
                                  className="inline-flex size-control cursor-pointer items-center justify-center rounded-control border border-field bg-surface-base text-ink-primary outline-none transition-colors hover:border-danger hover:text-danger focus-visible:ring-2 focus-visible:ring-accent"
                                >
                                  <Trash2
                                    aria-hidden="true"
                                    className="size-5"
                                    strokeWidth={1.75}
                                  />
                                </button>
                              </div>
                            </div>

                            <div>
                              <Label
                                htmlFor={id(`step.${step.key}.title`)}
                                className="mb-1 block"
                              >
                                {t("meals.sheet.stepTitle")}
                              </Label>
                              <Input
                                id={id(`step.${step.key}.title`)}
                                type="text"
                                value={step.title}
                                placeholder={t("meals.sheet.stepTitlePlaceholder")}
                                onChange={(e) =>
                                  setStep(step.key, { title: e.target.value })
                                }
                                className="bg-surface-base"
                              />
                            </div>

                            <div>
                              <Label
                                htmlFor={id(`step.${step.key}.text`)}
                                className="mb-1 block"
                              >
                                {t("meals.sheet.stepText")}
                              </Label>
                              <Textarea
                                id={id(`step.${step.key}.text`)}
                                rows={3}
                                value={step.text}
                                onChange={(e) =>
                                  setStep(step.key, { text: e.target.value })
                                }
                                className="bg-surface-base"
                              />
                            </div>

                            {step.images.length > 0 ? (
                              <div className="flex flex-col gap-1.5 pt-1">
                                <span className="text-meta font-semibold text-ink-primary">
                                  {t("meals.sheet.stepImages").replace(
                                    "{n}",
                                    String(step.images.length),
                                  )}
                                </span>
                                <div className="flex flex-wrap gap-3 pt-1">
                                  {step.images.map((img, imgIdx) => {
                                    const imgKey =
                                      img.kind === "saved" ? img.id : img.token;
                                    return (
                                      <figure
                                        key={`${imgKey}-${imgIdx}`}
                                        className="relative"
                                      >
                                        <StepImagePreview
                                          item={img}
                                          alt={t("meals.sheet.stepImageAlt")
                                            .replace("{img}", String(imgIdx + 1))
                                            .replace("{step}", stepNum)}
                                          className="h-[72px] w-[96px]"
                                        />
                                        <button
                                          type="button"
                                          aria-label={t(
                                            "meals.sheet.removeStepImage",
                                          )
                                            .replace("{img}", String(imgIdx + 1))
                                            .replace("{step}", stepNum)}
                                          onClick={() =>
                                            removeStepImage(step.key, imgIdx)
                                          }
                                          className="absolute -top-3.5 -right-3.5 flex size-control cursor-pointer items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-accent"
                                        >
                                          <span className="inline-flex size-6 items-center justify-center rounded-full border border-field bg-surface-base text-ink-primary shadow-sm">
                                            <X
                                              aria-hidden="true"
                                              className="size-3.5"
                                              strokeWidth={2}
                                            />
                                          </span>
                                        </button>
                                      </figure>
                                    );
                                  })}
                                </div>
                              </div>
                            ) : null}

                            {stepErr ? (
                              <p
                                role="alert"
                                className="text-[0.8125rem] text-danger"
                              >
                                {stepErr}
                              </p>
                            ) : null}
                          </li>
                        );
                      })}
                    </ol>

                    <div>
                      <Button
                        id={id("steps")}
                        type="button"
                        variant="outline"
                        disabled={form.steps.length >= RECIPE_STEPS_MAX_COUNT}
                        onClick={addStep}
                        className="w-full cursor-pointer border-dashed px-3 text-[0.9375rem]"
                      >
                        <Plus aria-hidden="true" strokeWidth={2} />
                        <span>{t("meals.sheet.addStep")}</span>
                      </Button>
                      {errorText("steps")}
                    </div>
                  </section>
                </div>

                {/* Cột phải desktop (5/12): Thời gian & Đặc tính, Thẻ & Nguồn */}
                <div className="flex flex-col gap-4 md:col-span-5">
                  <section
                    className={cn(
                      card,
                      sectionTab !== "meta" && "hidden md:flex",
                    )}
                  >
                    <h3 className="text-base font-semibold text-ink-primary">
                      {t("meals.sheet.sectionMeta")}
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {(["totalMinutes", "activeMinutes"] as const).map(
                        (key) => (
                          <div key={key} className="min-w-0">
                            {field(
                              key,
                              t(`meals.sheet.${key}` as const),
                              form[key],
                              (v) => set(key, v),
                              { inputMode: "numeric" },
                            )}
                          </div>
                        ),
                      )}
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
                    <p className="-mt-1 text-meta text-ink-secondary">
                      {t("meals.sheet.keepsHint")}
                    </p>
                  </section>

                  <section
                    className={cn(
                      card,
                      sectionTab !== "tags" && "hidden md:flex",
                    )}
                  >
                    <h3 className="text-base font-semibold text-ink-primary">
                      {t("meals.sheet.sectionTagsSource")}
                    </h3>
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
                                className="inline-flex min-h-control max-w-full cursor-pointer items-center gap-1 rounded-pill border border-field px-3 text-sm wrap-anywhere text-ink-primary outline-none focus-visible:ring-2 focus-visible:ring-accent"
                              >
                                {tag}
                                <X
                                  aria-hidden="true"
                                  className="size-4 shrink-0"
                                />
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      {unusedTags.length > 0 ? (
                        <>
                          <p className="mt-2.5 mb-1.5 text-meta text-ink-secondary">
                            {t("meals.sheet.usedTags")}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {unusedTags.map((tag) => (
                              <Chip
                                key={tag}
                                onSelect={() => addTag(tag)}
                                className="h-control px-4 text-[0.9375rem] before:inset-0"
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
                        <div
                          ref={duplicateRef}
                          role="alert"
                          className="mt-2 rounded-control border border-danger/40 bg-card-pink p-3"
                        >
                          <p
                            id={id("duplicate")}
                            className="text-meta text-danger"
                          >
                            {t("meals.sheet.duplicate").replace(
                              "{name}",
                              duplicate.name,
                            )}
                          </p>
                          <button
                            type="button"
                            onClick={() => setLeaving(duplicate.id)}
                            className="min-h-control cursor-pointer text-[0.9375rem] font-medium text-accent underline underline-offset-2"
                          >
                            {t("meals.sheet.openExisting")}
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </section>
                </div>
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
