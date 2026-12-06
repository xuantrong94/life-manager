import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", async () => {
  const h = await import("./harness");
  return { requireUser: h.requireUserMock };
});

import { events, users } from "@/db/schema";
import {
  createEventAction,
  deleteEventAction,
  restoreEventAction,
  updateEventAction,
} from "@/features/calendar/actions";
import {
  buildQuickEventInput,
  groupEventsByDate,
} from "@/features/calendar/logic";
import { listEventsInRange } from "@/features/calendar/queries";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

const DATE = "2026-11-23";
let A: TestUser;
let B: TestUser;

beforeEach(async () => {
  await db.delete(events);
  A = await createUser("event-a");
  B = await createUser("event-b");
  asUser(A);
});

afterAll(async () => {
  asUser(null);
});

describe("CRUD Sự kiện một ngày & nhiều ngày, listEventsInRange + groupEventsByDate và xóa mềm + Hoàn tác (Story 2.5 + 2.6)", () => {
  it("listEventsInRange lấy đúng Sự kiện chồng khoảng [from, to] (bắt đầu trước hoặc kết thúc sau khoảng vẫn hiện), loại ngoài khoảng và groupEventsByDate sắp cả ngày trước rồi theo giờ", async () => {
    // 1. Sự kiện có giờ buổi chiều
    const afternoon = await createEventAction({
      title: "Khám răng",
      startDate: DATE,
      endDate: DATE,
      startTime: "14:00",
      color: "pink",
    });
    expect(afternoon.ok).toBe(true);

    // 2. Sự kiện có giờ buổi sáng
    const morning = await createEventAction({
      title: "Họp nhóm sản phẩm",
      startDate: DATE,
      endDate: DATE,
      startTime: "09:00",
      endTime: "10:30",
      color: "green",
      note: "Phòng họp tầng 3",
    });
    expect(morning.ok).toBe(true);

    // 3. Sự kiện nhiều ngày cả ngày bắt đầu trước và kết thúc sau ngày 23/11 (22..24/11)
    const multiAllDay = await createEventAction({
      title: "Hội nghị công nghệ",
      startDate: "2026-11-22",
      endDate: "2026-11-24",
      allDay: true,
      color: "purple",
    });
    expect(multiAllDay.ok).toBe(true);

    // 4. Sự kiện ngoài khoảng trước (10/11) và sau (28/11)
    await createEventAction({
      title: "Sự kiện đầu tháng",
      startDate: "2026-11-10",
    });
    await createEventAction({
      title: "Sự kiện cuối tháng",
      startDate: "2026-11-28",
    });

    // Truy vấn khoảng [2026-11-21, 2026-11-25]
    const inRange = await listEventsInRange(A.id, "2026-11-21", "2026-11-25");
    const byDate = groupEventsByDate(inRange, "2026-11-21", "2026-11-25");

    expect(byDate["2026-11-21"] ?? []).toEqual([]);
    expect((byDate["2026-11-22"] ?? []).map((e) => e.title)).toEqual([
      "Hội nghị công nghệ",
    ]);
    expect((byDate["2026-11-23"] ?? []).map((e) => e.title)).toEqual([
      "Hội nghị công nghệ",
      "Họp nhóm sản phẩm",
      "Khám răng",
    ]);
    expect((byDate["2026-11-24"] ?? []).map((e) => e.title)).toEqual([
      "Hội nghị công nghệ",
    ]);
    expect(byDate["2026-11-25"] ?? []).toEqual([]);

    // Sự kiện bắt đầu trước khoảng (22/11) vẫn được lấy khi truy vấn [2026-11-23, 2026-11-23]
    const only23 = await listEventsInRange(A.id, "2026-11-23", "2026-11-23");
    expect(only23.map((e) => e.title)).toContain("Hội nghị công nghệ");
  });

  it("sửa Sự kiện, xóa mềm ẩn khỏi mọi ngày trong khoảng và Hoàn tác khôi phục lại đúng id", async () => {
    const created = await createEventAction({
      title: "Hội thảo Đà Nẵng",
      startDate: "2026-11-22",
      endDate: "2026-11-23",
      startTime: "08:30",
      endTime: "17:00",
      color: "orange",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const id = created.data.id;

    const updated = await updateEventAction({
      id,
      title: "Hội thảo Đà Nẵng mở rộng",
      startDate: "2026-11-22",
      endDate: "2026-11-24",
      startTime: "08:00",
      endTime: "17:30",
      allDay: false,
      color: "yellow",
      note: "Mang laptop",
    });
    expect(updated.ok).toBe(true);
    expect(
      (await listEventsInRange(A.id, "2026-11-24", "2026-11-24"))[0]?.title,
    ).toBe("Hội thảo Đà Nẵng mở rộng");

    const del = await deleteEventAction(id);
    expect(del).toEqual({ ok: true, data: { id } });
    expect(
      await listEventsInRange(A.id, "2026-11-22", "2026-11-24"),
    ).toHaveLength(0);

    // Sửa sự kiện đã xóa mềm báo không tìm thấy
    expect(
      await updateEventAction({
        id,
        title: "Không sửa được",
        startDate: DATE,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    const restored = await restoreEventAction(id);
    expect(restored.ok).toBe(true);
    expect(
      (await listEventsInRange(A.id, "2026-11-23", "2026-11-23")).map(
        (e) => e.id,
      ),
    ).toEqual([id]);

    // Khôi phục lần 2 khi đã active báo Không hoàn tác được
    expect(await restoreEventAction(id)).toEqual({
      ok: false,
      error: { message: "Không hoàn tác được" },
    });
  });
});

describe("Sự kiện lặp: tạo/sửa/xóa mềm/khôi phục chuỗi và truy vấn listEventsInRange qua các tháng/năm (Story 2.7, FR-10)", () => {
  it("tạo chuỗi lặp hằng tuần, hằng tháng (kẹp 31 -> 28/02) và hằng năm; listEventsInRange lấy đúng chuỗi bắt đầu từ trước khoảng và bỏ chuỗi đã hết hạn quá lâu", async () => {
    // 1. Lặp hằng tuần T2, T4 từ 2026-11-02 đến 2026-11-25
    const weekly = await createEventAction({
      title: "Họp đồng bộ tuần",
      startDate: "2026-11-02",
      endDate: "2026-11-02",
      startTime: "09:00",
      endTime: "09:30",
      color: "green",
      repeat: "weekly",
      repeatDays: [1, 3],
      repeatUntil: "2026-11-25",
    });
    expect(weekly.ok).toBe(true);
    if (!weekly.ok) return;
    expect(weekly.data.repeat).toBe("weekly");
    expect(weekly.data.repeatDays).toEqual([1, 3]);
    expect(weekly.data.repeatUntil).toBe("2026-11-25");

    // 2. Lặp hằng tháng ngày 31 bắt đầu 2026-01-31 (không giới hạn repeatUntil)
    const monthly = await createEventAction({
      title: "Chốt lương cuối tháng",
      startDate: "2026-01-31",
      endDate: "2026-01-31",
      allDay: true,
      color: "blue",
      repeat: "monthly",
    });
    expect(monthly.ok).toBe(true);

    // 3. Chuỗi đã kết thúc từ năm 2024 (repeatUntil < addDays(from, -366)) -> không trả về khi hỏi tháng 11/2026
    const expiredOld = await createEventAction({
      title: "Chuỗi cũ năm 2024",
      startDate: "2024-01-01",
      endDate: "2024-01-01",
      repeat: "daily",
      repeatUntil: "2024-06-01",
    });
    expect(expiredOld.ok).toBe(true);

    // Truy vấn tuần [2026-11-23, 2026-11-30]
    const rowsNov = await listEventsInRange(A.id, "2026-11-23", "2026-11-30");
    expect(rowsNov.map((r) => r.title)).not.toContain("Chuỗi cũ năm 2024");
    const byDateNov = groupEventsByDate(rowsNov, "2026-11-23", "2026-11-30");

    // T2 23/11 và T4 25/11 có "Họp đồng bộ tuần", nhưng T2 30/11 không có vì repeatUntil = 2026-11-25
    expect((byDateNov["2026-11-23"] ?? []).map((e) => e.title)).toContain(
      "Họp đồng bộ tuần",
    );
    expect((byDateNov["2026-11-25"] ?? []).map((e) => e.title)).toContain(
      "Họp đồng bộ tuần",
    );
    expect((byDateNov["2026-11-30"] ?? []).map((e) => e.title)).not.toContain(
      "Họp đồng bộ tuần",
    );
    // Ngày 30/11 (tháng 11 chỉ có 30 ngày) có "Chốt lương cuối tháng" (kẹp từ 31/01)
    expect((byDateNov["2026-11-30"] ?? []).map((e) => e.title)).toContain(
      "Chốt lương cuối tháng",
    );

    // Truy vấn tháng 02/2026: "Chốt lương cuối tháng" kẹp về 2026-02-28
    const rowsFeb = await listEventsInRange(A.id, "2026-02-01", "2026-02-28");
    const byDateFeb = groupEventsByDate(rowsFeb, "2026-02-01", "2026-02-28");
    expect((byDateFeb["2026-02-28"] ?? []).map((e) => e.title)).toContain(
      "Chốt lương cuối tháng",
    );
  });

  it("sửa cả chuỗi (đổi kiểu lặp hoặc tắt lặp), xóa mềm cả chuỗi và Hoàn tác khôi phục toàn bộ chuỗi; từ chối sự kiện dài hơn chu kỳ lặp", async () => {
    // Từ chối sự kiện dài 3 ngày lặp hằng ngày ở tầng Server Action
    const invalidSpan = await createEventAction({
      title: "Sự kiện tràn chu kỳ",
      startDate: "2026-11-23",
      endDate: "2026-11-25",
      repeat: "daily",
    });
    expect(invalidSpan).toEqual({
      ok: false,
      error: {
        message: "Sự kiện dài 3 ngày không thể lặp hằng ngày (tối đa 1 ngày)",
      },
    });

    const created = await createEventAction({
      title: "Đọc sách tối",
      startDate: "2026-11-20",
      endDate: "2026-11-20",
      startTime: "21:00",
      endTime: "21:30",
      repeat: "daily",
      repeatUntil: "2026-11-30",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const seriesId = created.data.id;

    // Sửa cả chuỗi sang lặp hằng tuần T2, T4, T6 và kéo dài repeatUntil
    const updatedSeries = await updateEventAction({
      id: seriesId,
      title: "Đọc sách tối 3 buổi/tuần",
      startDate: "2026-11-20",
      endDate: "2026-11-20",
      startTime: "21:00",
      endTime: "22:00",
      repeat: "weekly",
      repeatDays: [1, 3, 5],
      repeatUntil: "2026-12-15",
    });
    expect(updatedSeries.ok).toBe(true);
    if (updatedSeries.ok) {
      expect(updatedSeries.data.repeat).toBe("weekly");
      expect(updatedSeries.data.repeatDays).toEqual([1, 3, 5]);
    }

    // Xóa mềm cả chuỗi -> biến mất khỏi mọi ngày
    const del = await deleteEventAction(seriesId);
    expect(del.ok).toBe(true);
    expect(
      await listEventsInRange(A.id, "2026-11-20", "2026-12-15"),
    ).toHaveLength(0);

    // Hoàn tác -> cả chuỗi xuất hiện lại trên mọi ngày khớp quy tắc
    const restored = await restoreEventAction(seriesId);
    expect(restored.ok).toBe(true);
    const rowsAfterRestore = await listEventsInRange(
      A.id,
      "2026-11-23",
      "2026-11-29",
    );
    const byDateAfter = groupEventsByDate(
      rowsAfterRestore,
      "2026-11-23",
      "2026-11-29",
    );
    expect(Object.keys(byDateAfter).sort()).toEqual([
      "2026-11-23", // T2
      "2026-11-25", // T4
      "2026-11-27", // T6
    ]);

    // Sửa tắt lặp (repeat: null) -> xóa sạch repeatDays và repeatUntil
    const turnOffRepeat = await updateEventAction({
      id: seriesId,
      title: "Đọc sách một buổi duy nhất",
      startDate: "2026-11-20",
      endDate: "2026-11-20",
      repeat: null,
    });
    expect(turnOffRepeat.ok).toBe(true);
    if (turnOffRepeat.ok) {
      expect(turnOffRepeat.data.repeat).toBeNull();
      expect(turnOffRepeat.data.repeatDays).toBeNull();
      expect(turnOffRepeat.data.repeatUntil).toBeNull();
    }
  });
});

describe("cách ly giữa người dùng A và B cho Sự kiện (AD-1)", () => {
  it("A không đọc, sửa, xóa hay khôi phục được Sự kiện của B; lỗi giống id không tồn tại", async () => {
    asUser(B);
    const bEvent = await createEventAction({
      title: "Sự kiện riêng của B",
      startDate: DATE,
      endDate: DATE,
      allDay: true,
      repeat: "daily",
    });
    expect(bEvent.ok).toBe(true);
    if (!bEvent.ok) return;
    const bId = bEvent.data.id;

    asUser(A);
    expect(await listEventsInRange(A.id, DATE, DATE)).toEqual([]);

    const editB = await updateEventAction({
      id: bId,
      title: "Bị A sửa",
      startDate: DATE,
    });
    const editMissing = await updateEventAction({
      id: randomUUID(),
      title: "Bị A sửa",
      startDate: DATE,
    });
    expect(editB).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(editB).toEqual(editMissing);

    const delB = await deleteEventAction(bId);
    const delMissing = await deleteEventAction(randomUUID());
    expect(delB).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(delB).toEqual(delMissing);

    asUser(B);
    await deleteEventAction(bId);

    asUser(A);
    expect(await restoreEventAction(bId)).toEqual({
      ok: false,
      error: { message: "Không hoàn tác được" },
    });

    asUser(B);
    expect((await restoreEventAction(bId)).ok).toBe(true);
    expect((await listEventsInRange(B.id, DATE, DATE))[0]?.title).toBe(
      "Sự kiện riêng của B",
    );
  });

  it("từ chối đầu vào sai bằng Zod, chưa đăng nhập và xóa cascade theo user", async () => {
    expect(await createEventAction({ title: "", startDate: DATE })).toEqual({
      ok: false,
      error: { message: "Nhập tiêu đề (tối đa 120 ký tự)" },
    });

    expect(
      await createEventAction({
        title: "Họp",
        startDate: DATE,
        endDate: DATE,
        startTime: "10:00",
        endTime: "09:00",
      }),
    ).toEqual({
      ok: false,
      error: { message: "Giờ kết thúc phải sau giờ bắt đầu" },
    });

    asUser(null);
    expect(
      await createEventAction({ title: "Sự kiện", startDate: DATE }),
    ).toEqual({
      ok: false,
      error: { message: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé." },
    });

    asUser(A);
    await createEventAction({ title: "Của A", startDate: DATE });
    asUser(B);
    await createEventAction({ title: "Của B", startDate: DATE });

    await db.delete(users).where(eq(users.id, A.id));
    const all = await db.select().from(events);
    expect(all.map((r) => r.title)).toEqual(["Của B"]);
  });
});

describe("nhập nhanh Sự kiện trong chi tiết ngày (feat-0088)", () => {
  it("tạo Sự kiện cả ngày màu mặc định cho đúng ngày, chỉ chủ sở hữu thấy", async () => {
    asUser(A);
    const res = await createEventAction(
      buildQuickEventInput("  Sinh nhật Lan ", DATE),
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.data).toMatchObject({
      title: "Sinh nhật Lan",
      startDate: DATE,
      endDate: DATE,
      allDay: true,
      startTime: null,
      endTime: null,
      color: "green",
      note: null,
      repeat: null,
    });
    const [row] = await db
      .select({ userId: events.userId })
      .from(events)
      .where(eq(events.id, res.data.id));
    expect(row?.userId).toBe(A.id);

    const mine = await listEventsInRange(A.id, DATE, DATE);
    expect(mine.map((e) => e.id)).toEqual([res.data.id]);
    expect(await listEventsInRange(B.id, DATE, DATE)).toEqual([]);
  });

  it("tiêu đề trống bị từ chối và không ghi gì", async () => {
    asUser(A);
    const res = await createEventAction(buildQuickEventInput("   ", DATE));
    expect(res.ok).toBe(false);
    expect(await listEventsInRange(A.id, DATE, DATE)).toEqual([]);
  });
});

describe("tuần 7 card trên điện thoại đọc đủ tuần qua biên tháng (feat-0089)", () => {
  it("listEventsInRange theo tuần T2–CN lấy Sự kiện cả hai tháng, cách ly người dùng", async () => {
    asUser(A);
    await createEventAction({
      title: "Cuối tháng",
      startDate: "2026-11-30",
      allDay: true,
    });
    await createEventAction({
      title: "Đầu tháng",
      startDate: "2026-12-06",
      allDay: true,
    });
    await createEventAction({
      title: "Ngoài tuần",
      startDate: "2026-12-07",
      allDay: true,
    });
    asUser(B);
    await createEventAction({
      title: "Của B",
      startDate: "2026-12-02",
      allDay: true,
    });
    asUser(A);
    const week = await listEventsInRange(A.id, "2026-11-30", "2026-12-06");
    expect(week.map((e) => e.title).sort()).toEqual([
      "Cuối tháng",
      "Đầu tháng",
    ]);
    const byDate = groupEventsByDate(week, "2026-11-30", "2026-12-06");
    expect(Object.keys(byDate).sort()).toEqual(["2026-11-30", "2026-12-06"]);
  });
});
