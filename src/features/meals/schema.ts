import { z } from "zod";
import { startOfWeek, toLocalDate } from "@/lib/dates";
import { t, type ViKey } from "@/lib/i18n/vi";
import { idSchema } from "@/lib/ownership";
import { findNutritionFood, INGREDIENT_GRAMS_MAX } from "./calories";
import {
  ACTIVITY_LEVELS,
  type ActivityLevel,
  HEALTH_LIMITS,
} from "./health";
import {
  DISH_TYPES,
  type DishType,
  EFFORTS,
  type Effort,
  INGREDIENT_KINDS,
  KEEPS,
  type Keeps,
  normalizeRecipeText,
  normalizeSourceUrl,
  RECIPE_MAX_IMAGES,
  RECIPE_STEP_TEXT_MAX,
  RECIPE_STEP_TITLE_MAX,
  RECIPE_STEPS_MAX_COUNT,
} from "./logic";
import {
  AI_PLAN_MAX_RECIPES,
  AI_PLAN_MIN_RECIPES,
  PLAN_MODES,
  PLAN_PEOPLE_MAX,
  PLAN_SERVINGS_MAX,
  PLAN_SLOTS,
  PLAN_STATUSES,
  PLAN_TEMPLATES,
} from "./plan";
import { SHOPPING_GROUPS, SHOPPING_MAX_DAYS } from "./shopping";
import {
  normalizeInviteCode,
  ROOM_INVITE_LENGTH,
  ROOM_NAME_MAX,
} from "./room";

export const RECIPE_NAME_MAX = 80;
export const RECIPE_INGREDIENTS_MAX = 50;
export const RECIPE_INGREDIENT_NAME_MAX = 80;
export const RECIPE_UNIT_MAX = 20;
export const RECIPE_QTY_MAX = 100_000;
export const RECIPE_SERVINGS_MAX = 100;
export const RECIPE_STEPS_MAX = 5000;
export const RECIPE_IMAGE_TOKEN_MAX = 4096;
export const RECIPE_MINUTES_MAX = 1440;
export const RECIPE_TAGS_MAX = 10;
export const RECIPE_TAG_MAX = 30;
export const RECIPE_URL_MAX = 2000;
export const MAX_RECIPES_PER_USER = 500;
export const RECIPE_PAGE_SIZE = 30;
export const MAX_IMPORTS_PER_DAY = 20;
const RECIPE_PAGE_MAX = 100;

const msg = (key: ViKey) => ({ error: () => t(key) });
const chars = (v: string) => [...v].length;

const text = (max: number, key: ViKey) =>
  z
    .string(msg(key))
    .transform(normalizeRecipeText)
    .refine((v) => v.length >= 1 && chars(v) <= max, msg(key));

const minutes = z
  .number(msg("meals.errors.minutes"))
  .int(msg("meals.errors.minutes"))
  .min(1, msg("meals.errors.minutes"))
  .max(RECIPE_MINUTES_MAX, msg("meals.errors.minutes"))
  .nullable();

const ingredient = z
  .object({
    name: text(RECIPE_INGREDIENT_NAME_MAX, "meals.errors.ingredientName"),
    qty: z.number(msg("meals.errors.quantity")).nullable(),
    unit: z.string(msg("meals.errors.unit")).transform(normalizeRecipeText),
    toTaste: z.boolean(),
    kind: z.enum(INGREDIENT_KINDS),
    foodId: z
      .number(msg("meals.errors.food"))
      .refine(
        (v) => v === 0 || findNutritionFood(v) !== null,
        msg("meals.errors.food"),
      )
      .optional(),
    grams: z
      .number(msg("meals.errors.grams"))
      .positive(msg("meals.errors.grams"))
      .max(INGREDIENT_GRAMS_MAX, msg("meals.errors.grams"))
      .optional(),
  })
  .superRefine((v, ctx) => {
    if (v.toTaste) return;
    if (v.qty === null || !(v.qty > 0) || v.qty > RECIPE_QTY_MAX) {
      ctx.addIssue({
        code: "custom",
        path: ["qty"],
        message: t("meals.errors.quantity"),
      });
    }
    if (v.unit.length < 1 || chars(v.unit) > RECIPE_UNIT_MAX) {
      ctx.addIssue({
        code: "custom",
        path: ["unit"],
        message: t("meals.errors.unit"),
      });
    }
  })
  // "Vừa đủ" thì không giữ số và đơn vị cũ. Gam nhập tay vô nghĩa khi "vừa đủ" hoặc không tính.
  .transform(({ grams, ...rest }) => {
    const v =
      grams === undefined || rest.toTaste || rest.foodId === 0
        ? rest
        : { ...rest, grams };
    return v.toTaste ? { ...v, qty: null, unit: "" } : v;
  });

