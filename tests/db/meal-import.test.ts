import { eq, sql } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

type Page = { status?: number; body?: string } | { reason: string };
type ImageReply =
  | { body: Buffer; mime: "image/jpeg" | "image/png" | "image/webp" }
  | { reason: string };
const web = vi.hoisted(() => ({
  pages: new Map<string, unknown>(),
  images: new Map<string, ImageReply>(),
  calls: [] as string[],
}));

// Không gọi mạng: thay hàm tải bằng bảng trang/ảnh mẫu, vẫn hỏi `allow` như hàm thật.
vi.mock("@/lib/safe-fetch", () => ({
  RECIPE_BOT_AGENT: "LifeManagerRecipeBot/1.0",
  IMAGE_MAX_BYTES: 2 * 1024 * 1024,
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
  fetchPublicImage: async (
    url: string,
    options: { allow?: (u: URL) => Promise<boolean> },
  ) => {
    if (options.allow && !(await options.allow(new URL(url)))) {
      return { ok: false, reason: "denied" };
    }
    web.calls.push(url);
    const img = web.images.get(url);
    if (!img) return { ok: false, reason: "network" };
    if ("reason" in img) return { ok: false, reason: img.reason };
    return { ok: true, status: 200, url, body: img.body, mime: img.mime };
  },
}));

import sharp from "sharp";
import { GET as getRecipeImage } from "@/app/api/meals/images/[id]/route";
import { GET as previewRecipeImage } from "@/app/api/meals/images/preview/route";
import {
  mealImportAttempts,
  mealPlanItems,
  mealRecipeImages,
  mealRecipes,
} from "@/db/schema";
import {
  createRecipeAction,
  deleteRecipeAction,
  importRecipeAction,
  restoreRecipeAction,
  updateRecipeAction,
} from "@/features/meals/actions";
import { getImportQuota, getRecipe } from "@/features/meals/queries";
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
  await db.delete(mealPlanItems);
  await db.delete(mealRecipes);
  web.pages.clear();
  web.images.clear();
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
      steps: [{ title: "", text: "x", imageIds: [] }],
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

