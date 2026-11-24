import { describe, expect, it } from "vitest";
import {
  buildMonthGrid,
  buildWeekDays,
  describeEventDay,
  type EventRecord,
  groupEventsByDate,
  shiftCalendarDate,
  sortEvents,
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
    expect(parseCalendarDate({ date: "2026-11-25" }, TODAY)).toBe(
      "2026-11-25",
    );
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
    ]);

    expect(parseCalendarView({}, TODAY)).toEqual({
      view: "month",
      date: TODAY,
      types: ["calendar"],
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
      types: ["calendar"],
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

describe("eventSchema và EVENT_COLORS (Story 2.5)", () => {
  it("EVENT_COLORS có 6 khóa màu cố định và eventSchema chấp nhận Sự kiện có giờ / cả ngày / nhiều ngày", () => {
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
      },
    });

    const multiDayTimed = eventSchema.safeParse({
      title: "Hội thảo Đà Nẵng",
      startDate: "2026-11-22",
      endDate: "2026-11-23",
      startTime: "18:00",
      endTime: "17:00",
      color: "orange",
    });
    expect(multiDayTimed.success).toBe(true);

    expect(
      eventSchema.safeParse({
        title: "Dự án dài hạn",
        startDate: "2026-01-01",
        endDate: "2027-01-02",
        allDay: true,
      }).success,
    ).toBe(true);
  });

  it("từ chối tiêu đề/ghi chú quá dài, chỉ có giờ kết thúc, giờ kết thúc <= giờ bắt đầu cùng ngày, ngày kết thúc < ngày bắt đầu hoặc quá 366 ngày", () => {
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
