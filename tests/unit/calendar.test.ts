import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  buildQuickEventInput,
  buildWeekDays,
  describeEventDay,
  describeEventRepeat,
  type EventRecord,
  expandEventOccurrences,
  groupEventsByDate,
  minRepeatGapDays,
  shiftCalendarDate,
  sortEvents,
  summarizeDayItems,
  validateEventRepeat,
} from "@/features/calendar/logic";
import {
  CALENDAR_TYPE_CHIPS,
  EVENT_COLORS,
  eventSchema,
  parseCalendarDate,
  parseCalendarView,
} from "@/features/calendar/schema";

describe("parseCalendarDate và parseCalendarView (Story 2.5 + 2.6)", () => {
  const TODAY = "2026-11-24";

  it("parseCalendarDate đọc date hợp lệ từ object hoặc URLSearchParams và rơi về today khi hỏng hoặc ngoài biên 2000..2100", () => {
    expect(parseCalendarDate({ date: "2026-11-25" }, TODAY)).toBe("2026-11-25");
    expect(
      parseCalendarDate(new URLSearchParams("date=2026-12-01"), TODAY),
    ).toBe("2026-12-01");
    expect(parseCalendarDate({}, TODAY)).toBe(TODAY);
    expect(parseCalendarDate(null, TODAY)).toBe(TODAY);
    expect(parseCalendarDate({ date: "2026-02-30" }, TODAY)).toBe(TODAY);
    expect(parseCalendarDate({ date: "1999-12-31" }, TODAY)).toBe(TODAY);
    expect(parseCalendarDate({ date: "2101-01-01" }, TODAY)).toBe(TODAY);
  });

  it("parseCalendarView chuẩn hóa view (month|week), date và types (mặc định, none, khóa lạ)", () => {
    expect(CALENDAR_TYPE_CHIPS).toEqual([
      { key: "calendar", labelKey: "calendar.types.calendar" },
      { key: "finance", labelKey: "calendar.types.finance" },
    ]);

    expect(parseCalendarView({}, TODAY)).toEqual({
      view: "month",
      date: TODAY,
      types: ["calendar", "finance"],
    });

    expect(
      parseCalendarView(
        new URLSearchParams("view=week&date=2026-11-30&types=calendar"),
        TODAY,
      ),
    ).toEqual({
      view: "week",
      date: "2026-11-30",
      types: ["calendar"],
    });

    expect(parseCalendarView({ view: "week", types: "none" }, TODAY)).toEqual({
      view: "week",
      date: TODAY,
      types: [],
    });

    // Khóa lạ hoặc giá trị hỏng rơi về mặc định, không ném lỗi
    expect(
      parseCalendarView(
        {
          view: "year",
          date: "invalid-date",
          types: "unknown,other",
        },
        TODAY,
      ),
    ).toEqual({
      view: "month",
      date: TODAY,
      types: ["calendar", "finance"],
    });

    expect(
      parseCalendarView({ types: "unknown,calendar,calendar" }, TODAY).types,
    ).toEqual(["calendar"]);
  });
});

