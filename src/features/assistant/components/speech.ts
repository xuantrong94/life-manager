/**
 * Nhận dạng giọng nói bằng Web Speech API của trình duyệt (FR-50). Âm thanh do trình duyệt xử lý;
 * app chỉ nhận chữ, không lưu và không gửi đi cho tới khi người dùng bấm gửi.
 */

type RecognitionResultEvent = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

export type Recognition = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
};

export type RecognitionCtor = new () => Recognition;

/** Hàm dựng của trình duyệt, hoặc `null` khi không hỗ trợ (phía máy chủ cũng là `null`). */
export function getRecognitionCtor(): RecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type SpeechIssue = "denied" | "silent" | "failed";

function issueOf(error: string): SpeechIssue | null {
  if (error === "aborted") return null;
  if (error === "not-allowed") return "denied";
  return error === "no-speech" ? "silent" : "failed";
}

/** Ghép các đoạn nghe được; Chrome trên Android hay trả đoạn sau chứa lại cả đoạn trước. */
export function joinHeard(segments: readonly string[]): string {
  return segments.reduce((heard, segment) => {
    const next = segment.trim();
    if (!next) return heard;
    if (!heard || next.startsWith(heard)) return next;
    return `${heard} ${next}`;
  }, "");
}

/** Nối chữ vừa nghe vào cuối chữ đã có. */
export function appendHeard(base: string, heard: string, max: number): string {
  if (!heard) return base;
  const before = base.trimEnd();
  return (before ? `${before} ${heard}` : heard).slice(0, max);
}

type Options = {
  base: string;
  maxLength: number;
  onText: (text: string) => void;
  /** Lần nghe kết thúc; `issue` là lỗi cần báo, nếu có. */
  onDone: (issue: SpeechIssue | null) => void;
};

export type Listening = {
  /** Dừng và giữ chữ đã nghe; bấm lần nữa khi trình duyệt chưa chịu dừng thì ngắt hẳn. */
  stop(): void;
  /** Ngắt và trả ô về như trước khi nghe. */
  cancel(): void;
  /** Ngắt khi đóng sheet: không đổi chữ, không báo gì. */
  dispose(): void;
};

/** Một lần nghe. Không tự nghe lại, không tự gửi. */
export function listen(Ctor: RecognitionCtor, options: Options): Listening {
  const { base, maxLength, onText, onDone } = options;
  let recognition: Recognition | null = null;
  let over = false;
  let stopping = false;
  let heardAny = false;
  let issue: SpeechIssue | null = null;

  const detach = () => {
    over = true;
    if (!recognition) return;
    recognition.onresult = recognition.onerror = recognition.onend = null;
  };
  const finish = (result: SpeechIssue | null) => {
    if (over) return;
    detach();
    onDone(result);
  };
  const abort = () => {
    try {
      recognition?.abort();
    } catch {
      // Đã dừng sẵn.
    }
  };

  try {
    recognition = new Ctor();
    recognition.lang = "vi-VN";
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event) => {
      const heard = joinHeard(
        Array.from(event.results, (r) => r[0]?.transcript ?? ""),
      );
      heardAny = heard !== "";
      onText(appendHeard(base, heard, maxLength));
    };
    recognition.onerror = (event) => {
      issue = issueOf(event.error);
    };
    recognition.onend = () => finish(issue ?? (heardAny ? null : "silent"));
    recognition.start();
  } catch {
    // Báo sau để nơi gọi kịp nhận đối tượng Listening.
    queueMicrotask(() => finish("failed"));
  }

  return {
    stop() {
      if (over) return;
      if (stopping) {
        abort();
        finish(heardAny ? null : "silent");
        return;
      }
      stopping = true;
      try {
        recognition?.stop();
      } catch {
        finish(issue);
      }
    },
    cancel() {
      if (over) return;
      detach();
      abort();
      onText(base);
      onDone(null);
    },
    dispose() {
      if (over) return;
      detach();
      abort();
    },
  };
}