const tags = z
  .array(text(RECIPE_TAG_MAX, "meals.errors.tag"))
  .transform((list) => {
    const seen = new Map<string, string>();
    for (const tag of list) {
      const key = tag.toLocaleLowerCase("vi-VN");
      if (!seen.has(key)) seen.set(key, tag);
    }
    return [...seen.values()];
  })
  .refine((v) => v.length <= RECIPE_TAGS_MAX, msg("meals.errors.tagLimit"));

const sourceUrl = z
  .string(msg("meals.errors.url"))
  .transform((v) => v.trim())
  .refine(
    (v) =>
      v === "" ||
      (v.length <= RECIPE_URL_MAX && normalizeSourceUrl(v) !== null),
    msg("meals.errors.url"),
  );

const recipeStep = z
  .object({
    title: z
      .string(msg("meals.errors.steps"))
      .transform(normalizeRecipeText)
      .refine((v) => chars(v) <= RECIPE_STEP_TITLE_MAX, msg("meals.errors.steps"))
      .default(""),
    text: z
      .string(msg("meals.errors.steps"))
      .transform((v) => v.normalize("NFC").replace(/\r\n/g, "\n").trim())
      .refine((v) => chars(v) <= RECIPE_STEP_TEXT_MAX, msg("meals.errors.steps"))
      .default(""),
    imageIds: z
      .array(idSchema)
      .max(RECIPE_MAX_IMAGES, msg("meals.errors.steps"))
      .default([]),
    pendingImageTokens: z
      .array(z.string().min(1).max(RECIPE_IMAGE_TOKEN_MAX))
      .max(RECIPE_MAX_IMAGES, msg("meals.errors.steps"))
      .default([]),
  })
  .refine(
    (s) =>
      s.title.length > 0 ||
      s.text.length > 0 ||
      s.imageIds.length > 0 ||
      s.pendingImageTokens.length > 0,
    msg("meals.errors.steps"),
  );

const recipeFields = z.object({
  name: text(RECIPE_NAME_MAX, "meals.errors.name"),
  servings: z
    .number(msg("meals.errors.servings"))
    .int(msg("meals.errors.servings"))
    .min(1, msg("meals.errors.servings"))
    .max(RECIPE_SERVINGS_MAX, msg("meals.errors.servings")),
  dishType: z.enum(DISH_TYPES, msg("meals.errors.dishType")),
  ingredients: z
    .array(ingredient, msg("meals.errors.noIngredient"))
    .min(1, msg("meals.errors.noIngredient"))
    .max(RECIPE_INGREDIENTS_MAX, msg("meals.errors.ingredientLimit")),
  steps: z
    .array(recipeStep, msg("meals.errors.steps"))
    .min(1, msg("meals.errors.steps"))
    .max(RECIPE_STEPS_MAX_COUNT, msg("meals.errors.steps")),
  thumbnailImageId: idSchema.nullable().optional().default(null),
  pendingThumbnailToken: z
    .string()
    .min(1)
    .max(RECIPE_IMAGE_TOKEN_MAX)
    .nullable()
    .optional()
    .default(null),
  totalMinutes: minutes,
  activeMinutes: minutes,
  effort: z.enum(EFFORTS),
  keeps: z.enum(KEEPS),
  tags,
  sourceUrl,
});

function checkMinutes(
  v: { totalMinutes: number | null; activeMinutes: number | null },
  ctx: z.RefinementCtx,
) {
  if (
    v.totalMinutes !== null &&
    v.activeMinutes !== null &&
    v.activeMinutes > v.totalMinutes
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["activeMinutes"],
      message: t("meals.errors.activeMinutes"),
    });
  }
}