describe("buildMonthGrid, buildWeekDays, groupEventsByDate và shiftCalendarDate (Story 2.6)", () => {
  it("buildMonthGrid luôn trả 42 ô bắt đầu từ Thứ Hai, đúng ở tháng bắt đầu Chủ nhật (11/2026), tháng bắt đầu Thứ Hai (06/2026), năm nhuận (02/2024) và biên 2000/2100", () => {
    // Tháng 11/2026: 01/11 là Chủ nhật -> lưới bắt đầu từ Thứ Hai 26/10/2026 đến Chủ nhật 06/12/2026
    const nov2026 = buildMonthGrid("2026-11-24");
    expect(nov2026).toHaveLength(42);
    expect(nov2026[0]).toEqual({
      date: "2026-10-26",
      inMonth: false,
      inRange: true,
    });
    expect(nov2026[6]).toEqual({
      date: "2026-11-01",
      inMonth: true,
      inRange: true,
    });
    expect(nov2026[35]).toEqual({
      date: "2026-11-30",
      inMonth: true,
      inRange: true,
    });
    expect(nov2026[41]).toEqual({
      date: "2026-12-06",
      inMonth: false,
      inRange: true,
    });

    // Tháng 06/2026: 01/06 là Thứ Hai -> ô đầu tiên chính là 2026-06-01
    const jun2026 = buildMonthGrid("2026-06-15");
    expect(jun2026).toHaveLength(42);
    expect(jun2026[0]).toEqual({
      date: "2026-06-01",
      inMonth: true,
      inRange: true,
    });
    expect(jun2026[29]).toEqual({
      date: "2026-06-30",
      inMonth: true,
      inRange: true,
    });
    expect(jun2026[30]).toEqual({
      date: "2026-07-01",
      inMonth: false,
      inRange: true,
    });

    // Tháng 02/2024 (năm nhuận, 29 ngày): có ô 2024-02-29 với inMonth = true
    const feb2024 = buildMonthGrid("2024-02-10");
    expect(feb2024.find((c) => c.date === "2024-02-29")).toEqual({
      date: "2024-02-29",
      inMonth: true,
      inRange: true,
    });

    // Biên 01/2000: các ô đệm của tháng 12/1999 có inRange = false
    const jan2000 = buildMonthGrid("2000-01-01");
    expect(jan2000[0]).toEqual({
      date: "1999-12-27",
      inMonth: false,
      inRange: false,
    });
    expect(jan2000[5]).toEqual({
      date: "2000-01-01",
      inMonth: true,
      inRange: true,
    });

    // Biên 12/2100: các ô đệm của tháng 01/2101 có inRange = false
    const dec2100 = buildMonthGrid("2100-12-31");
    expect(dec2100.find((c) => c.date === "2100-12-31")?.inRange).toBe(true);
    expect(dec2100.find((c) => c.date === "2101-01-01")?.inRange).toBe(false);
  });

  it("buildWeekDays trả 7 ngày từ Thứ Hai đến Chủ nhật và đánh dấu inMonth/inRange đúng", () => {
    const week = buildWeekDays("2026-12-01"); // Thứ Ba 01/12/2026 -> tuần từ 30/11 đến 06/12
    expect(week).toHaveLength(7);
    expect(week[0]).toEqual({
      date: "2026-11-30",
      inMonth: false,
      inRange: true,
    });
    expect(week[1]).toEqual({
      date: "2026-12-01",
      inMonth: true,
      inRange: true,
    });
    expect(week[6]).toEqual({
      date: "2026-12-06",
      inMonth: true,
      inRange: true,
    });
  });

  it("groupEventsByDate phân bổ Sự kiện nhiều ngày vào từng ngày trong khoảng [from, to] và sắp bằng sortEvents", () => {
    const events: EventRecord[] = [
      {
        id: "ev-timed",
        title: "Họp sáng",
        startDate: "2026-11-23",
        endDate: "2026-11-23",
        startTime: "09:00",
        endTime: "10:00",
        allDay: false,
        color: "green",
        note: null,
        createdAt: new Date("2026-11-20T08:00:00Z"),
      },
      {
        id: "ev-multi",
        title: "Hội nghị 3 ngày",
        startDate: "2026-11-22",
        endDate: "2026-11-24",
        startTime: null,
        endTime: null,
        allDay: true,
        color: "purple",
        note: null,
        createdAt: new Date("2026-11-20T09:00:00Z"),
      },
    ];

    const grouped = groupEventsByDate(events, "2026-11-23", "2026-11-25");
    expect(Object.keys(grouped).sort()).toEqual(["2026-11-23", "2026-11-24"]);
    expect(grouped["2026-11-23"]?.map((e) => e.id)).toEqual([
      "ev-multi",
      "ev-timed",
    ]);
    expect(grouped["2026-11-24"]?.map((e) => e.id)).toEqual(["ev-multi"]);
  });

  it("shiftCalendarDate dịch tháng (kẹp cuối tháng) và tuần, trả null khi ra ngoài 2000-01-01..2100-12-31", () => {
    expect(shiftCalendarDate("2026-01-31", "month", 1)).toBe("2026-02-28");
    expect(shiftCalendarDate("2024-01-31", "month", 1)).toBe("2024-02-29");
    expect(shiftCalendarDate("2026-11-24", "week", 1)).toBe("2026-12-01");
    expect(shiftCalendarDate("2026-11-24", "week", -1)).toBe("2026-11-17");
    expect(shiftCalendarDate("2000-01-15", "month", -1)).toBeNull();
    expect(shiftCalendarDate("2000-01-03", "week", -1)).toBeNull();
    expect(shiftCalendarDate("2100-12-15", "month", 1)).toBeNull();
    expect(shiftCalendarDate("2100-12-28", "week", 1)).toBeNull();
  });
});

