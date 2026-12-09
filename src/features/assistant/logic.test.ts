import { describe, expect, it } from "vitest";
import { resolveCommandItems, type CommandContext } from "./logic";
import type { AiItem } from "./schema";

const CTX: CommandContext = {
  text: "",
  today: "2026-12-08",
  defaultDate: "2026-12-08",
  categories: [
    { id: "c-food", name: "Ăn uống", kind: "expense" },
    { id: "c-other", name: "Khác", kind: "expense" },
    { id: "c-salary", name: "Lương", kind: "income" },
  ],
  wallets: [
    { id: "w-cash", name: "Tiền mặt", archivedAt: null },
    { id: "w-momo", name: "Ví Momo", archivedAt: null },
  ],
  habits: [
    { id: "h-gym", name: "Tập thể dục", kind: "check", unit: "lần" },
    { id: "h-read", name: "Đọc sách", kind: "count", unit: "trang" },
  ],
};

const run = (
  text: string,
  items: AiItem[],
  over: Partial<CommandContext> = {},
) => resolveCommandItems(items, { ...CTX, text, ...over });

const spend = (amount: number, extra: Partial<AiItem> = {}): AiItem => ({
  kind: "transaction",
  direction: "expense",
  amount,
  ...extra,
});

/** Số tiền được ghi, hoặc null khi mục bị bỏ. */
const amountOf = (text: string, item: AiItem) => {
  const [write] = run(text, [item]).writes;
  return write?.kind === "transaction" ? write.input.amountVnd : null;
};

describe("số tiền phải suy được từ câu", () => {
  it.each([
    ["cafe 30k", 30_000],
    ["cafe 30 nghìn", 30_000],
    ["đi chợ 1tr2", 1_200_000],
    ["đi chợ 1tr250", 1_250_000],
    ["tiền nhà 3,5 triệu", 3_500_000],
    ["tiền nhà 3.500.000đ", 3_500_000],
    ["tiền nhà 3,500,000", 3_500_000],
    ["mua xe 1,2 tỷ", 1_200_000_000],
    ["một triệu rưỡi tiền điện", 1_500_000],
    ["ăn phở bốn mươi lăm nghìn", 45_000],
    ["mua sách hai trăm ba mươi nghìn", 230_000],
    ["hai triệu hai tiền học", 2_200_000],
    ["mua 2 bánh 45k", 45_000],
    ["cafe 30k 2 ly", 30_000],
    ["gửi xe 500đ", 500],
  ])("%s → %d", (text, expected) => {
    expect(amountOf(text, spend(expected))).toBe(expected);
  });

  it("số trần dưới 1000 trong khoản chi hiểu là nghìn", () => {
    expect(amountOf("ăn trưa 45", spend(45_000))).toBe(45_000);
    expect(amountOf("ăn trưa 45", spend(45))).toBe(45_000);
  });

  it("khoản thu giữ nguyên số trần", () => {
    const item = spend(45_000, { direction: "income" });
    expect(amountOf("nhận 45", item)).toBeNull();
  });

  it.each([
    ["cafe 30k", 300_000],
    ["ăn trưa", 45_000],
    ["cafe 30k", 30],
    ["họp 3h chiều", 3_000],
    ["trả tiền ngày 15", 15_000],
  ])("%s không cho ghi %d", (text, amount) => {
    expect(amountOf(text, spend(amount))).toBeNull();
    expect(run(text, [spend(amount)]).skipped).toEqual([
      { source: text, reason: "Chưa thấy số tiền trong câu." },
    ]);
  });
});

describe("ví và danh mục", () => {
  const input = (
    extra: Partial<AiItem>,
    over: Partial<CommandContext> = {},
  ) => {
    const [write] = run("cafe 30k", [spend(30_000, extra)], over).writes;
    return write?.kind === "transaction" ? write.input : null;
  };

  it("khớp tên không dấu và tên gần đúng", () => {
    expect(input({ wallet: "momo", category: "an uong" })).toMatchObject({
      accountId: "w-momo",
      categoryId: "c-food",
      date: "2026-12-08",
    });
  });

  it("không nêu ví: ví dùng gần nhất nếu hợp lệ, không thì ví đầu tiên", () => {
    expect(input({}, { lastWalletId: "w-momo" })?.accountId).toBe("w-momo");
    expect(input({}, { lastWalletId: "ví-người-khác" })?.accountId).toBe(
      "w-cash",
    );
  });

  it("không khớp danh mục thì dùng Khác, không có Khác thì bỏ", () => {
    expect(input({ category: "Du lịch" })?.categoryId).toBe("c-other");
    expect(input({}, { categories: [CTX.categories[0]] })).toBeNull();
  });

  it("chưa có ví thì bỏ", () => {
    expect(input({}, { wallets: [] })).toBeNull();
  });
});

