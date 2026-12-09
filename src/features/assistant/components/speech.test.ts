import { describe, expect, it } from "vitest";
import {
  appendHeard,
  joinHeard,
  listen,
  type Recognition,
  type SpeechIssue,
} from "./speech";

class FakeRecognition implements Recognition {
  static last: FakeRecognition;
  static failStart = false;
  lang = "";
  continuous = false;
  interimResults = false;
  onresult: Recognition["onresult"] = null;
  onerror: Recognition["onerror"] = null;
  onend: Recognition["onend"] = null;
  calls: string[] = [];

  constructor() {
    FakeRecognition.last = this;
  }
  start() {
    if (FakeRecognition.failStart) throw new Error("InvalidStateError");
    this.calls.push("start");
  }
  stop() {
    this.calls.push("stop");
  }
  abort() {
    this.calls.push("abort");
  }
  say(...segments: string[]) {
    this.onresult?.({
      results: segments.map((transcript) => [{ transcript }]),
    });
  }
}

function session(base = "") {
  FakeRecognition.failStart = false;
  const texts: string[] = [];
  const done: (SpeechIssue | null)[] = [];
  const listening = listen(FakeRecognition, {
    base,
    maxLength: 500,
    onText: (text) => texts.push(text),
    onDone: (issue) => done.push(issue),
  });
  return { listening, texts, done, mic: FakeRecognition.last };
}

describe("listen", () => {
  it("nghe tiếng Việt, chữ hiện dần và nối vào chữ đã có", () => {
    const { mic, texts, done, listening } = session("cafe 30k ");
    expect(mic).toMatchObject({ lang: "vi-VN", interimResults: true });
    mic.say("và mai");
    mic.say("và mai gọi mẹ");
    expect(texts).toEqual(["cafe 30k và mai", "cafe 30k và mai gọi mẹ"]);
    listening.stop();
    mic.onend?.();
    expect(done).toEqual([null]);
    expect(mic.calls).toEqual(["start", "stop"]);
  });

  it("trình duyệt tự dừng thì kết thúc, không nghe lại", () => {
    const { mic, done } = session();
    mic.say("ăn trưa");
    mic.onend?.();
    expect(done).toEqual([null]);
    expect(mic.calls).toEqual(["start"]);
  });

  it("Hủy trả ô về như trước và bỏ kết quả đến muộn", () => {
    const { mic, texts, done, listening } = session("cafe 30k");
    mic.say("nhầm");
    const late = mic.onresult;
    listening.cancel();
    expect(texts.at(-1)).toBe("cafe 30k");
    expect(done).toEqual([null]);
    expect(mic.calls).toContain("abort");
    expect(mic.onresult).toBeNull();
    expect(late).not.toBeNull();
  });

  it("đóng sheet: tắt micro, không đổi chữ, không báo", () => {
    const { mic, texts, done, listening } = session();
    listening.dispose();
    expect(mic.calls).toContain("abort");
    expect(texts).toEqual([]);
    expect(done).toEqual([]);
  });

  it.each([
    ["not-allowed", "denied"],
    ["no-speech", "silent"],
    ["network", "failed"],
    ["service-not-allowed", "failed"],
    ["audio-capture", "failed"],
    ["language-not-supported", "failed"],
  ])("%s → %s", (error, issue) => {
    const { mic, done } = session();
    mic.onerror?.({ error });
    mic.onend?.();
    expect(done).toEqual([issue]);
  });

  it("kết thúc mà không có chữ nào là không nghe thấy gì", () => {
    const { mic, done } = session();
    mic.onend?.();
    expect(done).toEqual(["silent"]);
  });

  it("trình duyệt không chịu dừng thì bấm lần nữa ngắt hẳn", () => {
    const { mic, done, listening } = session();
    mic.say("ăn trưa");
    listening.stop();
    listening.stop();
    expect(done).toEqual([null]);
    expect(mic.calls).toEqual(["start", "stop", "abort"]);
  });

  it("không bật được micro thì báo lỗi", async () => {
    FakeRecognition.failStart = true;
    const done: (SpeechIssue | null)[] = [];
    listen(FakeRecognition, {
      base: "",
      maxLength: 500,
      onText: () => {},
      onDone: (issue) => done.push(issue),
    });
    await Promise.resolve();
    expect(done).toEqual(["failed"]);
  });
});

describe("ghép chữ", () => {
  it("bỏ đoạn lặp tích lũy và cắt theo giới hạn", () => {
    expect(joinHeard(["cafe", "cafe 30k", " và mai"])).toBe("cafe 30k và mai");
    expect(appendHeard("abc", "", 500)).toBe("abc");
    expect(appendHeard("", "x".repeat(600), 500)).toHaveLength(500);
  });
});
