// Bộ 10 mẫu tiếng Việt gọi Gemini thật cho Story 5.10 (FR-012). Có tính phí, chỉ chạy thủ công:
//   node_modules/.bin/vitest run -c scripts/meals/vitest.samples.config.ts
// Đọc GEMINI_API_KEY từ .env, không qua giới hạn lượt, ghi kết quả ra specs/050-meal-ai-suggest/ai-samples.md để chấm.

import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { AI_MODEL, suggestDishes } from "@/features/meals/ai";
import {
  type SuggestInput,
  suggestInputSchema,
} from "@/features/meals/suggest";

const SAMPLES: { goals: string[]; otherGoal: string; ingredients: string }[] = [
  { goals: ["lose_weight"], otherGoal: "", ingredients: "" },
  {
    goals: ["gain_muscle"],
    otherGoal: "",
    ingredients: "ức gà, trứng, khoai lang",
  },
  { goals: ["light"], otherGoal: "", ingredients: "khổ qua, bí đao" },
  { goals: ["quick"], otherGoal: "", ingredients: "trứng, cà chua, hành lá" },
  {
    goals: ["lose_weight", "quick"],
    otherGoal: "",
    ingredients: "cá hồi, bông cải xanh",
  },
  {
    goals: [],
    otherGoal: "ăn tối cho người mới ốm dậy",
    ingredients: "gạo, thịt nạc",
  },
  {
    goals: [],
    otherGoal: "món chay đơn giản",
    ingredients: "đậu hũ, nấm, rau muống",
  },
  {
    goals: ["gain_muscle", "light"],
    otherGoal: "",
    ingredients: "thịt bò, bông cải",
  },
  { goals: [], otherGoal: "", ingredients: "tôm, bí ngòi, trứng" },
  {
    goals: ["quick"],
    otherGoal: "bữa trưa mang đi làm",
    ingredients: "cơm nguội, xúc xích, rau cải",
  },
];

it("chạy 10 mẫu và ghi ai-samples.md", async () => {
  try {
    process.loadEnvFile(".env");
  } catch {
    // Không có .env thì dựa vào biến môi trường sẵn có.
  }
  const lines = [
    "# Kết quả thử 10 mẫu AI gợi ý tên món",
    "",
    `Model: \`${AI_MODEL}\`. Chấm: đúng định dạng, tên là món có thật viết đúng tiếng Việt, hợp mục tiêu, dùng nguyên liệu đã ghi (đạt khi 10/10 định dạng và ít nhất 9/10 hợp mục tiêu).`,
    "",
  ];
  for (const [i, raw] of SAMPLES.entries()) {
    const input: SuggestInput = suggestInputSchema.parse(raw);
    const r = await suggestDishes(input);
    lines.push(
      `## Mẫu ${i + 1}`,
      "",
      `- Mục tiêu: ${[...input.goals, input.otherGoal].filter(Boolean).join("; ") || "(không)"}`,
      `- Nguyên liệu: ${input.ingredients || "(không)"}`,
      `- Kết quả: ${r.kind}`,
    );
    if (r.kind === "ok") {
      for (const d of r.dishes)
        lines.push(
          `  - **${d.name}**: ${d.reason} (${d.ingredients.join(", ")})`,
        );
    }
    lines.push(
      "- Chấm (định dạng / hợp mục tiêu / dùng nguyên liệu): _chưa chấm_",
      "",
    );
  }
  writeFileSync("specs/050-meal-ai-suggest/ai-samples.md", lines.join("\n"));
});
