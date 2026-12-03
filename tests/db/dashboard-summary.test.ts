import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import {
  finAccounts,
  finBudgets,
  finCategories,
  finTransactions,
  habitLogs,
  habits,
  mealPlans,
  mealRecipes,
  mealRooms,
  mealShoppingLists,
  todos,
} from "@/db/schema";
import { hasAnyUserData } from "@/features/dashboard/queries";
import {
  getSummary as getFinanceSummary,
  listDailyExpenses,
} from "@/features/finance/queries";
import { getSummary as getHabitsSummary } from "@/features/habits/queries";
import {
  addPlanItemAction,
  createPlanAction,
  createRecipeAction,
  createRoomAction,
  createShoppingListAction,
  joinRoomAction,
  leaveRoomAction,
  setPlanStatusAction,
} from "@/features/meals/actions";
import { getSummary as getMealsSummary } from "@/features/meals/queries";
import { addDays, startOfWeek, toLocalDate } from "@/lib/dates";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

const todayStr = () => toLocalDate(new Date());

beforeEach(async () => {
  await db.delete(todos);
  await db.delete(mealRooms);
  await db.delete(mealShoppingLists);
  await db.delete(mealPlans);
  await db.delete(mealRecipes);
  await db.delete(habitLogs);
  await db.delete(habits);
  await db.delete(finTransactions);
  await db.delete(finBudgets);
  await db.delete(finCategories);
  await db.delete(finAccounts);
  A = await createUser("Tài khoản A");
  B = await createUser("Tài khoản B");
  asUser(A);
});

afterAll(async () => {
  await db.delete(todos);
  await db.delete(mealRooms);
  await db.delete(mealShoppingLists);
  await db.delete(mealPlans);
  await db.delete(mealRecipes);
  await db.delete(habitLogs);
  await db.delete(habits);
  await db.delete(finTransactions);
  await db.delete(finBudgets);
  await db.delete(finCategories);
  await db.delete(finAccounts);
});

