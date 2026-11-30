import { eq, sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

type Page = { status?: number; body?: string } | { reason: string };
const web = vi.hoisted(() => ({
  pages: new Map<string, unknown>(),
  calls: [] as string[],
}));

// Không gọi mạng: thay hàm tải bằng bảng trang mẫu, vẫn hỏi `allow` như hàm thật.
vi.mock("@/lib/safe-fetch", () => ({
  RECIPE_BOT_AGENT: "LifeManagerRecipeBot/1.0",
  fetchPublicPage: async (
    url: string,
    options: { allow?: (u: URL) => Promise<boolean> },
  ) => {
    if (options.allow && !(await options.allow(new URL(url)))) {
      return { ok: false, reason: "denied" };
    }
    web.calls.push(url);
    const page = (web.pages.get(url) ?? { status: 404 }) as Page;
    if ("reason" in page) return { ok: false, reason: page.reason };
    return { ok: true, url, status: page.status ?? 200, body: page.body ?? "" };
  },
}));

import { mealImportAttempts, mealRecipes } from "@/db/schema";
import {
  createRecipeAction,
  importRecipeAction,
} from "@/features/meals/actions";
import { getImportQuota } from "@/features/meals/queries";
import { MAX_IMPORTS_PER_DAY } from "@/features/meals/schema";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;
const LINK = "https://example.com/thit-kho";
const ROBOTS = "https://example.com/robots.txt";
const html = `<script type="application/ld+json">${JSON.stringify({
  "@type": "Recipe",
  name: "Thịt kho",
  recipeIngredient: ["600g thịt"],
})}</script>`;

const run = async (url = LINK) => {
  const res = await importRecipeAction({ url });
  if (!res.ok) throw new Error(res.error.message);
  return res.data;
};

beforeEach(async () => {
  await db.delete(mealRecipes);
  web.pages.clear();
  web.calls.length = 0;
  web.pages.set(LINK, { body: html });
  A = await createUser("import-a");
  B = await createUser("import-b");
  asUser(A);
});

afterAll(() => asUser(null));

describe("importRecipeAction", () => {
  it("trả bản nháp, trừ một lượt, không tạo công thức", async () => {
    expect(await run()).toMatchObject({
      status: "ok",
      sourceUrl: LINK,
      host: "example.com",
      remaining: MAX_IMPORTS_PER_DAY - 1,
      draft: { name: "Thịt kho" },
    });
    expect(await db.select().from(mealRecipes)).toHaveLength(0);
    expect(web.calls).toEqual([ROBOTS, LINK]);
  });

  it("link sai và link đã có: không truy cập, không tính lượt", async () => {
    for (const url of ["thit kho", "javascript:alert(1)", ""]) {
      expect((await importRecipeAction({ url })).ok).toBe(false);
    }
    await createRecipeAction({
      name: "Đã có",
      servings: 2,
      dishType: "savory",
      ingredients: [
        { name: "a", qty: 1, unit: "g", toTaste: false, kind: "main" },
      ],
      steps: "x",
      totalMinutes: null,
      activeMinutes: null,
      effort: "quick",
      keeps: "keeps",
      tags: [],
      sourceUrl: LINK,
    });
    asUser(B);
    expect(await run(`${LINK}/?utm_source=a`)).toMatchObject({
      status: "duplicate",
      duplicate: { name: "Đã có" },
      remaining: MAX_IMPORTS_PER_DAY,
    });
    expect(web.calls).toEqual([]);
  });

  it("robots.txt: cấm, bị từ chối, lỗi máy chủ thì không tải trang; 404 thì được", async () => {
    for (const robots of [
      { body: "User-agent: *\nDisallow: /" },
      { status: 403 },
      { status: 429 },
      { status: 503 },
    ]) {
      web.calls.length = 0;
      web.pages.set(ROBOTS, robots);
      expect(await run()).toMatchObject({ status: "robots" });
      expect(web.calls).toEqual([ROBOTS]);
    }
    web.pages.set(ROBOTS, { reason: "network" });
    expect(await run()).toMatchObject({ status: "fetch_failed" });
    web.pages.set(ROBOTS, { status: 404 });
    expect(await run()).toMatchObject({ status: "ok" });
  });

  it("không có dữ liệu, trang lỗi, địa chỉ bị chặn; đều tính lượt", async () => {
    web.pages.set(LINK, { body: "<p>bài viết</p>" });
    expect(await run()).toMatchObject({ status: "no_data" });
    web.pages.set(LINK, { status: 500 });
    expect(await run()).toMatchObject({ status: "fetch_failed" });
    web.pages.set(LINK, { reason: "blocked" });
    expect(await run()).toMatchObject({ status: "fetch_failed" });
    expect(await getImportQuota(A.id)).toBe(MAX_IMPORTS_PER_DAY - 3);
  });

  it("20 lượt trong 24 giờ, đúng cả khi gọi đồng thời; riêng từng người", async () => {
    await db
      .insert(mealImportAttempts)
      .values(Array(MAX_IMPORTS_PER_DAY - 2).fill({ userId: A.id }));
    const results = await Promise.all([1, 2, 3, 4, 5].map(() => run()));
    expect(results.filter((r) => r.status === "ok")).toHaveLength(2);
    expect(results.filter((r) => r.status === "quota")).toHaveLength(3);
    expect(await getImportQuota(A.id)).toBe(0);
    expect(await getImportQuota(B.id)).toBe(MAX_IMPORTS_PER_DAY);
    asUser(B);
    expect(await run()).toMatchObject({ status: "ok" });
  });

  it("lượt cũ hơn 24 giờ không tính và được dọn; chỉ lưu người dùng, thời điểm", async () => {
    await db
      .insert(mealImportAttempts)
      .values(Array(MAX_IMPORTS_PER_DAY).fill({ userId: A.id }));
    await db.execute(
      sql`update meal_import_attempts set created_at = now() - interval '25 hours'`,
    );
    expect(await getImportQuota(A.id)).toBe(MAX_IMPORTS_PER_DAY);
    expect(await run()).toMatchObject({ status: "ok" });
    const rows = await db
      .select()
      .from(mealImportAttempts)
      .where(eq(mealImportAttempts.userId, A.id));
    expect(rows).toHaveLength(1);
    expect(Object.keys(rows[0]).sort()).toEqual(["createdAt", "id", "userId"]);
  });

  it("chưa đăng nhập không lấy được", async () => {
    asUser(null);
    expect((await importRecipeAction({ url: LINK })).ok).toBe(false);
    expect(web.calls).toEqual([]);
  });
});