describe("eventSchema và EVENT_COLORS (Story 2.5 + 2.7)", () => {
  it("EVENT_COLORS có 6 khóa màu cố định và eventSchema chấp nhận Sự kiện có giờ / cả ngày / nhiều ngày / lặp lại", () => {
    expect(EVENT_COLORS).toEqual([
      "blue",
      "green",
      "purple",
      "pink",
      "orange",
      "yellow",
    ]);

    const timed = eventSchema.safeParse({
      title: "  Họp nhóm sản phẩm  ",
      startDate: "2026-11-23",
      endDate: "2026-11-23",
      startTime: "09:00:00",
      endTime: "10:30",
      allDay: false,
      color: "green",
      note: "  Phòng họp tầng 3  ",
    });
    expect(timed).toEqual({
      success: true,
      data: {
        title: "Họp nhóm sản phẩm",
        startDate: "2026-11-23",
        endDate: "2026-11-23",
        startTime: "09:00",
        endTime: "10:30",
        allDay: false,
        color: "green",
        note: "Phòng họp tầng 3",
        repeat: null,
        repeatDays: null,
        repeatUntil: null,
      },
    });

    const allDayEvent = eventSchema.safeParse({
      title: "Hội nghị công nghệ",
      startDate: "2026-11-22",
      endDate: "2026-11-24",
      startTime: "08:00",
      endTime: "17:00",
      allDay: true,
    });
    expect(allDayEvent).toEqual({
      success: true,
      data: {
        title: "Hội nghị công nghệ",
        startDate: "2026-11-22",
        endDate: "2026-11-24",
        startTime: null,
        endTime: null,
        allDay: true,
        color: "green",
        note: null,
        repeat: null,
        repeatDays: null,
        repeatUntil: null,
      },
    });

    const startOnly = eventSchema.safeParse({
      title: "Khám răng",
      startDate: "2026-11-23",
      startTime: "14:00",
      color: "pink",
    });
    expect(startOnly).toEqual({
      success: true,
      data: {
        title: "Khám răng",
        startDate: "2026-11-23",
        endDate: "2026-11-23",
        startTime: "14:00",
        endTime: null,
        allDay: false,
        color: "pink",
        note: null,
        repeat: null,
        repeatDays: null,
        repeatUntil: null,
      },
    });

    const weeklyRecurring = eventSchema.safeParse({
      title: "Họp đồng bộ tuần",
      startDate: "2026-11-23",
      endDate: "2026-11-23",
      startTime: "09:00",
      endTime: "09:30",
      repeat: "weekly",
      repeatDays: [3, 1, 3],
      repeatUntil: "2026-12-31",
    });
    expect(weeklyRecurring).toEqual({
      success: true,
      data: {
        title: "Họp đồng bộ tuần",
        startDate: "2026-11-23",
        endDate: "2026-11-23",
        startTime: "09:00",
        endTime: "09:30",
        allDay: false,
        color: "green",
        note: null,
        repeat: "weekly",
        repeatDays: [1, 3],
        repeatUntil: "2026-12-31",
      },
    });

    const monthlyRecurring = eventSchema.safeParse({
      title: "Chốt lương & đối soát",
      startDate: "2026-11-23",
      repeat: "monthly",
      repeatUntil: "2027-06-30",
    });
    expect(monthlyRecurring.success).toBe(true);
    if (monthlyRecurring.success) {
      expect(monthlyRecurring.data.repeat).toBe("monthly");
      expect(monthlyRecurring.data.repeatDays).toBeNull();
      expect(monthlyRecurring.data.repeatUntil).toBe("2027-06-30");
    }

    const yearlyRecurring = eventSchema.safeParse({
      title: "Sinh nhật Mẹ",
      startDate: "2026-11-23",
      allDay: true,
      repeat: "yearly",
    });
    expect(yearlyRecurring.success).toBe(true);
  });

  it("từ chối tiêu đề/ghi chú quá dài, chỉ có giờ kết thúc, giờ kết thúc <= giờ bắt đầu cùng ngày, ngày kết thúc < ngày bắt đầu, quá 366 ngày, hoặc quy tắc lặp sai", () => {
    expect(
      eventSchema.safeParse({ title: "   ", startDate: "2026-11-23" }).success,
    ).toBe(false);
    expect(
      eventSchema.safeParse({
        title: "A".repeat(121),
        startDate: "2026-11-23",
      }).success,
    ).toBe(false);
    expect(
      eventSchema.safeParse({
        title: "Sự kiện",
        startDate: "2026-11-23",
        note: "N".repeat(1001),
      }).success,
    ).toBe(false);

    const endWithoutStart = eventSchema.safeParse({
      title: "Sự kiện",
      startDate: "2026-11-23",
      endTime: "10:00",
    });
    expect(endWithoutStart.success).toBe(false);
    if (!endWithoutStart.success) {
      expect(endWithoutStart.error.issues[0]?.message).toBe(
        "calendar.errors.endTimeRequiresStart",
      );
    }

    const endBeforeStartTime = eventSchema.safeParse({
      title: "Sự kiện",
      startDate: "2026-11-23",
      endDate: "2026-11-23",
      startTime: "09:00",
      endTime: "08:00",
    });
    expect(endBeforeStartTime.success).toBe(false);
    if (!endBeforeStartTime.success) {
      expect(endBeforeStartTime.error.issues[0]?.message).toBe(
        "calendar.errors.endTimeBeforeStart",
      );
    }

    expect(
      eventSchema.safeParse({
        title: "Sự kiện",
        startDate: "2026-11-23",
        endDate: "2026-11-23",
        startTime: "09:00",
        endTime: "09:00",
      }).success,
    ).toBe(false);

    const endBeforeStartDate = eventSchema.safeParse({
      title: "Sự kiện",
      startDate: "2026-11-23",
      endDate: "2026-11-22",
    });
    expect(endBeforeStartDate.success).toBe(false);
    if (!endBeforeStartDate.success) {
      expect(endBeforeStartDate.error.issues[0]?.message).toBe(
        "calendar.errors.endDateBeforeStart",
      );
    }

    const tooFar = eventSchema.safeParse({
      title: "Sự kiện",
      startDate: "2026-01-01",
      endDate: "2027-01-03",
    });
    expect(tooFar.success).toBe(false);
    if (!tooFar.success) {
      expect(tooFar.error.issues[0]?.message).toBe(
        "calendar.errors.endDateTooFar",
      );
    }

    // Lặp tuần nhưng không chọn thứ
    const weeklyNoDays = eventSchema.safeParse({
      title: "Họp",
      startDate: "2026-11-23",
      repeat: "weekly",
      repeatDays: [],
    });
    expect(weeklyNoDays.success).toBe(false);
    if (!weeklyNoDays.success) {
      expect(weeklyNoDays.error.issues[0]?.message).toBe(
        "calendar.errors.repeatDaysRequired",
      );
    }

    // Lặp ngày/tháng/năm nhưng gửi repeatDays
    expect(
      eventSchema.safeParse({
        title: "Họp",
        startDate: "2026-11-23",
        repeat: "monthly",
        repeatDays: [1],
      }).success,
    ).toBe(false);

    // Không lặp nhưng gửi repeatUntil
    expect(
      eventSchema.safeParse({
        title: "Họp",
        startDate: "2026-11-23",
        repeat: null,
        repeatUntil: "2026-12-01",
      }).success,
    ).toBe(false);

    // repeatUntil < startDate
    const untilBeforeStart = eventSchema.safeParse({
      title: "Họp",
      startDate: "2026-11-23",
      repeat: "daily",
      repeatUntil: "2026-11-20",
    });
    expect(untilBeforeStart.success).toBe(false);
    if (!untilBeforeStart.success) {
      expect(untilBeforeStart.error.issues[0]?.message).toBe(
        "calendar.errors.repeatUntilBeforeStart",
      );
    }
  });
});

