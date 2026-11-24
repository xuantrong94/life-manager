import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/todo/actions", () => ({
  toggleTodoDoneAction: vi.fn(),
}));

import { TODO_HANDLERS, toggleItem } from "@/features/todo/aggregate";
import { toggleTodoDoneAction } from "@/features/todo/actions";
import {
  describeRepeat,
  formatTodoMeta,
  sortTodos,
  taskProgress,
  todoOccursOn,
  todoViewCriteria,
} from "@/features/todo/logic";
import {
  parseTodoView,
  TODO_REPEATS,
  todoSchema,
  toggleTodoSchema,
} from "@/features/todo/schema";

describe("todoSchema (Zod)", () => {
  it("chấp nhận dữ liệu hợp lệ và chuẩn hóa chuỗi rỗng về null", () => {
    const parsed = todoSchema.safeParse({
      title: "  Họp nhóm sản phẩm  ",
      dueDate: "2026-11-23",
      dueTime: "09:00:00",
      durationMin: "60",
      tag: "  Công việc  ",
    });
    expect(parsed).toEqual({
      success: true,
      data: {
        title: "Họp nhóm sản phẩm",
        dueDate: "2026-11-23",
        dueTime: "09:00",
        durationMin: 60,
        tag: "Công việc",
        repeat: null,
        repeatDays: null,
        repeatUntil: null,
      },
    });

    const minimal = todoSchema.safeParse({
      title: "Gọi điện cho mẹ",
      dueDate: "2026-11-23",
      dueTime: "   ",
      durationMin: "",
      tag: "",
    });
    expect(minimal).toEqual({
      success: true,
      data: {
        title: "Gọi điện cho mẹ",
        dueDate: "2026-11-23",
        dueTime: null,
        durationMin: null,
        tag: null,
        repeat: null,
        repeatDays: null,
        repeatUntil: null,
      },
    });
  });

  it("từ chối tiêu đề rỗng hoặc quá 120 ký tự, ngày/giờ sai, thời lượng ngoài 1..1440, thẻ quá 30 ký tự", () => {
    expect(
      todoSchema.safeParse({ title: "   ", dueDate: "2026-11-23" }).success,
    ).toBe(false);
    expect(
      todoSchema.safeParse({
        title: "A".repeat(121),
        dueDate: "2026-11-23",
      }).success,
    ).toBe(false);
    expect(
      todoSchema.safeParse({ title: "Việc", dueDate: "2026-02-30" }).success,
    ).toBe(false);
    expect(
      todoSchema.safeParse({
        title: "Việc",
        dueDate: "2026-11-23",
        dueTime: "25:00",
      }).success,
    ).toBe(false);
    expect(
      todoSchema.safeParse({
        title: "Việc",
        dueDate: "2026-11-23",
        durationMin: 0,
      }).success,
    ).toBe(false);
    expect(
      todoSchema.safeParse({
        title: "Việc",
        dueDate: "2026-11-23",
        durationMin: 1441,
      }).success,
    ).toBe(false);
    expect(
      todoSchema.safeParse({
        title: "Việc",
        dueDate: "2026-11-23",
        tag: "T".repeat(31),
      }).success,
    ).toBe(false);
  });
});

describe("sortTodos và formatTodoMeta", () => {
  it("sortTodos xếp theo giờ tăng dần, việc không có giờ ở cuối, rồi theo thời điểm tạo", () => {
    const items = [
      {
        id: "no-time-2",
        dueTime: null,
        createdAt: new Date("2026-11-23T08:00:00Z"),
      },
      {
        id: "afternoon",
        dueTime: "14:30",
        createdAt: new Date("2026-11-23T06:00:00Z"),
      },
      {
        id: "no-time-1",
        dueTime: null,
        createdAt: new Date("2026-11-23T05:00:00Z"),
      },
      {
        id: "morning-2",
        dueTime: "09:00",
        createdAt: new Date("2026-11-23T07:00:00Z"),
      },
      {
        id: "morning-1",
        dueTime: "09:00:00",
        createdAt: new Date("2026-11-23T04:00:00Z"),
      },
    ];
    expect(sortTodos(items).map((x) => x.id)).toEqual([
      "morning-1",
      "morning-2",
      "afternoon",
      "no-time-1",
      "no-time-2",
    ]);
  });

  it("formatTodoMeta ghép giờ · thời lượng · thẻ hoặc trả chuỗi rỗng", () => {
    expect(
      formatTodoMeta({
        dueTime: "09:00:00",
        durationMin: 60,
        tag: "Công việc",
      }),
    ).toBe("09:00 · 60 phút · Công việc");
    expect(
      formatTodoMeta({
        dueTime: "21:00",
        durationMin: null,
        tag: "Routine",
      }),
    ).toBe("21:00 · Routine");
    expect(
      formatTodoMeta({
        dueTime: null,
        durationMin: null,
        tag: null,
      }),
    ).toBe("");
  });
});

