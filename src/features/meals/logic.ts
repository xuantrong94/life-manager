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
  /** Người tạo chọn mục trong bảng dinh dưỡng; 0 là không tính calo; bỏ trống là tự nhận theo tên. */
  foodId?: number;
  /** Người tạo nhập: gam lúc mua của cả dòng. */
  grams?: number;
};

/** Một bước làm có cấu trúc (Story 5.13). */
export type RecipeStep = {
  title: string;
  text: string;
  imageIds: string[];
};

export const RECIPE_STEPS_MAX_COUNT = 50;
export const RECIPE_STEP_TITLE_MAX = 120;
export const RECIPE_STEP_TEXT_MAX = 2000;
export const RECIPE_MAX_IMAGES = 40;

/** Công thức trả cho giao diện: không có id người tạo, chỉ có cờ `isMine`. */
export type RecipeRecord = {
  id: string;
  name: string;
  servings: number;
  dishType: DishType;
  ingredients: RecipeIngredient[];
  steps: RecipeStep[];
  thumbnailImageId: string | null;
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

/** Bỏ tiền tố đánh số lặp ở đầu tên bước ("Bước 1: Sơ chế" -> "Sơ chế", "1. Ướp" -> "Ướp"). */
export function stripLeadingStepNumber(title: string): string {
  const cleaned = normalizeRecipeText(title);
  if (!cleaned) return "";
  const stripped = cleaned
    .replace(/^(?:bước|step)\s*\d+\s*(?:[:.\-–—)\s]+|$)/iu, "")
    .replace(/^\d+\s*[:.\-–—)]\s*/u, "")
    .trim();
  return stripped;
}

// ===== Lấy công thức từ link (Story 5.7 & 5.13) =====

/** Một bước trong bản nháp lấy từ link (trước khi ký URL ảnh). */
export type DraftStep = {
  title: string;
  text: string;
  imageUrls: string[];
};

/** Nguyên liệu đọc từ một dòng chữ; `unparsed` là dòng người dùng phải tự bổ sung. */
export type DraftIngredient = {
  name: string;
  qty: number | null;
  unit: string;
  toTaste: boolean;
  unparsed: boolean;
};

/** Bản nháp đọc từ trang: chưa lưu, người dùng kiểm tra trong biểu mẫu. */
export type RecipeDraft = {
  name: string;
  servings: number | null;
  ingredients: DraftIngredient[];
  steps: DraftStep[];
  thumbnailUrl: string | null;
  totalMinutes: number | null;
  /** Có phần bị cắt bớt cho vừa giới hạn của biểu mẫu. */
  truncated: boolean;
};

// Trùng với giới hạn ở schema.ts (logic.ts không import ngược schema).
const DRAFT_LIMITS = {
  name: 80,
  ingredients: 50,
  unit: 20,
  qty: 100_000,
  servings: 100,
  stepsCount: RECIPE_STEPS_MAX_COUNT,
  stepTitle: RECIPE_STEP_TITLE_MAX,
  stepText: RECIPE_STEP_TEXT_MAX,
  images: RECIPE_MAX_IMAGES,
  minutes: 1440,
};

/** Các cách viết cỡ thìa/muỗng quy về cỡ chuẩn ("cà phê" = 5 ml, "canh" = 15 ml). Nguồn chung cho tách dòng và tính calo. */
export const SPOON_SIZE_SPELLINGS = {
  "cà phê": [
    "cà phê",
    "ca phe",
    "cà fê",
    "cafe",
    "café",
    "cafê",
    "cfe",
    "cf",
  ],
  canh: ["canh", "súp"],
} as const;

const SPOON_SIZE_TO_CANONICAL = new Map<string, "cà phê" | "canh">(
  (
    Object.entries(SPOON_SIZE_SPELLINGS) as [
      "cà phê" | "canh",
      readonly string[],
    ][]
  ).flatMap(([canonical, spellings]) =>
    spellings.map((s) => [s, canonical] as const),
  ),
);

