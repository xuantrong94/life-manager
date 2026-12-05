// Logic thuần cho Danh sách đi chợ (Story 5.3, FR-36; AD-6): không chạm DB, không gọi giờ hệ thống, có Vitest.

import { toSearchKey } from "@/lib/search-key";
import {
  canonicalSpoonUnit,
  normalizeRecipeText,
  type RecipeIngredient,
} from "./logic";

export const SHOPPING_GROUPS = [
  "vegetable",
  "meat",
  "seafood",
  "egg_dairy",
  "staple",
  "other",
] as const;
export type ShoppingGroup = (typeof SHOPPING_GROUPS)[number];

export const SHOPPING_MAX_DAYS = 14;
export const SHOPPING_MAX_LISTS = 10;

const NUM_FMT = new Intl.NumberFormat("vi-VN", {
  maximumFractionDigits: 1,
});

const MASS_TO_G: Record<string, number> = {
  g: 1,
  gr: 1,
  gam: 1,
  gram: 1,
  kg: 1000,
  kí: 1000,
  ký: 1000,
  kilogam: 1000,
  kilogram: 1000,
};

const VOL_TO_ML: Record<string, number> = {
  ml: 1,
  l: 1000,
  lít: 1000,
  lit: 1000,
};

const DECIMAL_UNITS = new Set([
  ...Object.keys(MASS_TO_G),
  ...Object.keys(VOL_TO_ML),
  "mg",
  "lạng",
  "thìa cà phê",
  "muỗng cà phê",
  "thìa canh",
  "muỗng canh",
]);

const GROUP_KEYWORDS: Record<Exclude<ShoppingGroup, "other">, readonly string[]> = {
  seafood: [
    "ca ",
    "ca loc",
    "ca hoi",
    "ca basa",
    "ca thu",
    "ca nuc",
    "ca ro",
    "ca dieu hong",
    "ca chep",
    "ca tram",
    "ca bong",
    "ca moi",
    "ca ngu",
    "tom",
    "muc",
    "cua",
    "ngheu",
    "ngao",
    "so ",
    "oc ",
    "hau",
    "bach tuoc",
    "hai san",
    "cha ca",
    "tep",
  ],
  meat: [
    "thit",
    "heo",
    "lon",
    "bo ",
    "thit bo",
    "bap bo",
    "ba chi",
    "ba roi",
    "suon",
    "nac",
    "chan gio",
    "gio ",
    "cha lua",
    "xuc xich",
    "lap xuong",
    "ga ",
    "uc ga",
    "dui ga",
    "canh ga",
    "vit",
    "xuong",
    "pate",
    "gio song",
    "moc",
  ],
  egg_dairy: [
    "trung",
    "sua",
    "pho mai",
    "bo lat",
    "bo thuc vat",
    "kem tuoi",
    "whipping",
    "vang sua",
  ],
  vegetable: [
    "rau",
    "cai",
    "bi do",
    "bi dao",
    "bi ngoi",
    "bi xanh",
    "ca chua",
    "ca tim",
    "ca rot",
    "hanh",
    "toi",
    "ot ",
    "ot chuong",
    "ot hiem",
    "khoai tay",
    "khoai mon",
    "nam ",
    "nam huong",
    "nam rom",
    "nam kim cham",
    "dua leo",
    "dua chuot",
    "muop",
    "bau",
    "dau que",
    "dau dua",
    "dau bap",
    "dau ha lan",
    "bong cai",
    "sup lo",
    "xa lach",
    "gia do",
    "chanh",
    "gung",
    "sa ",
    "nghe",
    "ngo",
    "mui",
    "he ",
    "tia to",
    "kinh gioi",
    "hung",
    "la lot",
    "la chanh",
    "kho qua",
    "muop dang",
    "su hao",
    "su su",
    "bap cai",
    "cu cai",
    "cu den",
    "cu sen",
    "mang",
    "chuoi",
    "tao",
    "cam",
    "thom",
    "dua ",
    "xoai",
    "bo ",
  ],
  staple: [
    "gao",
    "com",
    "bun",
    "pho",
    "mi ",
    "mi tom",
    "mi y",
    "mien",
    "hu tieu",
    "banh pho",
    "banh trang",
    "banh mi",
    "banh canh",
    "bot ",
    "dau xanh",
    "dau den",
    "dau do",
    "dau nanh",
    "dau hu",
    "dau phu",
    "tau hu",
    "nep",
    "yen mach",
    "khoai lang",
    "ngo ngot",
    "bap my",
    "lac",
    "dau phong",
    "me trang",
    "me den",
    "vung",
  ],
};