describe("taskProgress và toggleTodoSchema", () => {
  it("taskProgress trả null khi 0 việc và tính đúng x/y khi có việc", () => {
    expect(taskProgress([])).toBeNull();
    expect(
      taskProgress([{ done: false }, { done: false }, { done: false }]),
    ).toEqual({
      done: 0,
      total: 3,
      percent: 0,
      label: "0/3 việc đã xong",
    });
    expect(
      taskProgress([
        { done: true },
        { done: false },
        { done: true },
        { done: false },
      ]),
    ).toEqual({
      done: 2,
      total: 4,
      percent: 50,
      label: "2/4 việc đã xong",
    });
    expect(taskProgress([{ done: true }, { done: true }])).toEqual({
      done: 2,
      total: 2,
      percent: 100,
      label: "2/2 việc đã xong",
    });
  });

  it("toggleTodoSchema kiểm UUID và boolean done", () => {
    expect(
      toggleTodoSchema.safeParse({
        id: "11111111-1111-4111-8111-111111111111",
        done: true,
      }).success,
    ).toBe(true);
    expect(
      toggleTodoSchema.safeParse({
        id: "khong-phai-uuid",
        done: true,
      }).success,
    ).toBe(false);
    expect(
      toggleTodoSchema.safeParse({
        id: "11111111-1111-4111-8111-111111111111",
        done: "true",
      }).success,
    ).toBe(false);
  });
});

describe("aggregate.ts: bảng ánh xạ TODO_HANDLERS và toggleItem", () => {
  it("nguồn lạ hoặc chưa đăng ký handler trả về lỗi tiếng Việt, không ném exception", async () => {
    const unknown = await toggleItem(
      {
        source: "unknown-source" as never,
        sourceId: "11111111-1111-4111-8111-111111111111",
      },
      true,
    );
    expect(unknown).toEqual({
      ok: false,
      error: { message: "Không lưu được, thử lại" },
    });

    const financeUnregistered = await toggleItem(
      {
        source: "finance",
        sourceId: "11111111-1111-4111-8111-111111111111",
      },
      true,
    );
    expect(financeUnregistered).toEqual({
      ok: false,
      error: { message: "Không lưu được, thử lại" },
    });
  });

  it("nguồn todo gọi handler đã đăng ký trong TODO_HANDLERS", async () => {
    vi.mocked(toggleTodoDoneAction).mockResolvedValueOnce({
      ok: true,
      data: {
        id: "11111111-1111-4111-8111-111111111111",
        title: "Việc 1",
        dueDate: "2026-11-23",
        dueTime: null,
        durationMin: null,
        tag: null,
        done: true,
        doneAt: new Date(),
        createdAt: new Date(),
      },
    });
    expect(typeof TODO_HANDLERS.todo).toBe("function");
    const res = await toggleItem(
      {
        source: "todo",
        sourceId: "11111111-1111-4111-8111-111111111111",
      },
      true,
    );
    expect(res).toEqual({ ok: true, data: { done: true } });
    expect(toggleTodoDoneAction).toHaveBeenCalledWith({
      id: "11111111-1111-4111-8111-111111111111",
      done: true,
    });
  });
});