describe("sortEvents và describeEventDay (Story 2.5)", () => {
  it("sortEvents xếp Sự kiện cả ngày / không có giờ bắt đầu trong ngày trước, rồi theo giờ bắt đầu tăng dần, rồi theo createdAt", () => {
    const items = [
      {
        id: "afternoon",
        startDate: "2026-11-23",
        endDate: "2026-11-23",
        startTime: "14:00",
        allDay: false,
        createdAt: new Date("2026-11-23T05:00:00Z"),
      },
      {
        id: "multiday-day2",
        startDate: "2026-11-22",
        endDate: "2026-11-24",
        startTime: "08:00",
        allDay: false,
        createdAt: new Date("2026-11-22T06:00:00Z"),
      },
      {
        id: "morning",
        startDate: "2026-11-23",
        endDate: "2026-11-23",
        startTime: "09:00",
        allDay: false,
        createdAt: new Date("2026-11-23T04:00:00Z"),
      },
      {
        id: "allday",
        startDate: "2026-11-22",
        endDate: "2026-11-24",
        startTime: null,
        allDay: true,
        createdAt: new Date("2026-11-22T03:00:00Z"),
      },
    ];

    expect(sortEvents(items, "2026-11-23").map((x) => x.id)).toEqual([
      "allday",
      "multiday-day2",
      "morning",
      "afternoon",
    ]);
  });

  it("describeEventDay tạo đúng dòng phụ cho Sự kiện một ngày và nhiều ngày kèm tên màu", () => {
    expect(
      describeEventDay(
        {
          startDate: "2026-11-23",
          endDate: "2026-11-23",
          startTime: null,
          endTime: null,
          allDay: true,
          color: "blue",
        },
        "2026-11-23",
      ),
    ).toBe("Cả ngày · Xanh dương");

    expect(
      describeEventDay(
        {
          startDate: "2026-11-23",
          endDate: "2026-11-23",
          startTime: "09:00",
          endTime: "10:30",
          allDay: false,
          color: "green",
        },
        "2026-11-23",
      ),
    ).toBe("09:00–10:30 · Xanh lá");

    expect(
      describeEventDay(
        {
          startDate: "2026-11-23",
          endDate: "2026-11-23",
          startTime: "14:00",
          endTime: null,
          allDay: false,
          color: "pink",
        },
        "2026-11-23",
      ),
    ).toBe("14:00 · Hồng");

    const multiAllDay = {
      startDate: "2026-11-22",
      endDate: "2026-11-24",
      startTime: null,
      endTime: null,
      allDay: true,
      color: "purple" as const,
    };
    expect(describeEventDay(multiAllDay, "2026-11-22")).toBe(
      "Cả ngày · Ngày 1/3 · Tím",
    );
    expect(describeEventDay(multiAllDay, "2026-11-23")).toBe(
      "Cả ngày · Ngày 2/3 · Tím",
    );
    expect(describeEventDay(multiAllDay, "2026-11-24")).toBe(
      "Cả ngày · Ngày 3/3 · Tím",
    );

    const multiTimed = {
      startDate: "2026-11-22",
      endDate: "2026-11-24",
      startTime: "08:30",
      endTime: "17:00",
      allDay: false,
      color: "orange" as const,
    };
    expect(describeEventDay(multiTimed, "2026-11-22")).toBe(
      "Ngày 1/3 · từ 08:30 · Cam",
    );
    expect(describeEventDay(multiTimed, "2026-11-23")).toBe(
      "Ngày 2/3 · Cả ngày · Cam",
    );
    expect(describeEventDay(multiTimed, "2026-11-24")).toBe(
      "Ngày 3/3 · đến 17:00 · Cam",
    );
  });
});

