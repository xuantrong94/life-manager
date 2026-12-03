import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { mealPlanItems, mealRecipes, users } from "@/db/schema";
import {
  createRecipeAction,
  deleteRecipeAction,
  restoreRecipeAction,
  updateRecipeAction,
} from "@/features/meals/actions";
import { getRecipe, listRecipes } from "@/features/meals/queries";
import { MAX_RECIPES_PER_USER, parseRecipeView } from "@/features/meals/schema";
import { db } from "@/lib/db";
import { t } from "@/lib/i18n/vi";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

const input = (patch: Record<string, unknown> = {}) => ({
  name: "Thịt kho trứng",
  servings: 4,
  dishType: "savory",
  ingredients: [
    { name: "Thịt", qty: 1.5, unit: "kg", toTaste: false, kind: "main" },
    { name: "Đường", qty: null, unit: "", toTaste: true, kind: "seasoning" },
  ],
  steps: [
    { title: "Ướp", text: "Ướp thịt", imageIds: [] },
    { title: "", text: "Kho", imageIds: [] },
  ],
  totalMinutes: 60,
  activeMinutes: 20,
  effort: "medium",
  keeps: "keeps",
  tags: ["món Việt"],
  sourceUrl: "",
  ...patch,
});

async function create(patch: Record<string, unknown> = {}) {
  const res = await createRecipeAction(input(patch));
  if (!res.ok) throw new Error(res.error.message);
  if (!res.data.saved) throw new Error("duplicate");
  return res.data.id;
}

const list = (userId: string, raw: Record<string, string> = {}) =>
  listRecipes(userId, parseRecipeView(raw));

beforeEach(async () => {
  await db.delete(mealPlanItems);
  await db.delete(mealRecipes);
  A = await createUser("meals-a");
  B = await createUser("meals-b");
  asUser(A);
});

afterAll(() => {
  asUser(null);
});

describe("quyền dùng chung", () => {
  it("lưu đủ trường; người khác đọc được nhưng không có id người tạo", async () => {
    const id = await create({ sourceUrl: "https://example.com/a" });
    const mine = await getRecipe(A.id, id);
    expect(mine).toMatchObject({
      ...input(),
      sourceUrl: "https://example.com/a",
      isMine: true,
    });
    const theirs = await getRecipe(B.id, id);
    expect(theirs).toMatchObject({ isMine: false });
    expect(Object.keys(theirs!)).not.toContain("userId");
    expect((await list(B.id)).items).toHaveLength(1);
    expect(JSON.stringify(await list(B.id))).not.toContain(A.id);
  });

  it("B không sửa, xóa, khôi phục được của A kể cả khi đoán id", async () => {
    const id = await create();
    asUser(B);
    const notFound = {
      ok: false,
      error: { message: t("common.errors.notFound") },
    };
    expect(
      await updateRecipeAction({ ...input({ name: "Hack" }), id }),
    ).toEqual(notFound);
    expect(await deleteRecipeAction({ id })).toEqual(notFound);
    asUser(A);
    expect((await deleteRecipeAction({ id })).ok).toBe(true);
    asUser(B);
    expect(await restoreRecipeAction({ id })).toEqual(notFound);
    expect(await getRecipe(B.id, id)).toBeNull();
    const [row] = await db
      .select()
      .from(mealRecipes)
      .where(eq(mealRecipes.id, id));
    expect(row.name).toBe("Thịt kho trứng");
  });

  it("chưa đăng nhập không ghi được; id hỏng bị từ chối", async () => {
    asUser(null);
    expect(await createRecipeAction(input())).toMatchObject({ ok: false });
    asUser(A);
    expect(await deleteRecipeAction({ id: "abc" })).toMatchObject({
      ok: false,
    });
    expect(await getRecipe(A.id, "abc")).toBeNull();
  });

  it("xóa tài khoản người tạo: công thức còn đọc được, không ai sửa", async () => {
    const id = await create();
    await db.delete(users).where(eq(users.id, A.id));
    expect(await getRecipe(B.id, id)).toMatchObject({ isMine: false });
    asUser(B);
    expect(await deleteRecipeAction({ id })).toMatchObject({ ok: false });
  });
});

