// Bộ 10 mẫu tiếng Việt gọi Gemini thật cho Story 5.11 (FR-012). Có tính phí, chỉ chạy thủ công:
//   ./node_modules/.bin/vitest run -c scripts/meals/vitest.samples.config.ts scripts/meals/try-ai-plan.sample.ts
// Đọc GEMINI_API_KEY từ .env, không qua giới hạn lượt, ghi kết quả ra specs/053-meal-ai-draft-plan/ai-samples.md để chấm.

import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { AI_MODEL, draftPlan } from "@/features/meals/ai";
import {
  AI_PLAN_MIN_VALID_RATIO,
  buildPlanSkeleton,
  type PlanWeekOptions,
  validateAiPlan,
} from "@/features/meals/plan";
import type { AiPlanRecipeSummary } from "@/features/meals/plan-ai";

const LIBRARY: AiPlanRecipeSummary[] = [
  { id: "r01", name: "Cơm trắng", dishType: "starch", effort: "quick", keeps: "keeps", tags: ["cơ bản"], totalMinutes: 25, activeMinutes: 5 },
  { id: "r02", name: "Cơm gạo lứt", dishType: "starch", effort: "medium", keeps: "keeps", tags: ["lành mạnh"], totalMinutes: 45, activeMinutes: 5 },
  { id: "r03", name: "Thịt kho trứng", dishType: "savory", effort: "quick", keeps: "keeps", tags: ["món Việt"], totalMinutes: 30, activeMinutes: 15 },
  { id: "r04", name: "Ức gà áp chảo", dishType: "savory", effort: "quick", keeps: "keeps", tags: ["nhanh"], totalMinutes: 20, activeMinutes: 15 },
  { id: "r05", name: "Trứng chiên thịt băm", dishType: "savory", effort: "quick", keeps: "keeps", tags: ["nhanh"], totalMinutes: 15, activeMinutes: 10 },
  { id: "r06", name: "Cá hồi sốt cam", dishType: "savory", effort: "quick", keeps: "eat_fresh", tags: ["cá"], totalMinutes: 25, activeMinutes: 15 },
  { id: "r07", name: "Đậu hũ sốt cà chua", dishType: "savory", effort: "quick", keeps: "keeps", tags: ["chay"], totalMinutes: 20, activeMinutes: 10 },
  { id: "r08", name: "Bò xào bông cải", dishType: "savory", effort: "quick", keeps: "eat_fresh", tags: ["bò"], totalMinutes: 20, activeMinutes: 15 },
  { id: "r09", name: "Sườn xào chua ngọt", dishType: "savory", effort: "medium", keeps: "keeps", tags: ["cuối tuần"], totalMinutes: 45, activeMinutes: 25 },
  { id: "r10", name: "Gà kho gừng", dishType: "savory", effort: "quick", keeps: "keeps", tags: ["món Việt"], totalMinutes: 30, activeMinutes: 15 },
  { id: "r11", name: "Canh bí đỏ thịt băm", dishType: "soup", effort: "quick", keeps: "keeps", tags: ["canh"], totalMinutes: 20, activeMinutes: 10 },
  { id: "r12", name: "Canh cải ngọt nấu tôm", dishType: "soup", effort: "quick", keeps: "eat_fresh", tags: ["canh"], totalMinutes: 15, activeMinutes: 10 },
  { id: "r13", name: "Canh chua cá lóc", dishType: "soup", effort: "medium", keeps: "keeps", tags: ["canh"], totalMinutes: 40, activeMinutes: 20 },
  { id: "r14", name: "Rau muống xào tỏi", dishType: "vegetable", effort: "quick", keeps: "eat_fresh", tags: ["rau"], totalMinutes: 10, activeMinutes: 10 },
  { id: "r15", name: "Bông cải luộc", dishType: "vegetable", effort: "quick", keeps: "keeps", tags: ["rau"], totalMinutes: 12, activeMinutes: 5 },
  { id: "r16", name: "Phở bò", dishType: "one_bowl", effort: "elaborate", keeps: "eat_fresh", tags: ["một tô"], totalMinutes: 120, activeMinutes: 30 },
  { id: "r17", name: "Bún thịt nướng", dishType: "one_bowl", effort: "quick", keeps: "keeps", tags: ["một tô"], totalMinutes: 25, activeMinutes: 15 },
  { id: "r18", name: "Mì xào bò rau cải", dishType: "one_bowl", effort: "quick", keeps: "eat_fresh", tags: ["một tô"], totalMinutes: 20, activeMinutes: 15 },
];