describe("Sự kiện lặp: minRepeatGapDays, validateEventRepeat, describeEventRepeat và expandEventOccurrences (Story 2.7, FR-10)", () => {
  const baseEvent: EventRecord = {
    id: "ev-rec-1",
    title: "Sự kiện lặp",
    startDate: "2026-11-23",
    endDate: "2026-11-23",
    startTime: "09:00",
    endTime: "09:30",
    allDay: false,
    color: "green",
    note: null,
    repeat: null,
    repeatDays: null,
    repeatUntil: null,
    createdAt: new Date("2026-11-20T08:00:00Z"),
  };

  it("minRepeatGapDays và validateEventRepeat kiểm tra độ dài sự kiện không vượt quá chu kỳ lặp", () => {
    expect(minRepeatGapDays(null)).toBe(Number.POSITIVE_INFINITY);
    expect(minRepeatGapDays("daily")).toBe(1);
    expect(minRepeatGapDays("weekly", [1])).toBe(7);
    expect(minRepeatGapDays("weekly", [1, 3])).toBe(2);
    expect(minRepeatGapDays("weekly", [1, 6])).toBe(2); // T7 -> T2 cách 2 ngày
    expect(minRepeatGapDays("monthly")).toBe(28);
    expect(minRepeatGapDays("yearly")).toBe(365);

    expect(
      validateEventRepeat({
        startDate: "2026-11-23",
        endDate: "2026-11-23",
        repeat: "daily",
      }),
    ).toBeNull();

    // Sự kiện 3 ngày lặp hằng ngày -> lỗi
    expect(
      validateEventRepeat({
        startDate: "2026-11-23",
        endDate: "2026-11-25",
        repeat: "daily",
      }),
    ).toEqual({
      field: "repeat",
      key: "calendar.errors.repeatSpanExceedsCycle",
      message: "Sự kiện dài 3 ngày không thể lặp hằng ngày (tối đa 1 ngày)",
    });

    // Sự kiện 3 ngày lặp hằng tuần T2, T4 (cách nhau 2 ngày) -> lỗi (tối đa 2 ngày)
    expect(
      validateEventRepeat({
        startDate: "2026-11-23",
        endDate: "2026-11-25",
        repeat: "weekly",
        repeatDays: [1, 3],
      }),
    ).toEqual({
      field: "repeat",
      key: "calendar.errors.repeatSpanExceedsCycle",
      message: "Sự kiện dài 3 ngày không thể lặp hằng tuần (tối đa 2 ngày)",
    });

    // Sự kiện 2 ngày lặp hằng tuần T2 -> hợp lệ (2 <= 7)
    expect(
      validateEventRepeat({
        startDate: "2026-11-23",
        endDate: "2026-11-24",
        repeat: "weekly",
        repeatDays: [1],
      }),
    ).toBeNull();

    // Sự kiện 30 ngày lặp hằng tháng -> lỗi (tối đa 28 ngày)
    expect(
      validateEventRepeat({
        startDate: "2026-11-01",
        endDate: "2026-11-30",
        repeat: "monthly",
      }),
    ).toEqual({
      field: "repeat",
      key: "calendar.errors.repeatSpanExceedsCycle",
      message: "Sự kiện dài 30 ngày không thể lặp hằng tháng (tối đa 28 ngày)",
    });

    // Sự kiện 366 ngày lặp hằng năm -> lỗi (tối đa 365 ngày)
    expect(
      validateEventRepeat({
        startDate: "2024-01-01",
        endDate: "2024-12-31",
        repeat: "yearly",
      }),
    ).toEqual({
      field: "repeat",
      key: "calendar.errors.repeatSpanExceedsCycle",
      message: "Sự kiện dài 366 ngày không thể lặp hằng năm (tối đa 365 ngày)",
    });
  });

  it("describeEventRepeat trả đúng tóm tắt tiếng Việt cho từng kiểu lặp", () => {
    expect(
      describeEventRepeat({
        startDate: "2026-11-23",
        repeat: null,
        repeatDays: null,
      }),
    ).toBe("");
    expect(
      describeEventRepeat({
        startDate: "2026-11-23",
        repeat: "daily",
        repeatDays: null,
      }),
    ).toBe("Hằng ngày");
    expect(
      describeEventRepeat({
        startDate: "2026-11-23",
        repeat: "weekly",
        repeatDays: [3, 1],
      }),
    ).toBe("Hằng tuần · T2, T4");
    expect(
      describeEventRepeat({
        startDate: "2026-11-23",
        repeat: "monthly",
        repeatDays: null,
      }),
    ).toBe("Hằng tháng · ngày 23");
    expect(
      describeEventRepeat({
        startDate: "2026-11-23",
        repeat: "yearly",
        repeatDays: null,
      }),
    ).toBe("Hằng năm");
  });

  it("expandEventOccurrences mở rộng đúng lặp hằng ngày và hằng tuần (kể cả khi startDate không trùng thứ đã chọn và giới hạn repeatUntil)", () => {
    // Hằng ngày từ 2026-11-23 đến 2026-11-25
    const daily: EventRecord = {
      ...baseEvent,
      repeat: "daily",
      repeatUntil: "2026-11-25",
    };
    const dailyOccs = expandEventOccurrences(daily, "2026-11-22", "2026-11-27");
    expect(dailyOccs.map((o) => o.occurrenceStart)).toEqual([
      "2026-11-23",
      "2026-11-24",
      "2026-11-25",
    ]);

    // Hằng tuần T2 (1) và T4 (3), nhưng startDate là Thứ Ba 2026-11-24 -> lần đầu là Thứ Tư 2026-11-25
    const weeklyFromTue: EventRecord = {
      ...baseEvent,
      startDate: "2026-11-24",
      endDate: "2026-11-24",
      repeat: "weekly",
      repeatDays: [1, 3],
      repeatUntil: "2026-12-02",
    };
    const weeklyOccs = expandEventOccurrences(
      weeklyFromTue,
      "2026-11-23",
      "2026-12-06",
    );
    expect(weeklyOccs.map((o) => o.occurrenceStart)).toEqual([
      "2026-11-25", // T4
      "2026-11-30", // T2
      "2026-12-02", // T4 (= repeatUntil, inclusive)
    ]);
  });

  it("expandEventOccurrences kẹp ngày 29/30/31 khi lặp hằng tháng và kẹp 29/02 khi lặp hằng năm qua năm thường / năm nhuận", () => {
    // Lặp hằng tháng từ 2026-01-31 -> 28/02/2026, 31/03/2026, 30/04/2026
    const monthly31: EventRecord = {
      ...baseEvent,
      startDate: "2026-01-31",
      endDate: "2026-01-31",
      repeat: "monthly",
    };
    const monthlyOccs = expandEventOccurrences(
      monthly31,
      "2026-01-01",
      "2026-05-05",
    );
    expect(monthlyOccs.map((o) => o.occurrenceStart)).toEqual([
      "2026-01-31",
      "2026-02-28",
      "2026-03-31",
      "2026-04-30",
    ]);

    // Lặp hằng tháng từ năm nhuận 2024-01-31 -> tháng 2 năm nhuận ra 2024-02-29
    const monthlyLeap: EventRecord = {
      ...baseEvent,
      startDate: "2024-01-31",
      endDate: "2024-01-31",
      repeat: "monthly",
    };
    expect(
      expandEventOccurrences(monthlyLeap, "2024-02-01", "2024-03-31").map(
        (o) => o.occurrenceStart,
      ),
    ).toEqual(["2024-02-29", "2024-03-31"]);

    // Lặp hằng năm từ 2024-02-29 -> 2025-02-28, 2026-02-28, 2027-02-28, 2028-02-29
    const yearlyFeb29: EventRecord = {
      ...baseEvent,
      startDate: "2024-02-29",
      endDate: "2024-02-29",
      repeat: "yearly",
    };
    const yearlyOccs = expandEventOccurrences(
      yearlyFeb29,
      "2024-01-01",
      "2028-12-31",
    );
    expect(yearlyOccs.map((o) => o.occurrenceStart)).toEqual([
      "2024-02-29",
      "2025-02-28",
      "2026-02-28",
      "2027-02-28",
      "2028-02-29",
    ]);
  });

  it("Sự kiện lặp kéo dài 2 ngày hiển thị ở cả 2 ngày mỗi chu kỳ và describeEventDay tính Ngày 1/2, Ngày 2/2 theo từng occurrence", () => {
    // Sự kiện 2 ngày (Thứ Hai - Thứ Ba đầu tiên 23-24/11/2026) lặp hằng tuần vào Thứ Hai
    const twoDayWeekly: EventRecord = {
      ...baseEvent,
      title: "Huấn luyện 2 ngày",
      startDate: "2026-11-23",
      endDate: "2026-11-24",
      startTime: "08:30",
      endTime: "17:00",
      allDay: false,
      color: "orange",
      repeat: "weekly",
      repeatDays: [1],
    };

    // Khoảng tuần kế tiếp [2026-11-30, 2026-12-02] -> occurrence thứ hai diễn ra ở 30/11 và 01/12
    const grouped = groupEventsByDate(
      [twoDayWeekly],
      "2026-11-30",
      "2026-12-02",
    );
    expect(Object.keys(grouped).sort()).toEqual(["2026-11-30", "2026-12-01"]);

    const occOn30 = grouped["2026-11-30"]?.[0];
    const occOn01 = grouped["2026-12-01"]?.[0];
    expect(occOn30?.occurrenceStart).toBe("2026-11-30");
    expect(occOn30?.occurrenceEnd).toBe("2026-12-01");
    if (occOn30 && occOn01) {
      expect(describeEventDay(occOn30, "2026-11-30")).toBe(
        "Ngày 1/2 · từ 08:30 · Cam",
      );
      expect(describeEventDay(occOn01, "2026-12-01")).toBe(
        "Ngày 2/2 · đến 17:00 · Cam",
      );
    }

    // Occurrence bắt đầu ngày 2026-11-30 tràn sang ngày 2026-12-01 ngay cả khi chỉ truy vấn [2026-12-01, 2026-12-01]
    const onlyDec01 = groupEventsByDate(
      [twoDayWeekly],
      "2026-12-01",
      "2026-12-01",
    );
    expect(onlyDec01["2026-12-01"]).toHaveLength(1);
    expect(onlyDec01["2026-12-01"]?.[0]?.occurrenceStart).toBe("2026-11-30");
  });
});