describe("parseTodoView và todoViewCriteria (Story 2.3)", () => {
  const TODAY = "2026-11-23";

  it("parseTodoView đọc date và filter hợp lệ từ object hoặc URLSearchParams", () => {
    expect(
      parseTodoView({ date: "2026-11-24", filter: "upcoming" }, TODAY),
    ).toEqual({
      date: "2026-11-24",
      filter: "upcoming",
    });
    expect(
      parseTodoView(
        new URLSearchParams("date=2026-11-20&filter=overdue"),
        TODAY,
      ),
    ).toEqual({
      date: "2026-11-20",
      filter: "overdue",
    });
  });

  it("parseTodoView rơi về mặc định khi date/filter hỏng, ngoài biên 2000..2100 hoặc lạ", () => {
    expect(parseTodoView({}, TODAY)).toEqual({ date: TODAY, filter: null });
    expect(parseTodoView(null, TODAY)).toEqual({ date: TODAY, filter: null });
    expect(
      parseTodoView({ date: "2026-02-30", filter: "invalid" }, TODAY),
    ).toEqual({
      date: TODAY,
      filter: null,
    });
    expect(
      parseTodoView({ date: "1999-12-31", filter: "today" }, TODAY),
    ).toEqual({
      date: TODAY,
      filter: "today",
    });
    expect(
      parseTodoView({ date: "2101-01-01", filter: "done" }, TODAY),
    ).toEqual({
      date: TODAY,
      filter: "done",
    });
  });

  it("todoViewCriteria tạo đúng tiêu chí cho không lọc và 4 bộ lọc", () => {
    expect(
      todoViewCriteria({ date: "2026-11-25", filter: null }, TODAY),
    ).toEqual({
      exactDate: "2026-11-25",
      order: "time",
    });
    expect(
      todoViewCriteria({ date: "2026-11-25", filter: "today" }, TODAY),
    ).toEqual({
      exactDate: TODAY,
      order: "time",
    });
    expect(
      todoViewCriteria({ date: "2026-11-25", filter: "upcoming" }, TODAY),
    ).toEqual({
      afterDate: TODAY,
      done: false,
      order: "time",
    });
    expect(
      todoViewCriteria({ date: "2026-11-25", filter: "overdue" }, TODAY),
    ).toEqual({
      beforeDate: TODAY,
      done: false,
      order: "time",
    });
    expect(
      todoViewCriteria({ date: "2026-11-25", filter: "done" }, TODAY),
    ).toEqual({
      done: true,
      order: "doneAtDesc",
    });
  });

  it("formatTodoMeta kèm ngày dd/MM khi includeDate = true", () => {
    expect(
      formatTodoMeta(
        {
          dueDate: "2026-11-24",
          dueTime: "10:00",
          durationMin: 30,
          tag: null,
        },
        { includeDate: true },
      ),
    ).toBe("24/11 · 10:00 · 30 phút");
  });
});