export const recipeSchema = recipeFields
  .extend({ copiedFromId: idSchema.nullable().default(null) })
  .superRefine(checkMinutes);

export const updateRecipeSchema = recipeFields
  .extend({ id: idSchema })
  .superRefine(checkMinutes);

export const recipeIdSchema = z.object({ id: idSchema });

export const importRecipeSchema = z.object({
  url: z
    .string(msg("meals.errors.url"))
    .transform((v) => v.trim())
    .refine(
      (v) => v.length <= RECIPE_URL_MAX && normalizeSourceUrl(v) !== null,
      msg("meals.errors.url"),
    ),
});

export type RecipeInput = z.input<typeof recipeSchema>;

export type RecipeView = {
  q: string;
  tag: string;
  mine: boolean;
  types: DishType[];
  efforts: Effort[];
  keeps: Keeps[];
  page: number;
};

type Raw = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) =>
  typeof v === "string" ? v : "";

/** Đọc danh sách giá trị enum cách nhau bằng dấu phẩy; bỏ giá trị lạ/lặp, sắp theo thứ tự hằng. */
function parseEnumList<T extends string>(
  raw: string | string[] | undefined,
  allowed: readonly T[],
): T[] {
  const parts = (Array.isArray(raw) ? raw : [raw ?? ""])
    .flatMap((v) => v.split(","))
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0) return [];
  const chosen = new Set(parts);
  return allowed.filter((item) => chosen.has(item));
}

/** Đọc ?q=&tag=&mine=1&type=&effort=&keeps=&page= trên /meals; giá trị hỏng rơi về mặc định. */
export function parseRecipeView(raw: Raw): RecipeView {
  const page = Number(one(raw.page));
  return {
    q: normalizeRecipeText(one(raw.q)).slice(0, RECIPE_NAME_MAX),
    tag: normalizeRecipeText(one(raw.tag)).slice(0, RECIPE_TAG_MAX),
    mine: one(raw.mine) === "1",
    types: parseEnumList(raw.type, DISH_TYPES),
    efforts: parseEnumList(raw.effort, EFFORTS),
    keeps: parseEnumList(raw.keeps, KEEPS),
    page:
      Number.isInteger(page) && page > 1 ? Math.min(page, RECIPE_PAGE_MAX) : 1,
  };
}

export function recipeListHref(view: Partial<RecipeView>): string {
  const params = new URLSearchParams();
  if (view.q) params.set("q", view.q);
  if (view.tag) params.set("tag", view.tag);
  if (view.mine) params.set("mine", "1");
  const types = view.types
    ? DISH_TYPES.filter((x) => view.types!.includes(x))
    : [];
  if (types.length > 0) params.set("type", types.join(","));
  const efforts = view.efforts
    ? EFFORTS.filter((x) => view.efforts!.includes(x))
    : [];
  if (efforts.length > 0) params.set("effort", efforts.join(","));
  const keeps = view.keeps ? KEEPS.filter((x) => view.keeps!.includes(x)) : [];
  if (keeps.length > 0) params.set("keeps", keeps.join(","));
  if (view.page && view.page > 1) params.set("page", String(view.page));
  const query = params.toString();
  return query ? `/meals?${query}` : "/meals";
}

const ACTIVITY_KEYS = Object.keys(ACTIVITY_LEVELS) as [
  ActivityLevel,
  ...ActivityLevel[],
];

