import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { mealHealthProfiles, users } from "@/db/schema";
import {
  deleteHealthProfileAction,
  saveHealthProfileAction,
} from "@/features/meals/actions";
import { computeTargetKcal } from "@/features/meals/health";
import { getHealthProfile, getTargetKcal } from "@/features/meals/queries";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

let A: TestUser;
let B: TestUser;

beforeEach(async () => {
  await db.delete(mealHealthProfiles);
  A = await createUser("health-a");
  B = await createUser("health-b");
});

afterAll(async () => {
  await db.$client.end();
});

describe("Hồ sơ sức khỏe: lưu, đổi cách đặt, xóa, từ chối và cách ly người dùng", () => {
  it("lưu chế độ App tính, máy chủ tự tính lại và không dùng targetKcal từ client", async () => {
    asUser(A);
    const input = {
      mode: "computed",
      eligible: "no",
      birthYear: 1996,
      sex: "female",
      heightCm: 160,
      weightKg: 52,
      activityLevel: "light",
      targetKcal: 5000,
    };
    const expected = computeTargetKcal(
      {
        birthYear: 1996,
        sex: "female",
        heightCm: 160,
        weightKg: 52,
        activityLevel: "light",
      },
      new Date(),
    );

    const saved = await saveHealthProfileAction(input);
    expect(saved.ok).toBe(true);
    if (!saved.ok) return;

    expect(saved.data.targetKcal).toBe(expected);
    expect(saved.data.targetKcal).not.toBe(5000);
    expect(saved.data.targetSource).toBe("computed");
    expect(saved.data.birthYear).toBe(1996);
    expect(saved.data.sex).toBe("female");
    expect(saved.data.heightCm).toBe(160);
    expect(saved.data.weightKg).toBe(52);
    expect(saved.data.activityLevel).toBe("light");
    expect("userId" in saved.data).toBe(false);

    const loaded = await getHealthProfile(A.id);
    expect(loaded).not.toBeNull();
    expect(loaded?.targetKcal).toBe(expected);
    expect(loaded && "userId" in loaded).toBe(false);
    expect(await getTargetKcal(A.id)).toBe(expected);
  });

  it("từ chối khi eligible là 'yes', thiếu hoặc dưới 18 tuổi và không ghi DB", async () => {
    asUser(A);
    const badYes = await saveHealthProfileAction({
      mode: "computed",
      eligible: "yes",
      birthYear: 1996,
      sex: "female",
      heightCm: 160,
      weightKg: 52,
      activityLevel: "light",
    });
    expect(badYes.ok).toBe(false);

    const badMissing = await saveHealthProfileAction({
      mode: "computed",
      birthYear: 1996,
      sex: "female",
      heightCm: 160,
      weightKg: 52,
      activityLevel: "light",
    });
    expect(badMissing.ok).toBe(false);

    const badYoung = await saveHealthProfileAction({
      mode: "computed",
      eligible: "no",
      birthYear: new Date().getUTCFullYear() - 15,
      sex: "female",
      heightCm: 160,
      weightKg: 52,
      activityLevel: "light",
    });
    expect(badYoung.ok).toBe(false);

    expect(await getHealthProfile(A.id)).toBeNull();
    expect(await getTargetKcal(A.id)).toBeNull();
  });

  it("đổi từ App tính sang Tự nhập thì xóa sạch 5 số đo; xóa hồ sơ xóa hẳn dòng", async () => {
    asUser(A);
    const first = await saveHealthProfileAction({
      mode: "computed",
      eligible: "no",
      birthYear: 1996,
      sex: "male",
      heightCm: 170.5,
      weightKg: 65.5,
      activityLevel: "moderate",
    });
    expect(first.ok).toBe(true);

    const manual = await saveHealthProfileAction({
      mode: "manual",
      targetKcal: 1850,
    });
    expect(manual.ok).toBe(true);
    if (!manual.ok) return;

    expect(manual.data.targetKcal).toBe(1850);
    expect(manual.data.targetSource).toBe("manual");
    expect(manual.data.birthYear).toBeNull();
    expect(manual.data.sex).toBeNull();
    expect(manual.data.heightCm).toBeNull();
    expect(manual.data.weightKg).toBeNull();
    expect(manual.data.activityLevel).toBeNull();

    const deleted = await deleteHealthProfileAction();
    expect(deleted).toEqual({ ok: true, data: { deleted: true } });
    expect(await getHealthProfile(A.id)).toBeNull();
    expect(await getTargetKcal(A.id)).toBeNull();

    // Xóa lại khi đã không còn dòng vẫn an toàn
    const deletedAgain = await deleteHealthProfileAction();
    expect(deletedAgain).toEqual({ ok: true, data: { deleted: false } });
  });

  it("xóa tài khoản thì hồ sơ sức khỏe bị xóa theo (cascade)", async () => {
    asUser(A);
    const saved = await saveHealthProfileAction({
      mode: "manual",
      targetKcal: 2000,
    });
    expect(saved.ok).toBe(true);

    await db.delete(users).where(eq(users.id, A.id));

    const rows = await db
      .select()
      .from(mealHealthProfiles)
      .where(eq(mealHealthProfiles.userId, A.id));
    expect(rows).toHaveLength(0);
  });

  it("cách ly hoàn toàn giữa tài khoản A và B, và chặn khi chưa đăng nhập", async () => {
    asUser(A);
    const savedA = await saveHealthProfileAction({
      mode: "manual",
      targetKcal: 1750,
    });
    expect(savedA.ok).toBe(true);

    asUser(B);
    expect(await getHealthProfile(B.id)).toBeNull();
    expect(await getTargetKcal(B.id)).toBeNull();

    // B xóa chỉ ảnh hưởng B (không có gì), hồ sơ A còn nguyên
    const delB = await deleteHealthProfileAction();
    expect(delB).toEqual({ ok: true, data: { deleted: false } });
    expect(await getTargetKcal(A.id)).toBe(1750);

    // B lưu hồ sơ riêng không ghi đè A
    const savedB = await saveHealthProfileAction({
      mode: "manual",
      targetKcal: 2200,
    });
    expect(savedB.ok).toBe(true);
    expect(await getTargetKcal(A.id)).toBe(1750);
    expect(await getTargetKcal(B.id)).toBe(2200);

    // Chưa đăng nhập không lưu/xóa được
    asUser(null);
    expect((await saveHealthProfileAction({ mode: "manual", targetKcal: 1800 })).ok).toBe(false);
    expect((await deleteHealthProfileAction()).ok).toBe(false);
  });
});