describe("Việc lặp (Routine — Story 2.4): schema, todoOccursOn, describeRepeat", () => {
  it("TODO_REPEATS và todoSchema kiểm hợp lệ lặp daily/weekly, thứ và ngày kết thúc", () => {
    expect(TODO_REPEATS).toEqual(["daily", "weekly"]);

    const daily = todoSchema.safeParse({
      title: "Tập thể dục",
      dueDate: "2026-11-23",
      repeat: "daily",
      repeatUntil: "2026-12-31",
    });
    expect(daily).toEqual({
      success: true,
      data: {
        title: "Tập thể dục",
        dueDate: "2026-11-23",
        dueTime: null,
        durationMin: null,
        tag: null,
        repeat: "daily",
        repeatDays: null,
        repeatUntil: "2026-12-31",
      },
    });

    const weekly = todoSchema.safeParse({
      title: "Học tiếng Anh",
      dueDate: "2026-11-23",
      repeat: "weekly",
      repeatDays: [5, 1, 3, 1],
    });
    expect(weekly).toEqual({
      success: true,
      data: {
        title: "Học tiếng Anh",
        dueDate: "2026-11-23",
        dueTime: null,
        durationMin: null,
        tag: null,
        repeat: "weekly",
        repeatDays: [1, 3, 5],
        repeatUntil: null,
      },
    });

    // Weekly nhưng thiếu thứ -> lỗi todo.errors.repeatDaysRequired
    const weeklyNoDays = todoSchema.safeParse({
      title: "Học tiếng Anh",
      dueDate: "2026-11-23",
      repeat: "weekly",
      repeatDays: [],
    });
    expect(weeklyNoDays.success).toBe(false);
    if (!weeklyNoDays.success) {
      expect(weeklyNoDays.error.issues[0]?.message).toBe(
        "todo.errors.repeatDaysRequired",
      );
    }

    // Daily nhưng truyền repeatDays không rỗng -> lỗi
    expect(
      todoSchema.safeParse({
        title: "Tập thể dục",
        dueDate: "2026-11-23",
        repeat: "daily",
        repeatDays: [1],
      }).success,
    ).toBe(false);

    // repeatUntil trước dueDate -> lỗi todo.errors.repeatUntilBeforeStart
    const untilBefore = todoSchema.safeParse({
      title: "Tập thể dục",
      dueDate: "2026-11-23",
      repeat: "daily",
      repeatUntil: "2026-11-22",
    });
    expect(untilBefore.success).toBe(false);
    if (!untilBefore.success) {
      expect(untilBefore.error.issues[0]?.message).toBe(
        "todo.errors.repeatUntilBeforeStart",
      );
    }

    // toggleTodoSchema hỗ trợ date tùy chọn
    expect(
      toggleTodoSchema.safeParse({
        id: "11111111-1111-4111-8111-111111111111",
        done: true,
        date: "2026-11-25",
      }),
    ).toEqual({
      success: true,
      data: {
        id: "11111111-1111-4111-8111-111111111111",
        done: true,
        date: "2026-11-25",
      },
    });
  });

  it("todoOccursOn đúng ở trước ngày bắt đầu, ngày bắt đầu, biên tuần/tháng/năm nhuận và ngày kết thúc", () => {
    const dailyBounded = {
      dueDate: "2024-02-28",
      repeat: "daily" as const,
      repeatDays: null,
      repeatUntil: "2024-03-01",
    };
    expect(todoOccursOn(dailyBounded, "2024-02-27")).toBe(false); // trước ngày bắt đầu
    expect(todoOccursOn(dailyBounded, "2024-02-28")).toBe(true); // ngày bắt đầu
    expect(todoOccursOn(dailyBounded, "2024-02-29")).toBe(true); // năm nhuận
    expect(todoOccursOn(dailyBounded, "2024-03-01")).toBe(true); // gồm ngày kết thúc
    expect(todoOccursOn(dailyBounded, "2024-03-02")).toBe(false); // sau ngày kết thúc

    // Lặp hằng tuần T2 (1), T4 (3), CN (7) qua biên tuần, biên tháng và biên năm
    const weeklyRule = {
      dueDate: "2026-11-25", // Thứ Tư
      repeat: "weekly" as const,
      repeatDays: [1, 3, 7],
      repeatUntil: "2027-01-03", // Chủ nhật đầu năm mới
    };
    expect(todoOccursOn(weeklyRule, "2026-11-23")).toBe(false); // T2 nhưng trước dueDate
    expect(todoOccursOn(weeklyRule, "2026-11-25")).toBe(true); // T4 (ngày bắt đầu)
    expect(todoOccursOn(weeklyRule, "2026-11-26")).toBe(false); // T5
    expect(todoOccursOn(weeklyRule, "2026-11-29")).toBe(true); // CN cuối tuần
    expect(todoOccursOn(weeklyRule, "2026-11-30")).toBe(true); // T2 cuối tháng 11
    expect(todoOccursOn(weeklyRule, "2026-12-02")).toBe(true); // T4 đầu tháng 12
    expect(todoOccursOn(weeklyRule, "2027-01-03")).toBe(true); // CN đúng ngày kết thúc
    expect(todoOccursOn(weeklyRule, "2027-01-04")).toBe(false); // T2 sau ngày kết thúc
  });

  it("describeRepeat trả chuỗi tóm tắt tiếng Việt cho daily và weekly", () => {
    expect(describeRepeat({ repeat: null, repeatDays: null })).toBe("");
    expect(describeRepeat({ repeat: "daily", repeatDays: null })).toBe(
      "Hằng ngày",
    );
    expect(
      describeRepeat({ repeat: "weekly", repeatDays: [5, 1, 3, 7] }),
    ).toBe("T2, T4, T6, CN");
  });
});