/** Đưa đơn vị thìa/muỗng về dạng chuẩn ("thìa|muỗng cà phê|canh"); không phải cỡ thìa/muỗng thì trả null. */
export function canonicalSpoonUnit(unit: string): string | null {
  const normalized = normalizeRecipeText(unit).toLocaleLowerCase("vi-VN");
  let prefix: "thìa" | "muỗng" | null = null;
  let rest = "";
  if (normalized.startsWith("thìa ")) {
    prefix = "thìa";
    rest = normalized.slice("thìa ".length);
  } else if (normalized.startsWith("muỗng ")) {
    prefix = "muỗng";
    rest = normalized.slice("muỗng ".length);
  } else {
    return null;
  }
  const canonical = SPOON_SIZE_TO_CANONICAL.get(rest);
  return canonical ? `${prefix} ${canonical}` : null;
}

const SPOON_UNITS = Object.values(SPOON_SIZE_SPELLINGS)
  .flat()
  .sort((a, b) => b.length - a.length)
  .flatMap((size) => [`muỗng ${size}`, `thìa ${size}`]);

/** Đơn vị hay gặp; cụm dài đứng trước để "muỗng canh" không bị cắt thành "muỗng". */
const UNIT_PATTERN = [
  ...SPOON_UNITS,
  "muỗng",
  "thìa",
  "gram",
  "gam",
  "gr",
  "kg",
  "mg",
  "ml",
  "lít",
  "lạng",
  "quả",
  "trái",
  "củ",
  "nhánh",
  "tép",
  "cây",
  "chén",
  "bát",
  "gói",
  "hộp",
  "lon",
  "miếng",
  "con",
  "cái",
  "tai",
  "khúc",
  "lát",
  "cốc",
  "ly",
  "nắm",
  "bìa",
  "bó",
  "lá",
  "g",
  "l",
].join("|");

const DRAFT_LINE_MAX = 200;

const QTY = String.raw`(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:[.,]\d+)*)`;
const UNIT = `(${UNIT_PATTERN})(?=$|[\\s.,;)])\\.?`;
const QTY_FIRST = new RegExp(`^${QTY}\\s*${UNIT}\\s+(.+)$`, "iu");
const NAME_FIRST = new RegExp(
  `^(\\D+?)(?:\\s*[:–-]\\s*|\\s+)${QTY}\\s*${UNIT}$`,
  "iu",
);
const TO_TASTE =
  /^(.*?)[\s:,(–-]+(?:vừa (?:đủ|ăn)|(?:1|một)\s+ít)\)?\.?$/iu;

/** "1,5", "1.000" (phân cách nghìn), "1/2", "1 1/2". */
function draftNumber(text: string): number {
  const mixed = /^(?:(\d+)\s+)?(\d+)\/(\d+)$/.exec(text);
  if (mixed) {
    const [, whole = "0", top, bottom] = mixed;
    const value = Number(whole) + Number(top) / Number(bottom);
    return Math.round(value * 1000) / 1000;
  }
  return parseQuantity(
    /^[1-9]\d{0,2}(\.\d{3})+$/.test(text) ? text.replace(/\./g, "") : text,
  );
}

function cut(text: string, max: number): string {
  return [...text].slice(0, max).join("").trim();
}

