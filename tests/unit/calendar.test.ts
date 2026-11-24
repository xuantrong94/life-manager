import { describe, expect, it } from "vitest";
import {
  describeEventDay,
  sortEvents,
} from "@/features/calendar/logic";
import {
  EVENT_COLORS,
  eventSchema,
  parseCalendarDate,
} from "@/features/calendar/schema";

describe("parseCalendarDate (Story 2.5)", () => {
  const TODAY = "2026-11-24";

  it("đọc date hợp lệ từ object hoặc URLSearchParams và rơi về today khi hỏng hoặc ngoài biên 2000..2100", () => {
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

    // allDay = true tự xóa giờ bắt đầu/kết thúc; endDate rỗng mặc định bằng startDate; color rỗng mặc định green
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

    // Chỉ nhập giờ bắt đầu (không giờ kết thúc) vẫn hợp lệ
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

    // Sự kiện nhiều ngày: giờ ở ngày đầu và ngày cuối độc lập (endTime < startTime vẫn hợp lệ khi khác ngày)
    const multiDayTimed = eventSchema.safeParse({
      title: "Hội thảo Đà Nẵng",
      startDate: "2026-11-22",
      endDate: "2026-11-23",
      startTime: "18:00",
      endTime: "17:00",
      color: "orange",
    });
    expect(multiDayTimed.success).toBe(true);

    // Kéo dài đúng 366 ngày sau startDate vẫn hợp lệ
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

    // Chỉ có giờ kết thúc mà không có giờ bắt đầu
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

    // Giờ kết thúc <= giờ bắt đầu trong cùng một ngày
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

    // Ngày kết thúc trước ngày bắt đầu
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

    // Quá 366 ngày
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
        startTime: "08:00", // giờ của ngày đầu 22/11, không phải giờ bắt đầu của ngày 23/11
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
    // 1. Một ngày, cả ngày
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

    // 2. Một ngày, có giờ bắt đầu và kết thúc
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

    // 3. Một ngày, chỉ có giờ bắt đầu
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

    // 4. Nhiều ngày, cả ngày (3 ngày: 22..24/11)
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

    // 5. Nhiều ngày, có giờ ở ngày đầu và ngày cuối (3 ngày: 22..24/11)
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