/** Kiểm đầu vào hồ sơ sức khỏe theo cách đặt (`computed` không nhận `targetKcal`). */
export function healthProfileSchema(now: Date) {
  const currentYear = Number(toLocalDate(now).slice(0, 4));
  const computed = z.object({
    mode: z.literal("computed"),
    eligible: z.literal("no", msg("meals.health.errors.eligible")),
    birthYear: z
      .number(msg("meals.health.errors.birthYear"))
      .int(msg("meals.health.errors.birthYear"))
      .superRefine((year, ctx) => {
        if (year > currentYear) {
          ctx.addIssue({
            code: "custom",
            message: t("meals.health.errors.birthYear"),
          });
          return;
        }
        const age = currentYear - year;
        if (age < HEALTH_LIMITS.minAge) {
          ctx.addIssue({
            code: "custom",
            message: t("meals.health.errors.under18"),
          });
        } else if (age > HEALTH_LIMITS.maxAge) {
          ctx.addIssue({
            code: "custom",
            message: t("meals.health.errors.birthYear"),
          });
        }
      }),
    sex: z.enum(["female", "male"], msg("meals.health.errors.sex")),
    heightCm: z
      .number(msg("meals.health.errors.height"))
      .finite(msg("meals.health.errors.height"))
      .min(HEALTH_LIMITS.minHeightCm, msg("meals.health.errors.height"))
      .max(HEALTH_LIMITS.maxHeightCm, msg("meals.health.errors.height")),
    weightKg: z
      .number(msg("meals.health.errors.weight"))
      .finite(msg("meals.health.errors.weight"))
      .min(HEALTH_LIMITS.minWeightKg, msg("meals.health.errors.weight"))
      .max(HEALTH_LIMITS.maxWeightKg, msg("meals.health.errors.weight")),
    activityLevel: z.enum(ACTIVITY_KEYS, msg("meals.health.errors.activity")),
  });

  const manual = z.object({
    mode: z.literal("manual"),
    targetKcal: z
      .number(msg("meals.health.errors.manualKcal"))
      .int(msg("meals.health.errors.manualKcal"))
      .min(HEALTH_LIMITS.minManualKcal, msg("meals.health.errors.manualKcal"))
      .max(HEALTH_LIMITS.maxManualKcal, msg("meals.health.errors.manualKcal")),
  });

  return z.discriminatedUnion("mode", [computed, manual]);
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const isoDate = z
  .string(msg("meals.plan.errors.weekStart"))
  .refine((v) => {
    if (!ISO_DATE_RE.test(v)) return false;
    const [y, m, d] = v.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return (
      dt.getUTCFullYear() === y &&
      dt.getUTCMonth() + 1 === m &&
      dt.getUTCDate() === d
    );
  }, msg("meals.plan.errors.weekStart"));

const busyDays = z
  .array(z.number().int().min(1).max(7), msg("meals.plan.errors.busyDays"))
  .max(7, msg("meals.plan.errors.busyDays"))
  .transform((arr) => [...new Set(arr)].sort((a, b) => a - b));

const planPeople = z
  .number(msg("meals.plan.errors.people"))
  .int(msg("meals.plan.errors.people"))
  .min(1, msg("meals.plan.errors.people"))
  .max(PLAN_PEOPLE_MAX, msg("meals.plan.errors.people"));

const planServings = z
  .number(msg("meals.plan.errors.servings"))
  .int(msg("meals.plan.errors.servings"))
  .min(1, msg("meals.plan.errors.servings"))
  .max(PLAN_SERVINGS_MAX, msg("meals.plan.errors.servings"));

export const mealScopeSchema = z.enum(["private", "room"]).default("private");

export const createPlanSchema = z.object({
  scope: mealScopeSchema,
  weekStart: isoDate.transform((v) => startOfWeek(v)),
  mode: z.enum(PLAN_MODES, msg("meals.plan.errors.mode")),
  weekendComplex: z.boolean().default(true),
  people: planPeople,
  busyDays: busyDays.default([1, 2, 3, 4, 5]),
  defaultTemplate: z.enum(PLAN_TEMPLATES).default("full"),
  slotTemplates: z.record(z.string(), z.enum(PLAN_TEMPLATES)).optional(),
  seed: z.number().int().optional(),
  overwrite: z.boolean().default(false),
});

export const savePlanOptionsSchema = z.object({
  planId: idSchema,
  mode: z.enum(PLAN_MODES, msg("meals.plan.errors.mode")),
  weekendComplex: z.boolean(),
  people: planPeople,
  busyDays,
});

export const addPlanItemSchema = z.object({
  planId: idSchema,
  date: isoDate,
  slot: z.enum(PLAN_SLOTS, msg("meals.plan.errors.slot")),
  recipeId: idSchema,
  servings: planServings.optional(),
  cookGroup: z.string().max(40).nullable().optional(),
  position: z.number().int().min(0).max(500).optional(),
});

export const replacePlanItemSchema = z.object({
  itemId: idSchema,
  recipeId: idSchema,
});

export const removePlanItemSchema = z.object({
  itemId: idSchema,
});

export const movePlanItemSchema = z.object({
  itemId: idSchema,
  targetDate: isoDate,
  targetSlot: z.enum(PLAN_SLOTS, msg("meals.plan.errors.slot")),
});

export const setPlanServingsSchema = z.object({
  itemId: idSchema,
  servings: planServings,
});

export const setPlanStatusSchema = z.object({
  planId: idSchema,
  status: z.enum(PLAN_STATUSES),
});

export const deletePlanSchema = z.object({
  planId: idSchema,
});

export const draftPlanSchema = z.object({
  scope: mealScopeSchema,
  weekStart: isoDate.transform((v) => startOfWeek(v)),
  mode: z.enum(PLAN_MODES, msg("meals.plan.errors.mode")),
  weekendComplex: z.boolean().default(true),
  people: planPeople,
  busyDays: busyDays.default([1, 2, 3, 4, 5]),
  defaultTemplate: z.enum(PLAN_TEMPLATES).default("full"),
  recipeIds: z
    .array(idSchema)
    .transform((ids) => [...new Set(ids)])
    .refine(
      (ids) => ids.length >= AI_PLAN_MIN_RECIPES,
      msg("meals.plan.ai.errors.minRecipes"),
    )
    .refine(
      (ids) => ids.length <= AI_PLAN_MAX_RECIPES,
      msg("meals.plan.ai.errors.maxRecipes"),
    ),
});

const aiAppliedItemSchema = z.object({
  date: isoDate,
  slot: z.enum(PLAN_SLOTS, msg("meals.plan.errors.slot")),
  recipeId: idSchema,
  servings: planServings,
  cookGroup: z.string().max(40).nullable(),
  position: z.number().int().min(0).max(500),
});

export const applyAiDraftSchema = z.object({
  scope: mealScopeSchema,
  weekStart: isoDate.transform((v) => startOfWeek(v)),
  mode: z.enum(PLAN_MODES, msg("meals.plan.errors.mode")),
  weekendComplex: z.boolean().default(true),
  people: planPeople,
  busyDays: busyDays.default([1, 2, 3, 4, 5]),
  items: z.array(aiAppliedItemSchema).max(200),
  overwrite: z.boolean().default(false),
});

export const restorePlanItemsSchema = z.object({
  scope: mealScopeSchema,
  weekStart: isoDate.transform((v) => startOfWeek(v)),
  previousPlan: z
    .object({
      mode: z.enum(PLAN_MODES),
      weekendComplex: z.boolean(),
      people: planPeople,
      busyDays,
      status: z.enum(PLAN_STATUSES),
    })
    .nullable(),
  previousItems: z.array(aiAppliedItemSchema).max(200),
});

export type PlanViewMode = "week" | "today";

export type PlanPageView = {
  week: string;
  view: PlanViewMode;
  scope: "private" | "room";
};

/** Đọc ?scope=room|private; giá trị lạ rơi về "private". */
export function parseMealScope(raw: Raw): "private" | "room" {
  return one(raw.scope) === "room" ? "room" : "private";
}

/** Đọc ?week=YYYY-MM-DD&view=today|week&scope=private|room cho /meals/plan; chuẩn hóa week về Thứ Hai. */
export function parsePlanView(raw: Raw, today: string): PlanPageView {
  const rawWeek = one(raw.week);
  const weekParsed = isoDate.safeParse(rawWeek);
  const week = weekParsed.success
    ? startOfWeek(weekParsed.data)
    : startOfWeek(today);
  const view: PlanViewMode = one(raw.view) === "today" ? "today" : "week";
  const scope = parseMealScope(raw);
  return { week, view, scope };
}

export function planPageHref(
  params: { week?: string; view?: PlanViewMode; scope?: "private" | "room" },
  today: string,
): string {
  const sp = new URLSearchParams();
  const currentMonday = startOfWeek(today);
  if (params.week && startOfWeek(params.week) !== currentMonday) {
    sp.set("week", startOfWeek(params.week));
  }
  if (params.view === "today") {
    sp.set("view", "today");
  }
  if (params.scope === "room") {
    sp.set("scope", "room");
  }
  const qs = sp.toString();
  return qs ? `/meals/plan?${qs}` : "/meals/plan";
}

export function shoppingPageHref(scope: "private" | "room" = "private"): string {
  return scope === "room" ? "/meals/shopping?scope=room" : "/meals/shopping";
}

function diffIsoDays(from: string, to: string): number {
  const [y1, m1, d1] = from.split("-").map(Number);
  const [y2, m2, d2] = to.split("-").map(Number);
  return Math.round(
    (Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86_400_000,
  );
}

export const createShoppingListSchema = z
  .object({
    scope: mealScopeSchema,
    name: z
      .string()
      .transform(normalizeRecipeText)
      .refine((v) => chars(v) <= RECIPE_NAME_MAX, msg("meals.shopping.errors.name"))
      .default(""),
    dateFrom: isoDate,
    dateTo: isoDate,
  })
  .refine(
    (v) => {
      const diff = diffIsoDays(v.dateFrom, v.dateTo);
      return diff >= 0 && diff < SHOPPING_MAX_DAYS;
    },
    msg("meals.shopping.errors.dateRange"),
  );

export const refreshShoppingListSchema = z.object({
  listId: idSchema,
  removeStale: z.boolean().default(false),
});

export const renameShoppingListSchema = z.object({
  listId: idSchema,
  name: text(RECIPE_NAME_MAX, "meals.shopping.errors.name"),
});

export const deleteShoppingListSchema = z.object({
  listId: idSchema,
});

const restoreItemSchema = z.object({
  name: text(RECIPE_NAME_MAX, "meals.shopping.errors.name"),
  nameKey: z.string().min(1).max(160),
  qty: z.number().positive().max(RECIPE_QTY_MAX).nullable(),
  unit: z.string().max(RECIPE_UNIT_MAX),
  group: z.enum(SHOPPING_GROUPS),
  source: z.enum(["auto", "manual"]),
  bought: z.boolean(),
  boughtQty: z.number().positive().max(RECIPE_QTY_MAX).nullable(),
  position: z.number().int().min(0).max(500),
});

export const restoreShoppingListSchema = z.object({
  scope: mealScopeSchema,
  name: text(RECIPE_NAME_MAX, "meals.shopping.errors.name"),
  dateFrom: isoDate,
  dateTo: isoDate,
  items: z.array(restoreItemSchema).max(300),
});

export const toggleShoppingItemSchema = z.object({
  itemId: idSchema,
  bought: z.boolean(),
});

export const saveShoppingItemSchema = z.object({
  listId: idSchema,
  itemId: idSchema.optional(),
  name: text(RECIPE_NAME_MAX, "meals.shopping.errors.name"),
  qty: z
    .number(msg("meals.shopping.errors.qty"))
    .positive(msg("meals.shopping.errors.qty"))
    .max(RECIPE_QTY_MAX, msg("meals.shopping.errors.qty"))
    .nullable(),
  unit: z
    .string(msg("meals.shopping.errors.unit"))
    .transform(normalizeRecipeText)
    .refine(
      (v) => chars(v) <= RECIPE_UNIT_MAX,
      msg("meals.shopping.errors.unit"),
    ),
  group: z.enum(SHOPPING_GROUPS, msg("meals.shopping.errors.group")),
});

export const deleteShoppingItemSchema = z.object({
  itemId: idSchema,
});

export const createRoomSchema = z.object({
  name: text(ROOM_NAME_MAX, "meals.room.errors.name"),
});

export const joinRoomSchema = z.object({
  code: z
    .string(msg("meals.room.errors.invalidInvite"))
    .transform(normalizeInviteCode)
    .refine(
      (v) => v.length === ROOM_INVITE_LENGTH,
      msg("meals.room.errors.invalidInvite"),
    ),
});

export const createInviteSchema = z.object({
  roomId: idSchema,
});

export const leaveRoomSchema = z.object({
  roomId: idSchema,
});

export const removeMemberSchema = z.object({
  roomId: idSchema,
  memberUserId: idSchema,
});

export const transferOwnerSchema = z.object({
  roomId: idSchema,
  newOwnerUserId: idSchema,
});

export const deleteRoomSchema = z.object({
  roomId: idSchema,
  confirmName: z.string().transform(normalizeRecipeText),
});

export const claimShoppingItemSchema = z.object({
  itemId: idSchema,
});

export const releaseShoppingItemSchema = z.object({
  itemId: idSchema,
});