/** Tách một dòng nguyên liệu. Không chắc thì giữ cả dòng làm tên và để người dùng bổ sung. */
export function parseIngredientLine(line: string): DraftIngredient {
  const text = normalizeRecipeText(line)
    .replace(/^[-–•*+]\s*/, "")
    .replace(/[;,]$/, "");
  const item = (patch: Partial<DraftIngredient>): DraftIngredient => ({
    name: cut(text, DRAFT_LIMITS.name),
    qty: null,
    unit: "",
    toTaste: false,
    unparsed: false,
    ...patch,
  });
  // Dòng quá dài chắc chắn không phải một nguyên liệu; bỏ qua để trang xấu không làm biểu thức chạy lâu.
  if (text.length > DRAFT_LINE_MAX) return item({ unparsed: true });
  const taste = TO_TASTE.exec(text);
  if (taste && taste[1] && !/\d/.test(taste[1])) {
    return item({
      name: cut(taste[1].replace(/[\s:,(–-]+$/, ""), DRAFT_LIMITS.name),
      toTaste: true,
    });
  }
  const first = QTY_FIRST.exec(text);
  const last = first ? null : NAME_FIRST.exec(text);
  const found = first
    ? { qty: first[1], unit: first[2], name: first[3] }
    : last
      ? { name: last[1], qty: last[2], unit: last[3] }
      : null;
  if (found) {
    const qty = draftNumber(found.qty);
    // Tên còn dính khoảng số ("2 - 3 kg thịt") thì coi như chưa tách được.
    if (
      qty > 0 &&
      qty <= DRAFT_LIMITS.qty &&
      !/^[-–~]/.test(found.name) &&
      !/[-–~]\s*$/.test(found.name)
    ) {
      const rawUnit = found.unit.toLocaleLowerCase("vi-VN");
      return item({
        name: cut(found.name, DRAFT_LIMITS.name),
        qty,
        unit: canonicalSpoonUnit(rawUnit) ?? rawUnit,
      });
    }
  }
  return item({ unparsed: true });
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  ndash: "–",
  mdash: "—",
  hellip: "…",
};

const ACCENTS: Record<string, string> = {
  grave: "̀",
  acute: "́",
  circ: "̂",
  tilde: "̃",
};

/** Chữ thuần từ một giá trị có thể lẫn HTML: bỏ thẻ, giải mã ký tự. Kết quả chỉ hiện trong ô nhập. */
function plainText(value: unknown): string {
  if (typeof value !== "string") return "";
  return value
    .replace(/<\s*(br|\/p|\/li|\/div)\b[^<>]*>/gi, "\n")
    .replace(/<[^<>]*>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
      if (name.startsWith("#")) {
        const code = /^#x/i.test(name)
          ? parseInt(name.slice(2), 16)
          : Number(name.slice(1));
        return code <= 0x10ffff ? String.fromCodePoint(code) : whole;
      }
      const accent = /^([a-z])(grave|acute|circ|tilde)$/i.exec(name);
      if (accent) return accent[1] + ACCENTS[accent[2].toLowerCase()];
      return NAMED_ENTITIES[name.toLowerCase()] ?? whole;
    })
    .normalize("NFC")
    .trim();
}

/** Nội dung các thẻ `<script type="application/ld+json">`; đi bằng indexOf để trang xấu không làm chậm. */
function jsonLdBlocks(html: string): string[] {
  const blocks: string[] = [];
  const lower = html.toLowerCase();
  const open = /<script\b([^<>]{0,500})>/g;
  for (let m = open.exec(lower); m; m = open.exec(lower)) {
    const end = lower.indexOf("</script", open.lastIndex);
    if (end === -1) break;
    if (/type\s*=\s*["']?application\/ld\+json/.test(m[1])) {
      blocks.push(html.slice(open.lastIndex, end));
    }
    open.lastIndex = end;
  }
  return blocks;
}

type Node = Record<string, unknown>;

const isNode = (v: unknown): v is Node =>
  typeof v === "object" && v !== null && !Array.isArray(v);

function isRecipeType(type: unknown): boolean {
  return (Array.isArray(type) ? type : [type]).includes("Recipe");
}

function findRecipeNode(value: unknown, depth = 0): Node | null {
  if (depth > 8) return null;
  if (Array.isArray(value)) {
    for (const child of value) {
      const found = findRecipeNode(child, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (!isNode(value)) return null;
  if (isRecipeType(value["@type"])) return value;
  return (
    findRecipeNode(value["@graph"], depth + 1) ??
    findRecipeNode(value.mainEntity, depth + 1)
  );
}

/** Chuẩn hóa nội dung bước: giữ các đoạn cách nhau bằng \n, bỏ khoảng trắng thừa từng dòng. */
function normalizeStepParagraphs(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => normalizeRecipeText(line))
    .filter(Boolean)
    .join("\n");
}

/** Rút danh sách URL ảnh http(s) từ chuỗi, mảng hoặc ImageObject của JSON-LD. */
function extractImageUrls(value: unknown, depth = 0): string[] {
  if (depth > 4 || value == null) return [];
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          return [parsed.href];
        }
      } catch {
        return [];
      }
    }
    return [];
  }
  if (Array.isArray(value)) {
    const out: string[] = [];
    const seen = new Set<string>();
    for (const child of value) {
      for (const u of extractImageUrls(child, depth + 1)) {
        if (!seen.has(u)) {
          seen.add(u);
          out.push(u);
        }
      }
    }
    return out;
  }
  if (isNode(value)) {
    const candidate = value.url ?? value.contentUrl;
    if (candidate !== undefined) return extractImageUrls(candidate, depth + 1);
  }
  return [];
}