describe("nhãn hiển thị", () => {
  it("đủ số tiền, danh mục, ví, ngày; ngày gần ghi bằng chữ", () => {
    const { writes } = run("cafe 30k và mai họp 3h chiều, đọc 20 trang", [
      spend(30_000, { title: "cafe" }),
      { kind: "event", title: "Họp", date: "2026-12-09", startTime: "15:00" },
      { kind: "habit", habit: "Đọc sách", value: 20 },
    ]);
    expect(writes).toMatchObject([
      {
        tag: "Giao dịch · Chi",
        title: "30.000đ · cafe",
        details: "Khác · Tiền mặt · Hôm nay",
      },
      { tag: "Sự kiện", details: "Ngày mai, 09/12 · 15:00–16:00" },
      { title: "Đọc sách", details: "20 trang · Hôm nay" },
    ]);
  });
});

describe("sự kiện, việc, thói quen, ghi chú", () => {
  const event = (extra: Partial<AiItem>) => {
    const [write] = run("họp", [
      { kind: "event", title: "Họp", ...extra },
    ]).writes;
    return write?.kind === "event" ? write.input : null;
  };

  it("sự kiện có giờ bắt đầu dài một giờ, không giờ thì cả ngày", () => {
    expect(event({ startTime: "15:00" })).toMatchObject({
      endTime: "16:00",
      endDate: "2026-12-08",
      allDay: false,
    });
    expect(event({ startTime: "23:30" })).toMatchObject({
      endTime: "00:30",
      endDate: "2026-12-09",
    });
    expect(event({ date: "2026-12-10" })).toMatchObject({
      startDate: "2026-12-10",
      allDay: true,
      startTime: null,
      endTime: null,
    });
  });

  it("ngày sai định dạng chỉ bỏ mục đó", () => {
    const { writes, skipped } = run("họp và gọi mẹ", [
      { kind: "event", title: "Họp", date: "mai", startTime: "23:00" },
      { kind: "todo", title: "Gọi mẹ" },
    ]);
    expect(writes.map((w) => w.kind)).toEqual(["todo"]);
    expect(skipped).toHaveLength(1);
  });

  it("việc không nói ngày dùng ngày mặc định", () => {
    const { writes } = run("gọi mẹ", [{ kind: "todo", title: "Gọi mẹ" }], {
      defaultDate: "2026-12-20",
    });
    expect(writes[0]).toMatchObject({
      input: { dueDate: "2026-12-20", dueTime: null },
    });
  });

  it("thói quen: đúng người dùng, đủ số lượng, chỉ hôm nay", () => {
    const { writes, skipped } = run("đọc 20 trang", [
      { kind: "habit", habit: "đọc sách", value: 20 },
      { kind: "habit", habit: "tập thể dục" },
      { kind: "habit", habit: "Đọc sách" },
      { kind: "habit", habit: "Thiền" },
      { kind: "habit", habit: "Đọc sách", value: 5, date: "2026-12-07" },
    ]);
    expect(writes).toMatchObject([
      { habitId: "h-read", value: 20 },
      { habitId: "h-gym", value: null },
    ]);
    expect(skipped.map((s) => s.reason)).toEqual([
      "Chưa thấy số lượng của Thói quen.",
      "Không tìm thấy Thói quen này.",
      "Thói quen chỉ ghi được cho hôm nay.",
    ]);
  });

  it("ghi chú thiếu tiêu đề lấy dòng đầu; rỗng thì bỏ", () => {
    const { writes, skipped } = run("ghi chú", [
      { kind: "note", content: "Ý tưởng quà\nđồng hồ" },
      { kind: "note" },
    ]);
    expect(writes[0]).toMatchObject({ input: { title: "Ý tưởng quà" } });
    expect(skipped).toHaveLength(1);
  });

  it("tối đa 10 mục", () => {
    const items: AiItem[] = Array.from({ length: 12 }, (_, i) => ({
      kind: "todo",
      title: `Việc ${i}`,
    }));
    const { writes, skipped } = run("nhiều việc", items);
    expect(writes).toHaveLength(10);
    expect(skipped).toHaveLength(2);
  });
});