describe("lưu ảnh công thức, sao chép, dọn ảnh thừa và route ảnh (Story 5.13)", () => {
  async function samplePng(): Promise<Buffer> {
    return sharp({
      create: {
        width: 40,
        height: 30,
        channels: 3,
        background: { r: 220, g: 120, b: 60 },
      },
    })
      .png()
      .toBuffer();
  }

  it("lưu ảnh đại diện + ảnh bước, báo thiếu ảnh hỏng, chặn token giả, sao chép, dọn thừa và phân quyền route", async () => {
    const png = await samplePng();
    const THUMB_URL = "https://cdn.example.com/thumb.png";
    const OK_STEP_URL = "https://cdn.example.com/step1.png";
    const BROKEN_URL = "https://cdn.example.com/broken.png";

    web.pages.set(LINK, {
      body: `<script type="application/ld+json">${JSON.stringify({
        "@type": "Recipe",
        name: "Xiên nướng",
        image: [THUMB_URL],
        recipeIngredient: ["500g thịt", "Dầu ăn 1 ít"],
        recipeInstructions: [
          {
            "@type": "HowToStep",
            name: "Bước 1: Sơ chế",
            text: "Cắt miếng vừa ăn.",
            image: [OK_STEP_URL, BROKEN_URL],
          },
          {
            "@type": "HowToStep",
            name: "Bước 2: Thành phẩm",
            text: "",
            image: [OK_STEP_URL],
          },
        ],
      })}</script>`,
    });
    web.pages.set("https://cdn.example.com/robots.txt", { status: 404 });
    web.images.set(THUMB_URL, { body: png, mime: "image/png" });
    web.images.set(OK_STEP_URL, { body: png, mime: "image/png" });
    web.images.set(BROKEN_URL, { reason: "network" });

    // 1. Lấy bản nháp đã ký HMAC
    const imported = await run();
    expect(imported.status).toBe("ok");
    if (imported.status !== "ok") return;
    expect(imported.draft.thumbnailToken).toBeTruthy();
    expect(imported.draft.steps).toHaveLength(2);
    expect(imported.draft.steps[0].imageTokens).toHaveLength(2);

    // 2. Preview route: token hợp lệ trả 200; token giả bị chặn 403; B không dùng được token của A
    const prevOk = await previewRecipeImage(
      new Request(
        `http://localhost/api/meals/images/preview?token=${encodeURIComponent(imported.draft.thumbnailToken!)}`,
      ),
    );
    expect(prevOk.status).toBe(200);
    expect(prevOk.headers.get("content-type")).toBe("image/png");
    expect(prevOk.headers.get("x-content-type-options")).toBe("nosniff");

    const prevBad = await previewRecipeImage(
      new Request("http://localhost/api/meals/images/preview?token=forged.sig"),
    );
    expect(prevBad.status).toBe(403);

    asUser(B);
    const prevWrongUser = await previewRecipeImage(
      new Request(
        `http://localhost/api/meals/images/preview?token=${encodeURIComponent(imported.draft.thumbnailToken!)}`,
      ),
    );
    expect(prevWrongUser.status).toBe(403);
    asUser(A);

    // 3. Lưu với token giả bị từ chối
    const forgedSave = await createRecipeAction({
      name: "Hack",
      servings: 2,
      dishType: "savory",
      ingredients: [
        { name: "Thịt", qty: 500, unit: "g", toTaste: false, kind: "main" },
      ],
      steps: [
        {
          title: "Sơ chế",
          text: "Cắt",
          imageIds: [],
          pendingImageTokens: ["not-a-valid-token"],
        },
      ],
      totalMinutes: null,
      activeMinutes: null,
      effort: "quick",
      keeps: "keeps",
      tags: [],
      sourceUrl: "",
    });
    expect(forgedSave.ok).toBe(false);

    // 4. Lưu bản nháp thật: 1 ảnh hỏng bị bỏ, công thức vẫn lưu và báo droppedImages = 1
    const saved = await createRecipeAction({
      name: imported.draft.name,
      servings: 4,
      dishType: "savory",
      ingredients: [
        { name: "thịt", qty: 500, unit: "g", toTaste: false, kind: "main" },
        { name: "Dầu ăn", qty: null, unit: "", toTaste: true, kind: "seasoning" },
      ],
      steps: imported.draft.steps.map((s) => ({
        title: s.title,
        text: s.text,
        imageIds: [],
        pendingImageTokens: s.imageTokens,
      })),
      pendingThumbnailToken: imported.draft.thumbnailToken,
      totalMinutes: null,
      activeMinutes: null,
      effort: "medium",
      keeps: "keeps",
      tags: [],
      sourceUrl: LINK,
    });
    expect(saved.ok).toBe(true);
    if (!saved.ok || !saved.data.saved) return;
    expect(saved.data.droppedImages).toBe(1);

    const rec = await getRecipe(A.id, saved.data.id);
    expect(rec?.thumbnailImageId).toBeTruthy();
    expect(rec?.steps[0].imageIds).toHaveLength(1);
    expect(rec?.steps[1].imageIds).toHaveLength(1);

    const thumbId = rec!.thumbnailImageId!;
    const stepImgId = rec!.steps[0].imageIds[0];

    // 5. Route /api/meals/images/[id]: A và B đều xem được ảnh gốc & bản thu nhỏ; chưa đăng nhập -> 401
    asUser(B);
    const imgB = await getRecipeImage(
      new Request(`http://localhost/api/meals/images/${thumbId}`),
      { params: Promise.resolve({ id: thumbId }) },
    );
    expect(imgB.status).toBe(200);
    expect(imgB.headers.get("content-type")).toBe("image/png");

    const thumbB = await getRecipeImage(
      new Request(`http://localhost/api/meals/images/${thumbId}?size=thumb`),
      { params: Promise.resolve({ id: thumbId }) },
    );
    expect(thumbB.status).toBe(200);
    expect(thumbB.headers.get("content-type")).toBe("image/webp");

    asUser(null);
    const imgAnon = await getRecipeImage(
      new Request(`http://localhost/api/meals/images/${thumbId}`),
      { params: Promise.resolve({ id: thumbId }) },
    );
    expect(imgAnon.status).toBe(401);

    // 6. B tạo bản sao -> có dòng ảnh riêng
    asUser(B);
    const copied = await createRecipeAction({
      name: "Bản sao",
      servings: 4,
      dishType: "savory",
      ingredients: [
        { name: "thịt", qty: 500, unit: "g", toTaste: false, kind: "main" },
      ],
      steps: rec!.steps.map((s) => ({
        title: s.title,
        text: s.text,
        imageIds: s.imageIds,
      })),
      thumbnailImageId: thumbId,
      copiedFromId: rec!.id,
      totalMinutes: null,
      activeMinutes: null,
      effort: "medium",
      keeps: "keeps",
      tags: [],
      sourceUrl: "",
    });
    expect(copied.ok).toBe(true);
    if (!copied.ok || !copied.data.saved) return;
    const copyRec = await getRecipe(B.id, copied.data.id);
    expect(copyRec?.thumbnailImageId).toBeTruthy();
    expect(copyRec?.thumbnailImageId).not.toBe(thumbId);
    expect(copyRec?.steps[0].imageIds[0]).not.toBe(stepImgId);

    // 7. A xóa mềm -> B không xem được ảnh của A nữa, A vẫn xem được; khôi phục còn đủ ảnh
    asUser(A);
    await deleteRecipeAction({ id: rec!.id });
    asUser(B);
    const deletedForB = await getRecipeImage(
      new Request(`http://localhost/api/meals/images/${thumbId}`),
      { params: Promise.resolve({ id: thumbId }) },
    );
    expect(deletedForB.status).toBe(404);
    asUser(A);
    const deletedForA = await getRecipeImage(
      new Request(`http://localhost/api/meals/images/${thumbId}`),
      { params: Promise.resolve({ id: thumbId }) },
    );
    expect(deletedForA.status).toBe(200);
    await restoreRecipeAction({ id: rec!.id });

    // 8. A sửa công thức bỏ ảnh đại diện và ảnh bước 1 -> dòng ảnh thừa bị dọn khỏi meal_recipe_images
    const updated = await updateRecipeAction({
      id: rec!.id,
      name: "Xiên nướng đã sửa",
      servings: 4,
      dishType: "savory",
      ingredients: [
        { name: "thịt", qty: 500, unit: "g", toTaste: false, kind: "main" },
      ],
      steps: [{ title: "Sơ chế", text: "Chỉ còn chữ", imageIds: [] }],
      thumbnailImageId: null,
      totalMinutes: null,
      activeMinutes: null,
      effort: "medium",
      keeps: "keeps",
      tags: [],
      sourceUrl: LINK,
    });
    expect(updated.ok).toBe(true);
    const remainingImgs = await db
      .select({ id: mealRecipeImages.id })
      .from(mealRecipeImages)
      .where(eq(mealRecipeImages.recipeId, rec!.id));
    expect(remainingImgs).toHaveLength(0);
  });
});