/** Phân loại nhóm thực phẩm từ tên nguyên liệu bằng bảng từ khóa; không khớp rơi về `other`. */
export function shoppingGroup(name: string): ShoppingGroup {
  const key = ` ${toSearchKey(name)} `;
  // Kiểm tra trứng/sữa trước thịt/hải sản để "trứng gà", "trứng vịt" không rơi vào nhóm thịt.
  for (const group of [
    "egg_dairy",
    "seafood",
    "meat",
    "staple",
    "vegetable",
  ] as const) {
    for (const kw of GROUP_KEYWORDS[group]) {
      const padded = ` ${kw.trim()} `;
      if (key.includes(padded)) return group;
    }
  }
  return "other";
}

function normalizeUnit(unit: string): {
  unit: string;
  factor: number;
} {
  const clean = normalizeRecipeText(unit).toLocaleLowerCase("vi-VN");
  if (!clean) return { unit: "", factor: 1 };
  const spoon = canonicalSpoonUnit(clean);
  if (spoon) return { unit: spoon, factor: 1 };
  if (Object.hasOwn(MASS_TO_G, clean)) {
    return { unit: "g", factor: MASS_TO_G[clean] };
  }
  if (Object.hasOwn(VOL_TO_ML, clean)) {
    return { unit: "ml", factor: VOL_TO_ML[clean] };
  }
  return { unit: clean, factor: 1 };
}

/** Làm tròn lượng đi chợ: đơn vị đếm làm tròn lên số nguyên; khối lượng/thể tích 1 chữ số thập phân. */
export function roundShoppingQty(qty: number, unit: string): number {
  if (!(qty > 0)) return 0;
  const { unit: base } = normalizeUnit(unit);
  if (DECIMAL_UNITS.has(base)) {
    return Math.round(qty * 10) / 10;
  }
  return Math.ceil(qty - 1e-9);
}

/** Định dạng hiển thị lượng đi chợ: `1200 g` → `"1,2 kg"`, `1500 ml` → `"1,5 lít"`, `null` → `""`. */
export function formatShoppingQty(qty: number | null, unit: string): string {
  if (qty === null || !(qty > 0)) return "";
  const { unit: base, factor } = normalizeUnit(unit);
  const scaled = qty * factor;

  if (base === "g" && scaled >= 1000) {
    const kg = Math.round((scaled / 1000) * 10) / 10;
    return `${NUM_FMT.format(kg)} kg`;
  }
  if (base === "ml" && scaled >= 1000) {
    const liters = Math.round((scaled / 1000) * 10) / 10;
    return `${NUM_FMT.format(liters)} lít`;
  }
  const rounded = roundShoppingQty(qty, unit);
  const displayUnit = normalizeRecipeText(unit);
  return displayUnit
    ? `${NUM_FMT.format(rounded)} ${displayUnit}`
    : NUM_FMT.format(rounded);
}

export type RawShoppingRow = {
  name: string;
  qty: number | null;
  unit: string;
};

export type GeneratedShoppingItem = {
  name: string;
  nameKey: string;
  qty: number | null;
  unit: string;
  group: ShoppingGroup;
};

/**
 * Gộp danh sách nguyên liệu thô:
 * - Gộp theo `(toSearchKey(name), đơn vị đã chuẩn hóa)`.
 * - Đổi `g ↔ kg` về `g`, `ml ↔ l` về `ml`, chuẩn hóa đơn vị thìa/muỗng qua `canonicalSpoonUnit`.
 * - "Vừa đủ" (`qty === null`) bị nuốt nếu cùng `nameKey` đã có ít nhất một dòng có số lượng.
 * - Đơn vị khác nhóm (ví dụ `củ` và `g`) không gộp.
 */