describe("Dashboard getSummary — Thu chi, Thói quen, Thực đơn", () => {
  it("trả null khi người dùng chưa có dữ liệu ở cả 3 khu vực", async () => {
    const today = todayStr();
    const [fin, hab, meal] = await Promise.all([
      getFinanceSummary(A.id, today),
      getHabitsSummary(A.id, today),
      getMealsSummary(A.id, today),
    ]);
    expect(fin).toBeNull();
    expect(hab).toBeNull();
    expect(meal).toBeNull();
  });

  it("getSummary@finance tính tổng chi, thu nhập, ngân sách tháng và cách ly giữa A và B", async () => {
    const today = todayStr();
    const monthStart = `${today.slice(0, 7)}-01`;

    const [wallet] = await db
      .insert(finAccounts)
      .values({ userId: A.id, name: "Ví chính", kind: "cash" })
      .returning({ id: finAccounts.id });
    const [catExp] = await db
      .insert(finCategories)
      .values({
        userId: A.id,
        kind: "expense",
        name: "Ăn uống",
        icon: "utensils",
        color: "orange",
      })
      .returning({ id: finCategories.id });
    const [catInc] = await db
      .insert(finCategories)
      .values({
        userId: A.id,
        kind: "income",
        name: "Lương",
        icon: "banknote",
        color: "green",
      })
      .returning({ id: finCategories.id });

    await db.insert(finBudgets).values({
      userId: A.id,
      month: monthStart,
      categoryId: null,
      limitVnd: 8_000_000,
    });
    await db.insert(finTransactions).values([
      {
        userId: A.id,
        kind: "expense",
        amountVnd: 4_200_000,
        accountId: wallet.id,
        categoryId: catExp.id,
        date: today,
      },
      {
        userId: A.id,
        kind: "income",
        amountVnd: 15_000_000,
        accountId: wallet.id,
        categoryId: catInc.id,
        date: today,
      },
    ]);

    const sumA = await getFinanceSummary(A.id, today);
    expect(sumA).toEqual({
      month: today.slice(0, 7),
      expenseVnd: 4_200_000,
      incomeVnd: 15_000_000,
      budgetLimitVnd: 8_000_000,
    });

    // B không thấy dữ liệu của A
    expect(await getFinanceSummary(B.id, today)).toBeNull();

    // listDailyExpenses chỉ tính giao dịch Chi của A, bỏ Thu và cách ly hoàn toàn với B
    const dailyA = await listDailyExpenses(A.id, { from: monthStart, to: today });
    expect(dailyA.hasAnyTransaction).toBe(true);
    expect(dailyA.days).toEqual([{ date: today, totalVnd: 4_200_000 }]);

    const dailyB = await listDailyExpenses(B.id, { from: monthStart, to: today });
    expect(dailyB.hasAnyTransaction).toBe(false);
    expect(dailyB.days).toEqual([]);
  });

  it("getSummary@habits lấy Thói quen Học tập và Đọc sách đầu tiên kèm tổng kỳ và cách ly hai tài khoản", async () => {
    const today = todayStr();
    // Tạo 1 thói quen thường (không phải study/reading) trước để chắc chắn bị bỏ qua
    await db.insert(habits).values({
      userId: A.id,
      name: "Uống nước",
      preset: "custom",
      kind: "count",
      period: "day",
      targetValue: 8,
      unit: "ly",
      icon: "droplets",
      color: "blue",
    });

    const [study] = await db
      .insert(habits)
      .values({
        userId: A.id,
        name: "Học tập",
        preset: "study",
        kind: "duration",
        period: "week",
        targetValue: 600,
        unit: "phút",
        icon: "graduation-cap",
        color: "purple",
      })
      .returning({ id: habits.id });

    const [reading] = await db
      .insert(habits)
      .values({
        userId: A.id,
        name: "Đọc sách",
        preset: "reading",
        kind: "count",
        period: "month",
        targetValue: 100,
        unit: "trang",
        icon: "book-open",
        color: "orange",
      })
      .returning({ id: habits.id });

    await db.insert(habitLogs).values([
      {
        userId: A.id,
        habitId: study.id,
        date: today,
        value: 270,
      },
      {
        userId: A.id,
        habitId: reading.id,
        date: today,
        value: 24,
      },
    ]);

    const sumA = await getHabitsSummary(A.id, today);
    expect(sumA).toEqual({
      study: {
        habitId: study.id,
        name: "Học tập",
        kind: "duration",
        period: "week",
        targetValue: 600,
        unit: "phút",
        total: 270,
      },
      reading: {
        habitId: reading.id,
        name: "Đọc sách",
        kind: "count",
        period: "month",
        targetValue: 100,
        unit: "trang",
        total: 24,
      },
    });

    expect(await getHabitsSummary(B.id, today)).toBeNull();
  });

  it("getSummary@meals ưu tiên Phòng khi là thành viên, ẩn với người ngoài và khi đã rời Phòng", async () => {
    const today = todayStr();
    const mon = startOfWeek(today);

    const rec = await createRecipeAction({
      name: "Cá chiên giòn",
      servings: 2,
      dishType: "savory",
      ingredients: [
        { name: "Cá diêu hồng", qty: 500, unit: "g", toTaste: false, kind: "main" },
      ],
      steps: [{ title: "", text: "Chiên vàng.", imageIds: [] }],
      totalMinutes: 25,
      activeMinutes: 15,
      effort: "quick",
      keeps: "keeps",
      tags: [],
      sourceUrl: "",
    });
    if (!rec.ok || !rec.data.saved) throw new Error("recipe failed");

    const room = await createRoomAction({ name: "Nhà Lan" });
    if (!room.ok) throw new Error("room failed");

    const planRes = await createPlanAction({
      scope: "room",
      weekStart: mon,
      mode: "complex",
      weekendComplex: true,
      people: 2,
      busyDays: [],
    });
    if (!planRes.ok) throw new Error("plan failed");

    await addPlanItemAction({
      planId: planRes.data.planId,
      date: today,
      slot: "dinner",
      recipeId: rec.data.id,
      servings: 2,
    });
    await setPlanStatusAction({
      planId: planRes.data.planId,
      status: "approved",
    });

    const listRes = await createShoppingListAction({
      scope: "room",
      name: "Đi chợ tuần",
      dateFrom: mon,
      dateTo: addDays(mon, 6),
    });
    if (!listRes.ok) throw new Error("shopping list failed");

    // Chủ phòng A thấy bữa tối + đi chợ của Phòng
    const sumA = await getMealsSummary(A.id, today);
    expect(sumA?.scope).toBe("room");
    expect(sumA?.roomName).toBe("Nhà Lan");
    expect(sumA?.dinnerDishes).toContain("Cá chiên giòn");
    expect(sumA?.shopping?.totalItems).toBeGreaterThan(0);

    // Người ngoài B không thấy gì
    expect(await getMealsSummary(B.id, today)).toBeNull();

    // B vào Phòng -> thấy cùng dữ liệu Phòng
    asUser(B);
    expect((await joinRoomAction({ code: room.data.inviteCode })).ok).toBe(true);
    const sumBInRoom = await getMealsSummary(B.id, today);
    expect(sumBInRoom?.scope).toBe("room");
    expect(sumBInRoom?.roomName).toBe("Nhà Lan");
    expect(sumBInRoom?.dinnerDishes).toContain("Cá chiên giòn");

    // B rời Phòng -> mất quyền ngay, trả null
    expect((await leaveRoomAction({ roomId: room.data.roomId })).ok).toBe(true);
    expect(await getMealsSummary(B.id, today)).toBeNull();
  });
});

describe("hasAnyUserData — phát hiện người dùng mới", () => {
  it("trả false cho tài khoản mới dù đã có Ví và Danh mục mặc định", async () => {
    await db.insert(finAccounts).values({
      userId: A.id,
      name: "Tiền mặt",
      kind: "cash",
    });
    await db.insert(finCategories).values({
      userId: A.id,
      name: "Ăn uống",
      kind: "expense",
      icon: "utensils",
      color: "orange",
    });

    expect(await hasAnyUserData(A.id)).toBe(false);
    expect(await hasAnyUserData(B.id)).toBe(false);
  });

  it("trả true khi có bản ghi đã xóa mềm và cách ly giữa hai người dùng", async () => {
    await db.insert(todos).values({
      userId: A.id,
      title: "Việc đã xóa",
      dueDate: todayStr(),
      deletedAt: new Date(),
    });

    expect(await hasAnyUserData(A.id)).toBe(true);
    expect(await hasAnyUserData(B.id)).toBe(false);
  });

  it("trả true khi người dùng là thành viên của Phòng Nấu cùng nhau", async () => {
    asUser(B);
    const room = await createRoomAction({ name: "Bếp chung" });
    if (!room.ok) throw new Error("room failed");

    expect(await hasAnyUserData(B.id)).toBe(true);
    expect(await hasAnyUserData(A.id)).toBe(false);
  });
});
