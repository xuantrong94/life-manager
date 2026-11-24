import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import {
  afterAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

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
import { groupEventsByDate } from "@/features/calendar/logic";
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

describe("cách ly giữa người dùng A và B cho Sự kiện (AD-1)", () => {
  it("A không đọc, sửa, xóa hay khôi phục được Sự kiện của B; lỗi giống id không tồn tại", async () => {
    asUser(B);
    const bEvent = await createEventAction({
      title: "Sự kiện riêng của B",
      startDate: DATE,
      endDate: DATE,
      allDay: true,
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
    expect(
      await createEventAction({ title: "", startDate: DATE }),
    ).toEqual({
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
