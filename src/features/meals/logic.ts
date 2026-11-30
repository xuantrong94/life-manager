// Logic thuần của khu vực Thực đơn (AD-6): không chạm DB, có Vitest.

export const DISH_TYPES = [
  "starch",
  "savory",
  "soup",
  "vegetable",
  "one_bowl",
  "snack",
] as const;
export type DishType = (typeof DISH_TYPES)[number];

export const EFFORTS = ["quick", "medium", "elaborate"] as const;
export type Effort = (typeof EFFORTS)[number];

export const KEEPS = ["keeps", "eat_fresh"] as const;
export type Keeps = (typeof KEEPS)[number];

export const INGREDIENT_KINDS = ["main", "seasoning"] as const;
export type IngredientKind = (typeof INGREDIENT_KINDS)[number];

export type RecipeIngredient = {
  name: string;
  /** null khi lượng là "vừa đủ". */
  qty: number | null;
  unit: string;
  toTaste: boolean;
  kind: IngredientKind;
};

/** Công thức trả cho giao diện: không có id người tạo, chỉ có cờ `isMine`. */
export type RecipeRecord = {
  id: string;
  name: string;
  servings: number;
  dishType: DishType;
  ingredients: RecipeIngredient[];
  steps: string;
  totalMinutes: number | null;
  activeMinutes: number | null;
  effort: Effort;
  keeps: Keeps;
  tags: string[];
  sourceUrl: string | null;
  isMine: boolean;
};

/** Gia vị hay gặp. So khớp có dấu để không nhầm chữ khác nghĩa. */
export const RECIPE_SEASONINGS = [
  "muối",
  "đường",
  "nước mắm",
  "mắm tôm",
  "tiêu",
  "dầu ăn",
  "dầu mè",
  "dầu hào",
  "dầu ô liu",
  "mỡ",
  "hạt nêm",
  "bột nêm",
  "bột canh",
  "bột ngọt",
  "mì chính",
  "nước tương",
  "xì dầu",
  "giấm",
  "tương ớt",
  "tương cà",
  "tương đen",
  "ngũ vị hương",
  "bột nghệ",
  "bột ớt",
  "sa tế",
  "mật ong",
  "nước màu",
] as const;

/** Chuẩn hóa chữ người dùng nhập: Unicode dựng sẵn, bỏ khoảng trắng thừa. */
export function normalizeRecipeText(value: string): string {
  return value.normalize("NFC").trim().replace(/\s+/g, " ");
}

/** Gợi ý một nguyên liệu là gia vị: trùng tên hoặc bắt đầu bằng tên gia vị ("đường phèn"). */
export function isSeasoningName(name: string): boolean {
  const key = normalizeRecipeText(name).toLocaleLowerCase("vi-VN");
  return RECIPE_SEASONINGS.some((s) => key === s || key.startsWith(`${s} `));
}

/** Khóa tìm kiếm: chữ thường, bỏ dấu tiếng Việt (gồm cả đ). */
export function toRecipeSearchKey(value: string): string {
  return normalizeRecipeText(value)
    .toLocaleLowerCase("vi-VN")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d");
}

const TRACKING_PARAM = /^(utm_.*|fbclid|gclid)$/i;

/**
 * Kiểm và chuẩn hóa link nguồn. Chỉ nhận http/https không kèm tài khoản.
 * `url` để mở, `key` để chống trùng (bỏ giao thức, www, dấu / cuối, phần sau #, tham số theo dõi).
 */
export function normalizeSourceUrl(
  value: string,
): { url: string; key: string } | null {
  let parsed: URL;
  try {
    parsed = new URL(value.trim());
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  if (parsed.username || parsed.password || !parsed.hostname.includes(".")) {
    return null;
  }
  const params = new URLSearchParams(
    [...parsed.searchParams].filter(([k]) => !TRACKING_PARAM.test(k)),
  );
  params.sort();
  const query = params.toString();
  const host = parsed.host.replace(/^www\./, "");
  const path = parsed.pathname.replace(/\/+$/, "");
  return { url: parsed.href, key: `${host}${path}${query ? `?${query}` : ""}` };
}

/** Bảo quản mặc định theo loại món: canh và rau nên ăn ngay. */
export function defaultKeeps(dishType: DishType | null): Keeps {
  return dishType === "soup" || dishType === "vegetable"
    ? "eat_fresh"
    : "keeps";
}

/** Đọc số lượng người dùng gõ, nhận cả dấu phẩy thập phân. Không phải số thì NaN. */
export function parseQuantity(value: string): number {
  const text = value.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(text) ? Number(text) : Number.NaN;
}

/** Cách làm: mỗi dòng có chữ là một bước. */
export function splitSteps(steps: string): string[] {
  return steps
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}
