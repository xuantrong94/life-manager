import { describe, expect, it } from "vitest";
import {
  ACTIVITY_LEVELS,
  type ActivityLevel,
  computeTargetKcal,
  HEALTH_LIMITS,
} from "./health";
import { healthProfileSchema } from "./schema";

const NOW_2026 = new Date("2026-11-30T10:00:00Z");

describe("computeTargetKcal", () => {
  it("tính đúng hai ca mẫu (nữ 1.660 và nam 1.890)", () => {
    expect(
      computeTargetKcal(
        {
          birthYear: 1996,
          sex: "female",
          heightCm: 160,
          weightKg: 52,
          activityLevel: "light",
        },
        NOW_2026,
      ),
    ).toBe(1660);

    expect(
      computeTargetKcal(
        {
          birthYear: 1996,
          sex: "male",
          heightCm: 160,
          weightKg: 52,
          activityLevel: "light",
        },
        NOW_2026,
      ),
    ).toBe(1890);
  });

  it("tính đúng đủ 5 mức vận động và làm tròn đến 10 kcal", () => {
    const base = {
      birthYear: 1996,
      sex: "male" as const,
      heightCm: 170,
      weightKg: 65,
    };
    // BMR = 650 + 1062.5 - 150 + 5 = 1567.5
    const expected: Record<ActivityLevel, number> = {
      sedentary: 1880, // 1881 -> 1880
      light: 2160, // 2155.3125 -> 2160
      moderate: 2430, // 2429.625 -> 2430
      very: 2700, // 2703.9375 -> 2700
      extra: 2980, // 2978.25 -> 2980
    };
    for (const level of Object.keys(ACTIVITY_LEVELS) as ActivityLevel[]) {
      expect(
        computeTargetKcal({ ...base, activityLevel: level }, NOW_2026),
      ).toBe(expected[level]);
    }
  });

  it("nhận đúng biên tuổi 18 và 100 theo năm Việt Nam", () => {
    // 2026-12-31T18:00:00Z là 01:00 ngày 01/01/2027 tại Asia/Ho_Chi_Minh
    const vn2027 = new Date("2026-12-31T18:00:00Z");
    expect(
      computeTargetKcal(
        {
          birthYear: 2009, // 18 tuổi ở năm 2027
          sex: "female",
          heightCm: 160,
          weightKg: 50,
          activityLevel: "sedentary",
        },
        vn2027,
      ),
    ).not.toBeNull();

    expect(
      computeTargetKcal(
        {
          birthYear: 2008, // 18 tuổi ở năm 2026
          sex: "female",
          heightCm: HEALTH_LIMITS.minHeightCm,
          weightKg: HEALTH_LIMITS.minWeightKg,
          activityLevel: "sedentary",
        },
        NOW_2026,
      ),
    ).not.toBeNull();

    expect(
      computeTargetKcal(
        {
          birthYear: 1926, // 100 tuổi ở năm 2026
          sex: "male",
          heightCm: HEALTH_LIMITS.maxHeightCm,
          weightKg: HEALTH_LIMITS.maxWeightKg,
          activityLevel: "extra",
        },
        NOW_2026,
      ),
    ).not.toBeNull();
  });

  it("nhận số thập phân cho chiều cao và cân nặng", () => {
    expect(
      computeTargetKcal(
        {
          birthYear: 1995,
          sex: "female",
          heightCm: 158.5,
          weightKg: 52.5,
          activityLevel: "moderate",
        },
        NOW_2026,
      ),
    ).toBe(1860);
  });

  it("trả null khi ngoài giới hạn tuổi, chiều cao, cân nặng hoặc giá trị hỏng", () => {
    const valid = {
      birthYear: 1996,
      sex: "female" as const,
      heightCm: 160,
      weightKg: 52,
      activityLevel: "light" as const,
    };

    expect(
      computeTargetKcal({ ...valid, birthYear: 2009 }, NOW_2026),
    ).toBeNull(); // 17 tuổi
    expect(
      computeTargetKcal({ ...valid, birthYear: 1925 }, NOW_2026),
    ).toBeNull(); // 101 tuổi
    expect(
      computeTargetKcal({ ...valid, birthYear: 1996.5 }, NOW_2026),
    ).toBeNull();
    expect(
      computeTargetKcal({ ...valid, heightCm: 99.9 }, NOW_2026),
    ).toBeNull();
    expect(
      computeTargetKcal({ ...valid, heightCm: 250.1 }, NOW_2026),
    ).toBeNull();
    expect(
      computeTargetKcal({ ...valid, weightKg: 29.9 }, NOW_2026),
    ).toBeNull();
    expect(
      computeTargetKcal({ ...valid, weightKg: 300.1 }, NOW_2026),
    ).toBeNull();
    expect(
      computeTargetKcal({ ...valid, heightCm: Number.NaN }, NOW_2026),
    ).toBeNull();
    expect(
      computeTargetKcal({ ...valid, weightKg: Number.POSITIVE_INFINITY }, NOW_2026),
    ).toBeNull();
    expect(computeTargetKcal(valid, new Date("invalid"))).toBeNull();
  });
});

describe("healthProfileSchema", () => {
  const schema = healthProfileSchema(NOW_2026);

  it("chấp nhận chế độ App tính hợp lệ và loại bỏ targetKcal gửi thừa", () => {
    const res = schema.safeParse({
      mode: "computed",
      eligible: "no",
      birthYear: 1996,
      sex: "female",
      heightCm: 160,
      weightKg: 52,
      activityLevel: "light",
      targetKcal: 9999,
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect("targetKcal" in res.data).toBe(false);
    }
  });

  it("từ chối khi eligible không phải 'no' hoặc dưới 18 tuổi", () => {
    const base = {
      mode: "computed" as const,
      birthYear: 1996,
      sex: "female" as const,
      heightCm: 160,
      weightKg: 52,
      activityLevel: "light" as const,
    };

    const yesRes = schema.safeParse({ ...base, eligible: "yes" });
    expect(yesRes.success).toBe(false);

    const missingRes = schema.safeParse(base);
    expect(missingRes.success).toBe(false);

    const youngRes = schema.safeParse({
      ...base,
      eligible: "no",
      birthYear: 2012,
    });
    expect(youngRes.success).toBe(false);
    if (!youngRes.success) {
      expect(youngRes.error.issues[0].message).toBe(
        "App chỉ tính cho người từ 18 tuổi.",
      );
    }

    const tooOldRes = schema.safeParse({
      ...base,
      eligible: "no",
      birthYear: 1920,
    });
    expect(tooOldRes.success).toBe(false);
    if (!tooOldRes.success) {
      expect(tooOldRes.error.issues[0].message).toBe("Năm sinh chưa đúng.");
    }
  });

  it("chấp nhận chế độ Tự nhập trong 800..6000 và từ chối ngoài biên hoặc số lẻ", () => {
    expect(schema.safeParse({ mode: "manual", targetKcal: 800 }).success).toBe(
      true,
    );
    expect(schema.safeParse({ mode: "manual", targetKcal: 6000 }).success).toBe(
      true,
    );
    expect(schema.safeParse({ mode: "manual", targetKcal: 799 }).success).toBe(
      false,
    );
    expect(schema.safeParse({ mode: "manual", targetKcal: 6001 }).success).toBe(
      false,
    );
    expect(
      schema.safeParse({ mode: "manual", targetKcal: 1800.5 }).success,
    ).toBe(false);
  });
});