export function mergeShoppingItems(
  rows: readonly RawShoppingRow[],
): GeneratedShoppingItem[] {
  const quantifiedByKey = new Map<
    string,
    { name: string; nameKey: string; qty: number; unit: string }
  >();
  const quantifiedNames = new Set<string>();
  const toTasteByName = new Map<string, { name: string; nameKey: string }>();

  for (const row of rows) {
    const name = normalizeRecipeText(row.name);
    const nameKey = toSearchKey(name);
    if (!nameKey) continue;

    if (row.qty === null || !(row.qty > 0)) {
      if (!toTasteByName.has(nameKey)) {
        toTasteByName.set(nameKey, { name, nameKey });
      }
      continue;
    }

    quantifiedNames.add(nameKey);
    const { unit: baseUnit, factor } = normalizeUnit(row.unit);
    const mergeKey = `${nameKey}::${baseUnit}`;
    const scaledQty = row.qty * factor;
    const existing = quantifiedByKey.get(mergeKey);
    if (existing) {
      existing.qty += scaledQty;
    } else {
      quantifiedByKey.set(mergeKey, {
        name,
        nameKey,
        qty: scaledQty,
        unit: baseUnit,
      });
    }
  }

  const merged: GeneratedShoppingItem[] = [];
  for (const entry of quantifiedByKey.values()) {
    merged.push({
      name: entry.name,
      nameKey: entry.nameKey,
      qty: roundShoppingQty(entry.qty, entry.unit),
      unit: entry.unit,
      group: shoppingGroup(entry.name),
    });
  }

  for (const [nameKey, entry] of toTasteByName) {
    if (quantifiedNames.has(nameKey)) continue;
    merged.push({
      name: entry.name,
      nameKey: entry.nameKey,
      qty: null,
      unit: "",
      group: shoppingGroup(entry.name),
    });
  }

  const groupRank = new Map(SHOPPING_GROUPS.map((g, i) => [g, i]));
  merged.sort((a, b) => {
    const ga = groupRank.get(a.group) ?? 99;
    const gb = groupRank.get(b.group) ?? 99;
    if (ga !== gb) return ga - gb;
    return a.name.localeCompare(b.name, "vi-VN");
  });

  return merged;
}

export type ShoppingPlanItemInput = {
  recipeId: string;
  servings: number;
  cookGroup: string | null;
};

export type ShoppingRecipeInput = {
  id: string;
  servings: number;
  ingredients: readonly RecipeIngredient[];
  deleted?: boolean;
};

/**
 * Sinh danh sách nguyên liệu cần mua từ các bữa đã duyệt:
 * - Bỏ gia vị (`kind === "seasoning"`), chỉ lấy nguyên liệu chính (`kind === "main"`).
 * - Nhân theo `item.servings / recipe.servings`.
 * - Cặp bữa dùng chung (cùng `cookGroup !== null` và `recipeId`) chỉ tính một lần.
 * - Công thức đã xóa mềm bị bỏ và đếm vào `deletedMealCount`.
 */
export function buildShoppingItems(
  planItems: readonly ShoppingPlanItemInput[],
  recipesById: ReadonlyMap<string, ShoppingRecipeInput>,
): { items: GeneratedShoppingItem[]; deletedMealCount: number } {
  const seenCookGroups = new Set<string>();
  const rawRows: RawShoppingRow[] = [];
  let deletedMealCount = 0;

  for (const item of planItems) {
    if (item.cookGroup !== null) {
      const pairKey = `${item.cookGroup}::${item.recipeId}`;
      if (seenCookGroups.has(pairKey)) continue;
      seenCookGroups.add(pairKey);
    }

    const recipe = recipesById.get(item.recipeId);
    if (!recipe || recipe.deleted || !(recipe.servings > 0)) {
      deletedMealCount += 1;
      continue;
    }

    const ratio = item.servings / recipe.servings;
    for (const ing of recipe.ingredients) {
      if (ing.kind !== "main") continue;
      if (ing.toTaste || ing.qty === null) {
        rawRows.push({ name: ing.name, qty: null, unit: "" });
      } else {
        rawRows.push({
          name: ing.name,
          qty: ing.qty * ratio,
          unit: ing.unit,
        });
      }
    }
  }

  return {
    items: mergeShoppingItems(rawRows),
    deletedMealCount,
  };
}