describe("xóa, Hoàn tác, bản sao, link", () => {
  it("xóa mềm rồi khôi phục giữ nguyên mọi trường", async () => {
    const id = await create();
    const before = await getRecipe(A.id, id);
    await deleteRecipeAction({ id });
    expect(await getRecipe(A.id, id)).toBeNull();
    expect((await list(A.id)).items).toHaveLength(0);
    expect(await restoreRecipeAction({ id })).toMatchObject({
      ok: true,
      data: { linkRemoved: false },
    });
    expect(await getRecipe(A.id, id)).toEqual(before);
  });

  it("link trùng trả công thức đang giữ, kể cả lưu đồng thời; tên được trùng", async () => {
    const id = await create({ sourceUrl: "https://example.com/a" });
    asUser(B);
    expect(
      await createRecipeAction(
        input({ sourceUrl: "http://www.example.com/a/" }),
      ),
    ).toEqual({
      ok: true,
      data: { saved: false, duplicate: { id, name: "Thịt kho trứng" } },
    });
    const other = await create();
    expect(
      await updateRecipeAction({
        ...input({ sourceUrl: "https://example.com/a" }),
        id: other,
      }),
    ).toMatchObject({ data: { saved: false } });
    const both = await Promise.all(
      [1, 2].map(() =>
        createRecipeAction(input({ sourceUrl: "https://example.com/race" })),
      ),
    );
    expect(both.map((r) => r.ok && r.data.saved).sort()).toEqual([false, true]);
  });

  it("sửa giữ link của chính nó", async () => {
    const id = await create({ sourceUrl: "https://example.com/a" });
    expect(
      await updateRecipeAction({
        ...input({ name: "Đổi tên", sourceUrl: "https://example.com/a" }),
        id,
      }),
    ).toMatchObject({ data: { saved: true } });
    expect((await list(A.id, { q: "doi ten" })).items).toHaveLength(1);
  });

  it("Hoàn tác khi link đã bị dùng: khôi phục và bỏ link", async () => {
    const id = await create({ sourceUrl: "https://example.com/a" });
    await deleteRecipeAction({ id });
    asUser(B);
    await create({ sourceUrl: "https://example.com/a" });
    asUser(A);
    expect(await restoreRecipeAction({ id })).toMatchObject({
      data: { linkRemoved: true },
    });
    expect(await getRecipe(A.id, id)).toMatchObject({ sourceUrl: null });
  });

  it("bản sao thuộc người sao chép và ghi nguồn gốc", async () => {
    const id = await create();
    asUser(B);
    const copy = await create({ copiedFromId: id });
    expect(await getRecipe(B.id, copy)).toMatchObject({ isMine: true });
    const [row] = await db
      .select()
      .from(mealRecipes)
      .where(eq(mealRecipes.id, copy));
    expect(row.copiedFromId).toBe(id);
  });
});

describe("lựa chọn tính calo (Story 5.8)", () => {
  const meat = {
    name: "Thịt ba chỉ",
    qty: 500,
    unit: "g",
    toTaste: false,
    kind: "main",
  };
  const choices = [
    { ...meat, foodId: 295, grams: 450.5 },
    { ...meat, name: "Lá chuối", foodId: 0 },
    meat,
  ];

  it("lưu và đọc lại đúng; sửa bỏ được lựa chọn", async () => {
    const id = await create({ ingredients: choices });
    expect((await getRecipe(B.id, id))!.ingredients).toStrictEqual(choices);
    await updateRecipeAction({ ...input({ ingredients: [meat] }), id });
    expect((await getRecipe(A.id, id))!.ingredients).toStrictEqual([meat]);
  });

  it("từ chối mục không có trong bảng và gam sai, giữ nguyên dữ liệu cũ", async () => {
    const id = await create({ ingredients: choices });
    for (const [patch, key] of [
      [{ foodId: 450 }, "meals.errors.food"],
      [{ grams: 0 }, "meals.errors.grams"],
      [{ grams: 100_001 }, "meals.errors.grams"],
    ] as const) {
      const bad = input({ ingredients: [{ ...meat, ...patch }] });
      const expected = { ok: false, error: { message: t(key) } };
      expect(await createRecipeAction(bad)).toEqual(expected);
      expect(await updateRecipeAction({ ...bad, id })).toEqual(expected);
    }
    expect((await getRecipe(A.id, id))!.ingredients).toStrictEqual(choices);
  });

  it("người khác không đổi được lựa chọn của người tạo", async () => {
    const id = await create({ ingredients: choices });
    asUser(B);
    expect(
      await updateRecipeAction({ ...input({ ingredients: [meat] }), id }),
    ).toEqual({ ok: false, error: { message: t("common.errors.notFound") } });
    expect((await getRecipe(B.id, id))!.ingredients).toStrictEqual(choices);
  });
});

