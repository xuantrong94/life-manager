import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { logAiFailure, type AiFailure } from "./ai-log";

const dev = { NODE_ENV: "development", GEMINI_API_KEY: "khoa-bi-mat" };
const prod = { ...dev, NODE_ENV: "production" };
const sentence = 'hôm nay "cafe" 30k';

const spy = vi.spyOn(console, "error");
beforeEach(() => spy.mockImplementation(() => {}));
afterEach(() => spy.mockReset());

const line = () => String(spy.mock.calls[0]?.[1]);
const record = () => JSON.parse(line());

/** Lỗi như Drizzle ném: thông điệp kèm params, mã database nằm ở cause. */
function dbError() {
  return new Error(`Failed query: insert into notes\nparams: u1,${sentence}`, {
    cause: Object.assign(new Error('relation "notes" does not exist'), {
      code: "42P01",
    }),
  });
}

const base: AiFailure = {
  scope: "assistant.run",
  step: "ghi",
  kind: "failed",
  secrets: [sentence],
};

describe("logAiFailure", () => {
  it("production chỉ ghi mã, không ghi thông điệp, stack hay câu trả", () => {
    logAiFailure({ ...base, error: dbError(), reply: "gì đó" }, prod);
    expect(spy).toHaveBeenCalledOnce();
    expect(record()).toEqual({
      scope: "assistant.run",
      step: "ghi",
      kind: "failed",
      error: "Error",
      code: "42P01",
    });
  });

  it("dev ghi thêm thông điệp và cause nhưng cắt params", () => {
    logAiFailure({ ...base, secrets: [], error: dbError() }, dev);
    expect(record().message).toContain('relation "notes" does not exist');
    expect(record().message).toContain("params: <ẩn>");
    expect(record().stack).toContain("params: <ẩn>");
    expect(line()).not.toContain("cafe");
  });

  it("che khóa và câu nhập, kể cả dạng đã escape trong JSON", () => {
    const error = Object.assign(
      new Error(`khoa-bi-mat: ${sentence} ${JSON.stringify({ sentence })}`),
      { status: 400 },
    );
    logAiFailure({ ...base, error }, dev);
    expect(record().code).toBe(400);
    expect(line()).not.toContain("khoa-bi-mat");
    expect(line()).not.toContain("cafe");
  });

  it("che các trường lặp lại lời người dùng trong câu AI trả", () => {
    const reply = JSON.stringify({
      items: [{ source: "cafe 30k", title: "cafe", amount: -1 }],
    });
    logAiFailure({ ...base, secrets: [], kind: "badFormat", reply }, dev);
    expect(record().reply).toContain('"amount":-1');
    expect(record().reply).not.toContain("cafe");
  });

  it("không ném khi lỗi lạ", () => {
    const loop: { cause?: unknown } = {};
    loop.cause = loop;
    expect(() => logAiFailure({ ...base, error: loop }, dev)).not.toThrow();
  });
});