export type ExistingShoppingItem = {
  id: string;
  name: string;
  nameKey: string;
  qty: number | null;
  unit: string;
  group: ShoppingGroup;
  source: "auto" | "manual";
  bought: boolean;
  boughtQty: number | null;
};

export type ShoppingDiffUpdate = {
  id: string;
  qty: number | null;
  unit: string;
  boughtQty: number | null;
};

export type ShoppingDiffResult = {
  toInsert: GeneratedShoppingItem[];
  toUpdate: ShoppingDiffUpdate[];
  /** Các dòng tự sinh chưa mua không còn trong thực đơn mới (hỏi người dùng trước khi xóa). */
  staleItems: ExistingShoppingItem[];
};

/**
 * So sánh danh sách hiện có với danh sách mới sinh từ thực đơn:
 * - Giữ nguyên mọi mục `manual` và mọi mục đã `bought`.
 * - Mục `auto` còn trong thực đơn mới: cập nhật `qty`; nếu đã mua thì giữ `boughtQty` (để hiện "Còn thiếu").
 * - Mục `auto` chưa mua không còn trong thực đơn mới: đưa vào `staleItems` để hỏi người dùng.
 */
export function diffShoppingItems(
  existing: readonly ExistingShoppingItem[],
  fresh: readonly GeneratedShoppingItem[],
): ShoppingDiffResult {
  const keyOf = (nameKey: string, unit: string) =>
    `${nameKey}::${normalizeUnit(unit).unit}`;

  const existingAutoByKey = new Map<string, ExistingShoppingItem>();
  for (const item of existing) {
    if (item.source === "auto") {
      existingAutoByKey.set(keyOf(item.nameKey, item.unit), item);
    }
  }

  const matchedIds = new Set<string>();
  const toInsert: GeneratedShoppingItem[] = [];
  const toUpdate: ShoppingDiffUpdate[] = [];

  for (const next of fresh) {
    const match = existingAutoByKey.get(keyOf(next.nameKey, next.unit));
    if (!match) {
      toInsert.push(next);
      continue;
    }
    matchedIds.add(match.id);
    const boughtQty = match.bought ? (match.boughtQty ?? match.qty) : null;
    if (
      match.qty !== next.qty ||
      match.unit !== next.unit ||
      match.boughtQty !== boughtQty
    ) {
      toUpdate.push({
        id: match.id,
        qty: next.qty,
        unit: next.unit,
        boughtQty,
      });
    }
  }

  const staleItems = existing.filter(
    (item) =>
      item.source === "auto" && !item.bought && !matchedIds.has(item.id),
  );

  return { toInsert, toUpdate, staleItems };
}

/** Xuất danh sách đi chợ dạng chữ thuần (nhóm theo phân loại) để dán vào Zalo hoặc Ghi chú. */
export function shoppingToText(
  items: readonly {
    name: string;
    qty: number | null;
    unit: string;
    group: ShoppingGroup;
    bought: boolean;
  }[],
  groupLabels: Record<ShoppingGroup, string>,
): string {
  const unbought = items.filter((i) => !i.bought);
  if (unbought.length === 0) return "";

  const byGroup = new Map<ShoppingGroup, typeof unbought>();
  for (const item of unbought) {
    const list = byGroup.get(item.group);
    if (list) list.push(item);
    else byGroup.set(item.group, [item]);
  }

  const lines: string[] = [];
  for (const group of SHOPPING_GROUPS) {
    const list = byGroup.get(group);
    if (!list || list.length === 0) continue;
    lines.push(`${groupLabels[group]}:`);
    for (const item of list) {
      const qtyText = formatShoppingQty(item.qty, item.unit);
      lines.push(qtyText ? `- ${item.name} (${qtyText})` : `- ${item.name}`);
    }
    lines.push("");
  }

  return lines.join("\n").trim();
}