describe("thư viện", () => {
  it("tìm không dấu, lọc thẻ không phân biệt hoa thường, Của tôi, kết hợp", async () => {
    await create({ name: "Đậu hũ kho", tags: ["Chay"] });
    await create({ name: "Canh chua", tags: ["món Việt"] });
    asUser(B);
    await create({ name: "Đậu hũ chiên", tags: ["chay"] });
    const names = async (raw: Record<string, string>) =>
      (await list(A.id, raw)).items.map((r) => r.name).sort();
    expect(await names({ q: "dau hu" })).toEqual([
      "Đậu hũ chiên",
      "Đậu hũ kho",
    ]);
    expect(await names({ tag: "CHAY" })).toHaveLength(2);
    expect(await names({ q: "dau", tag: "chay", mine: "1" })).toEqual([
      "Đậu hũ kho",
    ]);
    expect(await names({ q: "%" })).toEqual([]);
    expect(await names({ q: "_" })).toEqual([]);
    const tags = (await list(A.id)).tags;
    expect(tags).toHaveLength(2);
    expect(tags[0].toLowerCase()).toBe("chay");
  });

  it("mỗi lần 30, có hasMore; chặn mốc 500", async () => {
    const row = {
      userId: A.id,
      name: "M",
      searchName: "m",
      servings: 1,
      dishType: "soup",
      ingredients: [],
      steps: [{ title: "", text: "x", imageIds: [] }],
      effort: "quick",
      keeps: "keeps",
    };
    await db.insert(mealRecipes).values(Array(31).fill(row));
    const first = await list(A.id);
    expect(first.items).toHaveLength(30);
    expect(first.hasMore).toBe(true);
    expect((await list(A.id, { page: "2" })).hasMore).toBe(false);
    await db
      .insert(mealRecipes)
      .values(Array(MAX_RECIPES_PER_USER - 31).fill(row));
    expect(await createRecipeAction(input())).toEqual({
      ok: false,
      error: { message: t("meals.errors.limitReached") },
    });
  });

  it("lọc theo loại món, công sức, bảo quản (hoặc trong nhóm, và giữa các nhóm) kết hợp tìm và thẻ (feat-0078)", async () => {
    await create({
      name: "Canh chua cá lóc",
      dishType: "soup",
      effort: "medium",
      keeps: "eat_fresh",
      tags: ["miền Tây"],
    });
    await create({
      name: "Rau cải xào nấm",
      dishType: "vegetable",
      effort: "quick",
      keeps: "eat_fresh",
      tags: ["chay"],
    });
    await create({
      name: "Thịt kho trứng",
      dishType: "savory",
      effort: "elaborate",
      keeps: "keeps",
      tags: ["món Việt"],
    });

    const names = async (raw: Record<string, string>) =>
      (await list(A.id, raw)).items.map((x) => x.name).sort();

    // HOẶC trong nhóm Loại món
    expect(await names({ type: "soup,vegetable" })).toEqual([
      "Canh chua cá lóc",
      "Rau cải xào nấm",
    ]);
    // VÀ giữa Loại món và Công sức
    expect(await names({ type: "soup,vegetable", effort: "quick" })).toEqual([
      "Rau cải xào nấm",
    ]);
    // Bảo quản
    expect(await names({ keeps: "keeps" })).toEqual(["Thịt kho trứng"]);
    // Kết hợp với q và tag
    expect(
      await names({ keeps: "eat_fresh", tag: "chay", q: "rau" }),
    ).toEqual(["Rau cải xào nấm"]);
    // Giá trị lạ bị bỏ qua -> trả cả 3
    expect(await names({ type: "khong-ton-tai" })).toHaveLength(3);
  });
});