/** Các bước làm từ chuỗi, danh sách, HowToStep hoặc HowToSection; giữ tên, đoạn và ảnh từng bước. */
function extractSteps(value: unknown, depth = 0): DraftStep[] {
  if (depth > 6 || value == null) return [];
  if (typeof value === "string") {
    return plainText(value)
      .split("\n")
      .map(normalizeRecipeText)
      .filter(Boolean)
      .map((line) => ({ title: "", text: line, imageUrls: [] }));
  }
  if (Array.isArray(value)) {
    return value.flatMap((child) => extractSteps(child, depth + 1));
  }
  if (!isNode(value)) return [];
  if (value.itemListElement !== undefined) {
    return extractSteps(value.itemListElement, depth + 1);
  }
  const rawTitle = normalizeRecipeText(plainText(value.name));
  const title = stripLeadingStepNumber(rawTitle);
  const text = normalizeStepParagraphs(plainText(value.text));
  const imageUrls = extractImageUrls(value.image);
  // Nếu text trùng hệt tên bước thì giữ ở phần text, tránh lặp.
  const finalTitle =
    title && text && title.toLocaleLowerCase("vi-VN") === text.toLocaleLowerCase("vi-VN")
      ? ""
      : title;
  if (!finalTitle && !text && imageUrls.length === 0) return [];
  return [{ title: finalTitle, text, imageUrls }];
}

/** Thời lượng ISO 8601 ("PT1H30M") thành phút; ngoài 1–1440 hoặc không đọc được là null. */
function isoMinutes(value: unknown): number | null {
  if (typeof value !== "string") return null;
  const m = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:\d+S)?)?$/i.exec(
    value.trim(),
  );
  if (!m) return null;
  const total =
    Number(m[1] ?? 0) * 1440 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
  return total >= 1 && total <= DRAFT_LIMITS.minutes ? total : null;
}

/** Số suất chỉ nhận khi trang ghi đúng một số ("4 người"); "4-6" để người dùng tự điền. */
function readServings(value: unknown): number | null {
  const found = new Set(
    (Array.isArray(value) ? value : [value]).flatMap(
      (v) => String(v ?? "").match(/\d+/g) ?? [],
    ),
  );
  if (found.size !== 1) return null;
  const n = Number([...found][0]);
  return n >= 1 && n <= DRAFT_LIMITS.servings ? n : null;
}

