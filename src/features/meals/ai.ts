// Lớp gọi Gemini cho gợi ý tên món (chỉ chạy ở máy chủ, Story 5.10). Không ghi log nội dung hay khóa.

import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import type { AiSlotPick, PlanSkeleton } from "./plan";
import {
  type AiPlanRecipeSummary,
  buildDraftPrompt,
  DRAFT_PLAN_JSON_SCHEMA,
  DRAFT_PLAN_SYSTEM_PROMPT,
  parseDraftPlanResult,
} from "./plan-ai";
import {
  buildSuggestPrompt,
  parseAiResult,
  type SuggestedDish,
  type SuggestInput,
  SUGGEST_JSON_SCHEMA,
  SUGGEST_SYSTEM_PROMPT,
} from "./suggest";

/** Model mặc định, gói trả phí. Đổi sang `gemini-3.8-flash` nếu bộ 10 mẫu không đạt (FR-012). */
export const AI_MODEL = "gemini-3.5-flash-lite";
export const AI_TIMEOUT_MS = 30_000;
const AI_MAX_OUTPUT_TOKENS = 2048;

/** Phần của SDK mà code dùng; test thay bằng bản giả. */
export type AiClient = {
  models: {
    generateContent(args: {
      model: string;
      contents: string;
      config: Record<string, unknown>;
    }): Promise<{
      text?: string;
      promptFeedback?: { blockReason?: unknown };
      candidates?: { finishReason?: string }[];
    }>;
  };
};

export type SuggestOutcome =
  | { kind: "ok"; dishes: SuggestedDish[] }
  | { kind: "none" }
  | {
      kind: "missingKey" | "blocked" | "truncated" | "badFormat" | "failed";
    };

export function isAiEnabled(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

function createClient(apiKey: string): AiClient {
  return new GoogleGenAI({
    apiKey,
    httpOptions: { timeout: AI_TIMEOUT_MS, retryOptions: { attempts: 1 } },
  }) as unknown as AiClient;
}

/** Hỏi Gemini một lần (không tự gọi lại, chờ tối đa 30 giây) và phân loại kết quả. */
export async function suggestDishes(
  input: SuggestInput,
  makeClient: (apiKey: string) => AiClient = createClient,
): Promise<SuggestOutcome> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { kind: "missingKey" };
  try {
    const response = await makeClient(apiKey).models.generateContent({
      model: AI_MODEL,
      contents: buildSuggestPrompt(input),
      config: {
        systemInstruction: SUGGEST_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: SUGGEST_JSON_SCHEMA,
        maxOutputTokens: AI_MAX_OUTPUT_TOKENS,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    if (response.promptFeedback?.blockReason) return { kind: "blocked" };
    const finish = response.candidates?.[0]?.finishReason;
    if (finish === "MAX_TOKENS") return { kind: "truncated" };
    if (finish && finish !== "STOP") return { kind: "blocked" };
    const raw = response.text?.trim();
    if (!raw) return { kind: "blocked" };
    const parsed = parseAiResult(raw);
    if (!parsed.ok) return { kind: "badFormat" };
    return parsed.dishes.length
      ? { kind: "ok", dishes: parsed.dishes }
      : { kind: "none" };
  } catch {
    return { kind: "failed" };
  }
}

export type DraftPlanOutcome =
  | { kind: "ok"; slots: AiSlotPick[] }
  | { kind: "missingKey" | "blocked" | "truncated" | "badFormat" | "failed" };

/** Hỏi Gemini lập bản nháp Thực đơn tuần một lần (tối đa 30 giây, không log nội dung). */
export async function draftPlan(
  skeleton: PlanSkeleton,
  recipes: readonly AiPlanRecipeSummary[],
  makeClient: (apiKey: string) => AiClient = createClient,
): Promise<DraftPlanOutcome> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return { kind: "missingKey" };
  try {
    const response = await makeClient(apiKey).models.generateContent({
      model: AI_MODEL,
      contents: buildDraftPrompt(skeleton, recipes),
      config: {
        systemInstruction: DRAFT_PLAN_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseJsonSchema: DRAFT_PLAN_JSON_SCHEMA,
        maxOutputTokens: AI_MAX_OUTPUT_TOKENS,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
    if (response.promptFeedback?.blockReason) return { kind: "blocked" };
    const finish = response.candidates?.[0]?.finishReason;
    if (finish === "MAX_TOKENS") return { kind: "truncated" };
    if (finish && finish !== "STOP") return { kind: "blocked" };
    const raw = response.text?.trim();
    if (!raw) return { kind: "blocked" };
    const parsed = parseDraftPlanResult(raw);
    if (!parsed.ok) return { kind: "badFormat" };
    return { kind: "ok", slots: parsed.slots };
  } catch {
    return { kind: "failed" };
  }
}