describe("buildQuickEventInput (feat-0088)", () => {
  it("tạo Sự kiện cả ngày một ngày, màu mặc định, không lặp, cắt khoảng trắng", () => {
    expect(buildQuickEventInput("  Sinh nhật Lan  ", "2026-12-09")).toEqual({
      title: "Sinh nhật Lan",
      startDate: "2026-12-09",
      endDate: "2026-12-09",
      allDay: true,
      startTime: null,
      endTime: null,
      color: "green",
      note: null,
      repeat: null,
      repeatDays: null,
      repeatUntil: null,
    });
  });

  it("qua được eventSchema; tiêu đề trống hoặc quá 120 ký tự bị chặn", () => {
    expect(
      eventSchema.safeParse(buildQuickEventInput("Họp", "2026-12-09")).success,
    ).toBe(true);
    expect(
      eventSchema.safeParse(buildQuickEventInput("   ", "2026-12-09")).success,
    ).toBe(false);
    expect(
      eventSchema.safeParse(buildQuickEventInput("a".repeat(121), "2026-12-09"))
        .success,
    ).toBe(false);
  });

  it("giữ đúng ngày ở biên năm nhuận và cuối năm", () => {
    expect(buildQuickEventInput("x", "2028-02-29").startDate).toBe(
      "2028-02-29",
    );
    expect(buildQuickEventInput("x", "2026-12-31").endDate).toBe("2026-12-31");
  });
});