const SAMPLES: { name: string; options: PlanWeekOptions; recipes: AiPlanRecipeSummary[] }[] = [
  { name: "Đơn giản nấu tối, 2 người, T2-T6 bận, cuối tuần phức tạp", options: { weekStart: "2026-12-07", mode: "simple_dinner", weekendComplex: true, people: 2, busyDays: [1, 2, 3, 4, 5], defaultTemplate: "full" }, recipes: LIBRARY },
  { name: "Đơn giản nấu tối, 4 người, cả tuần đơn giản", options: { weekStart: "2026-12-07", mode: "simple_dinner", weekendComplex: false, people: 4, busyDays: [1, 2, 3, 4, 5], defaultTemplate: "full" }, recipes: LIBRARY },
  { name: "Đơn giản nấu sáng, 2 người, T2-T6 bận", options: { weekStart: "2026-12-07", mode: "simple_morning", weekendComplex: true, people: 2, busyDays: [1, 2, 3, 4, 5], defaultTemplate: "full" }, recipes: LIBRARY },
  { name: "Phức tạp cả tuần, 3 người, không ngày bận", options: { weekStart: "2026-12-07", mode: "complex", weekendComplex: true, people: 3, busyDays: [], defaultTemplate: "full" }, recipes: LIBRARY },
  { name: "Phức tạp, cả 7 ngày bận (chỉ món Nhanh)", options: { weekStart: "2026-12-07", mode: "complex", weekendComplex: true, people: 2, busyDays: [1, 2, 3, 4, 5, 6, 7], defaultTemplate: "full" }, recipes: LIBRARY },
  { name: "Khuôn Một món (single), Đơn giản nấu tối", options: { weekStart: "2026-12-07", mode: "simple_dinner", weekendComplex: true, people: 1, busyDays: [1, 2, 3, 4, 5], defaultTemplate: "single" }, recipes: LIBRARY },
  { name: "Kho nhỏ chỉ 5 công thức", options: { weekStart: "2026-12-07", mode: "simple_dinner", weekendComplex: true, people: 2, busyDays: [1, 2, 3, 4, 5], defaultTemplate: "full" }, recipes: LIBRARY.slice(0, 5) },
  { name: "Kho không có món tinh bột", options: { weekStart: "2026-12-07", mode: "complex", weekendComplex: true, people: 2, busyDays: [1, 3, 5], defaultTemplate: "full" }, recipes: LIBRARY.filter((r) => r.dishType !== "starch") },
  { name: "Chỉ ngày cuối tuần bận (T7, CN)", options: { weekStart: "2026-12-07", mode: "simple_morning", weekendComplex: true, people: 2, busyDays: [6, 7], defaultTemplate: "full" }, recipes: LIBRARY },
  { name: "Phức tạp khuôn Một món, cuối tuần rảnh", options: { weekStart: "2026-12-07", mode: "complex", weekendComplex: true, people: 2, busyDays: [1, 2, 3, 4, 5], defaultTemplate: "single" }, recipes: LIBRARY },
];

it("chạy 10 mẫu lập nháp và ghi ai-samples.md", async () => {
  try {
    process.loadEnvFile(".env");
  } catch {
    // Dùng biến môi trường sẵn có nếu không có .env.
  }
  const lines = [
    "# Kết quả thử 10 mẫu AI lập bản nháp Thực đơn tuần",
    "",
    `Model: \`${AI_MODEL}\`. Đạt khi ít nhất 8/10 mẫu có tỉ lệ bữa hợp lệ ≥ ${AI_PLAN_MIN_VALID_RATIO * 100}%.`,
    "",
  ];
  let passed = 0;
  for (const [i, sample] of SAMPLES.entries()) {
    const skeleton = buildPlanSkeleton(sample.options);
    const outcome = await draftPlan(skeleton, sample.recipes);
    lines.push(`## Mẫu ${i + 1}: ${sample.name}`, "", `- Kết quả AI: \`${outcome.kind}\``);
    if (outcome.kind === "ok") {
      const val = validateAiPlan(skeleton, sample.recipes, outcome.slots);
      const ok = val.validRatio >= AI_PLAN_MIN_VALID_RATIO;
      if (ok) passed += 1;
      lines.push(
        `- Hợp lệ: **${val.validCount}/${val.totalSlots}** (${Math.round(val.validRatio * 100)}%) — ${ok ? "ĐẠT" : "CHƯA ĐẠT"}`,
        `- Bữa bị bỏ: ${val.droppedSlots.length}`,
      );
    }
    lines.push("- Chấm thủ công: _chưa chấm_", "");
  }
  lines.push(`**Tổng đạt tự động:** ${passed}/${SAMPLES.length} mẫu.`);
  writeFileSync("specs/053-meal-ai-draft-plan/ai-samples.md", lines.join("\n"));
});
