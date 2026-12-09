import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { analyzeCommand, assistantAiBaseUrl, type CommandAiInput } from "./ai";

const INPUT: CommandAiInput = {
  text: "mai gọi mẹ",
  today: "2026-12-08",
  defaultDate: "2026-12-08",
  expenseCategories: ["Khác"],
  incomeCategories: ["Lương"],
  wallets: ["Tiền mặt"],
  habits: [],
};

type Response = {
  text?: string;
  promptFeedback?: { blockReason?: string };
  candidates?: { finishReason?: string }[];
};

function fake(response: Response | Error) {
  const sent: string[] = [];
  return {
    sent,
    client: {
      models: {
        async generateContent(args: { contents: string }) {
          sent.push(args.contents);
          if (response instanceof Error) throw response;
          return response;
        },
      },
    },
  };
}

const ITEMS = [{ kind: "todo", source: "mai gọi mẹ", title: "Gọi mẹ" }];

const logged = vi.spyOn(console, "error");
beforeEach(() => logged.mockImplementation(() => {}));
afterEach(() => logged.mockReset());

describe("analyzeCommand", () => {
  it("trả các thao tác, gọi đúng một lần", async () => {
    const { client, sent } = fake({ text: JSON.stringify({ items: ITEMS }) });
    expect(await analyzeCommand(INPUT, client)).toEqual({
      kind: "ok",
      items: ITEMS,
    });
    expect(sent).toHaveLength(1);
    expect(logged).not.toHaveBeenCalled();
    expect(Object.keys(JSON.parse(sent[0]))).toEqual([
      "cau",
      "homNay",
      "thuTrongTuan",
      "muiGio",
      "ngayMacDinh",
      "danhMucChi",
      "danhMucThu",
      "vi",
      "thoiQuen",
    ]);
  });

  it.each<[string, Response | Error]>([
    ["blocked", { promptFeedback: { blockReason: "SAFETY" } }],
    ["blocked", { candidates: [{ finishReason: "SAFETY" }] }],
    ["blocked", {}],
    ["truncated", { candidates: [{ finishReason: "MAX_TOKENS" }] }],
    ["badFormat", { text: "không phải JSON" }],
    ["badFormat", { text: '{"items":[{"kind":"delete"}]}' }],
    ["failed", new Error("network")],
  ])("%s", async (kind, response) => {
    expect(await analyzeCommand(INPUT, fake(response).client)).toEqual({
      kind,
    });
    expect(logged).toHaveBeenCalledOnce();
    const line = String(logged.mock.calls[0][1]);
    expect(JSON.parse(line)).toMatchObject({
      scope: "assistant.analyze",
      kind,
    });
    expect(line).not.toContain(INPUT.text);
  });
});

describe("assistantAiBaseUrl", () => {
  const url = (value: string, nodeEnv = "development") =>
    assistantAiBaseUrl({
      ASSISTANT_GEMINI_BASE_URL: value,
      NODE_ENV: nodeEnv,
    });

  it("nhận địa chỉ trên chính máy khi không phải production", () => {
    expect(url("http://127.0.0.1:3199")).toBe("http://127.0.0.1:3199");
    expect(url("http://localhost:3199")).toBe("http://localhost:3199");
    expect(url("http://[::1]:3199", "test")).toBe("http://[::1]:3199");
  });

  it("production bỏ qua", () => {
    expect(url("http://127.0.0.1:3199", "production")).toBeUndefined();
  });

  it.each([
    "",
    "https://example.com",
    "http://localhost.example.com",
    "http://127.0.0.1@example.com",
    "http://192.168.1.10:3199",
    "file:///tmp/x",
    "không phải địa chỉ",
  ])("bỏ qua %j", (value) => {
    expect(url(value)).toBeUndefined();
  });
});