describe("summarizeDayItems (feat-0089)", () => {
  const base: EventRecord = {
    id: "e1",
    title: "Họp",
    startDate: "2026-12-09",
    endDate: "2026-12-09",
    startTime: "09:00",
    endTime: "10:30",
    allDay: false,
    color: "blue",
    note: null,
    repeat: null,
    repeatDays: null,
    repeatUntil: null,
    createdAt: new Date("2026-12-01T00:00:00Z"),
  };

  it("Sự kiện trước, Hóa đơn sau; giờ, Cả ngày, nhãn Hóa đơn", () => {
    const res = summarizeDayItems(
      [
        base,
        {
          ...base,
          id: "e2",
          title: "Sinh nhật",
          allDay: true,
          startTime: null,
          endTime: null,
          color: "pink",
        },
      ],
      [{ sourceId: "b1", title: "Tiền điện" }],
      "2026-12-09",
    );
    expect(res.more).toBe(0);
    expect(res.lines.map((l) => [l.title, l.timeLabel, l.tone])).toEqual([
      ["Họp", "09:00", "blue"],
      ["Sinh nhật", "Cả ngày", "pink"],
      ["Tiền điện", "Hóa đơn", "bill"],
    ]);
  });

  it("tối đa 3 dòng, phần còn lại vào more; rỗng thì không dòng", () => {
    const many = Array.from({ length: 5 }, (_, i) => ({
      ...base,
      id: `e${i}`,
    }));
    const res = summarizeDayItems(many, [], "2026-12-09");
    expect(res.lines).toHaveLength(3);
    expect(res.more).toBe(2);
    expect(summarizeDayItems([], [], "2026-12-09")).toEqual({
      lines: [],
      more: 0,
    });
  });

  it("ngày sau của Sự kiện nhiều ngày có giờ ghi Cả ngày; key riêng theo lần lặp", () => {
    const multi = { ...base, endDate: "2026-12-11" };
    expect(
      summarizeDayItems([multi], [], "2026-12-10").lines[0]?.timeLabel,
    ).toBe("Cả ngày");
    const occ = {
      ...base,
      occurrenceStart: "2026-12-16",
      occurrenceEnd: "2026-12-16",
    };
    const line = summarizeDayItems([occ], [], "2026-12-16").lines[0];
    expect(line?.timeLabel).toBe("09:00");
    expect(line?.key).toBe("event:e1:2026-12-16");
  });
});