/** Đọc công thức từ nhãn dữ liệu JSON-LD của trang; thiếu tên hoặc nguyên liệu thì null. */
export function findRecipeJsonLd(html: string): RecipeDraft | null {
  for (const block of jsonLdBlocks(html)) {
    let data: unknown;
    try {
      data = JSON.parse(block.trim());
    } catch {
      continue;
    }
    const node = findRecipeNode(data);
    if (!node) continue;
    const rawName = normalizeRecipeText(plainText(node.name));
    const list = node.recipeIngredient ?? node.ingredients;
    const lines = (Array.isArray(list) ? list : [])
      .map((v) => normalizeRecipeText(plainText(v)))
      .filter(Boolean);
    if (!rawName || lines.length === 0) continue;

    const rawThumb = extractImageUrls(node.image)[0] ?? null;
    const rawSteps = extractSteps(node.recipeInstructions);

    let stepTruncated = rawSteps.length > DRAFT_LIMITS.stepsCount;
    let remainingImages = DRAFT_LIMITS.images - (rawThumb ? 1 : 0);
    const steps: DraftStep[] = [];
    for (const step of rawSteps.slice(0, DRAFT_LIMITS.stepsCount)) {
      if (
        [...step.title].length > DRAFT_LIMITS.stepTitle ||
        [...step.text].length > DRAFT_LIMITS.stepText
      ) {
        stepTruncated = true;
      }
      const allowedCount = Math.max(0, remainingImages);
      if (step.imageUrls.length > allowedCount) {
        stepTruncated = true;
      }
      const keptImages = step.imageUrls.slice(0, allowedCount);
      remainingImages -= keptImages.length;
      steps.push({
        title: cut(step.title, DRAFT_LIMITS.stepTitle),
        text: cut(step.text, DRAFT_LIMITS.stepText),
        imageUrls: keptImages,
      });
    }

    return {
      name: cut(rawName, DRAFT_LIMITS.name),
      servings: readServings(node.recipeYield),
      ingredients: lines
        .slice(0, DRAFT_LIMITS.ingredients)
        .map(parseIngredientLine),
      steps,
      thumbnailUrl: rawThumb,
      totalMinutes:
        isoMinutes(node.totalTime) ??
        (isoMinutes(node.prepTime) !== null &&
        isoMinutes(node.cookTime) !== null
          ? isoMinutes(
              `PT${isoMinutes(node.prepTime)! + isoMinutes(node.cookTime)!}M`,
            )
          : null),
      truncated:
        [...rawName].length > DRAFT_LIMITS.name ||
        lines.length > DRAFT_LIMITS.ingredients ||
        stepTruncated ||
        lines.some((line) => [...line].length > DRAFT_LIMITS.name + 25),
    };
  }
  return null;
}

/** Mẫu đường dẫn của robots.txt (`*` là chuỗi bất kỳ, `$` là hết đường dẫn); so không dùng regex để khỏi bị làm chậm. */
function robotsMatch(pattern: string, path: string): boolean {
  const anchored = pattern.endsWith("$");
  const parts = (anchored ? pattern.slice(0, -1) : pattern).split("*");
  if (!path.startsWith(parts[0])) return false;
  let at = parts[0].length;
  for (let i = 1; i < parts.length; i += 1) {
    const last = i === parts.length - 1;
    if (anchored && last) {
      return path.endsWith(parts[i]) && path.length - parts[i].length >= at;
    }
    const next = path.indexOf(parts[i], at);
    if (next === -1) return false;
    at = next + parts[i].length;
  }
  return !anchored || at === path.length;
}

/**
 * robots.txt có cho bot `agent` đọc `path` không. Nhóm ghi tên bot thắng nhóm `*`;
 * trong nhóm, luật khớp dài nhất thắng, bằng nhau thì cho phép.
 */
export function robotsAllows(
  text: string,
  path: string,
  agent: string,
): boolean {
  type Group = { agents: string[]; rules: { allow: boolean; path: string }[] };
  const groups: Group[] = [];
  let current: Group | null = null;
  let collectingAgents = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.split("#")[0];
    const colon = line.indexOf(":");
    if (colon === -1) continue;
    const key = line.slice(0, colon).trim().toLowerCase();
    const value = line.slice(colon + 1).trim();
    if (key === "user-agent") {
      if (!current || !collectingAgents) {
        current = { agents: [], rules: [] };
        groups.push(current);
        collectingAgents = true;
      }
      current.agents.push(value.toLowerCase());
    } else if (key === "allow" || key === "disallow") {
      collectingAgents = false;
      if (current && value) {
        current.rules.push({ allow: key === "allow", path: value });
      }
    }
  }
  const token = agent.split("/")[0].toLowerCase();
  const named = groups.filter((g) => g.agents.includes(token));
  const chosen = named.length
    ? named
    : groups.filter((g) => g.agents.includes("*"));
  let best = { allow: true, length: -1 };
  for (const rule of chosen.flatMap((g) => g.rules)) {
    const length = rule.path.length;
    if (
      (length > best.length || (length === best.length && rule.allow)) &&
      robotsMatch(rule.path, path)
    ) {
      best = { allow: rule.allow, length };
    }
  }
  return best.allow;
}
