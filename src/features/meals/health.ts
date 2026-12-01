// Logic thuần tính mức calo khuyến nghị theo công thức Mifflin–St Jeor.

import { toLocalDate } from "@/lib/dates";

/** 5 mức vận động và hệ số nhân TDEE tương ứng. */
export const ACTIVITY_LEVELS = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  very: 1.725,
  extra: 1.9,
} as const;

export type ActivityLevel = keyof typeof ACTIVITY_LEVELS;

export type HealthSex = "female" | "male";

export type TargetSource = "manual" | "computed";

/** Giới hạn hợp lệ cho số đo và mức calo tự nhập. */
export const HEALTH_LIMITS = {
  minAge: 18,
  maxAge: 100,
  minHeightCm: 100,
  maxHeightCm: 250,
  minWeightKg: 30,
  maxWeightKg: 300,
  minManualKcal: 800,
  maxManualKcal: 6000,
  roundStepKcal: 10,
} as const;

export type HealthMeasurements = {
  birthYear: number;
  sex: HealthSex;
  heightCm: number;
  weightKg: number;
  activityLevel: ActivityLevel;
};

/** Hồ sơ trả cho giao diện: không chứa mã người dùng. */
export type HealthProfileRecord = {
  targetKcal: number;
  targetSource: TargetSource;
  birthYear: number | null;
  sex: HealthSex | null;
  heightCm: number | null;
  weightKg: number | null;
  activityLevel: ActivityLevel | null;
  updatedAt: string;
};

/**
 * Tính mức calo khuyến nghị một ngày theo công thức Mifflin–St Jeor nhân hệ số vận động,
 * làm tròn đến 10 kcal. Trả về `null` nếu số đo ngoài giới hạn hoặc không hợp lệ.
 */
export function computeTargetKcal(
  input: HealthMeasurements,
  now: Date,
): number | null {
  if (!Number.isFinite(now.getTime())) return null;
  const currentYear = Number(toLocalDate(now).slice(0, 4));
  const { birthYear, sex, heightCm, weightKg, activityLevel } = input;

  if (!Number.isInteger(birthYear)) return null;
  const age = currentYear - birthYear;
  if (age < HEALTH_LIMITS.minAge || age > HEALTH_LIMITS.maxAge) return null;

  if (
    !Number.isFinite(heightCm) ||
    heightCm < HEALTH_LIMITS.minHeightCm ||
    heightCm > HEALTH_LIMITS.maxHeightCm
  ) {
    return null;
  }

  if (
    !Number.isFinite(weightKg) ||
    weightKg < HEALTH_LIMITS.minWeightKg ||
    weightKg > HEALTH_LIMITS.maxWeightKg
  ) {
    return null;
  }

  if (sex !== "female" && sex !== "male") return null;
  if (!Object.hasOwn(ACTIVITY_LEVELS, activityLevel)) return null;

  const s = sex === "male" ? 5 : -161;
  const bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + s;
  const tdee = bmr * ACTIVITY_LEVELS[activityLevel];
  return (
    Math.round(tdee / HEALTH_LIMITS.roundStepKcal) *
    HEALTH_LIMITS.roundStepKcal
  );
}
