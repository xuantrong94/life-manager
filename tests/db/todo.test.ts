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

import { todos, users } from "@/db/schema";
import {
  createTodoAction,
  deleteTodoAction,
  restoreTodoAction,
  toggleTodoDoneAction,
  updateTodoAction,
} from "@/features/todo/actions";
import { toggleItem } from "@/features/todo/aggregate";
import { listTodosByDate, listTodosForView } from "@/features/todo/queries";
import { db } from "@/lib/db";
import { asUser, createUser, type TestUser } from "./harness";

const DATE = "2026-11-23";
let A: TestUser;
let B: TestUser;

beforeEach(async () => {
  await db.delete(todos);
  A = await createUser("todo-a");
  B = await createUser("todo-b");
  asUser(A);
});

afterAll(async () => {
  asUser(null);
});

describe("CRUD, sắp xếp và xóa mềm + khôi phục", () => {
  it("tạo, liệt kê đúng ngày và sắp xếp theo giờ rồi thời điểm tạo", async () => {
    const r1 = await createTodoAction({
      title: "Gọi điện cho mẹ",
      dueDate: DATE,
    });
    expect(r1).toEqual({ ok: true, data: expect.anything() });
    const r2 = await createTodoAction({
      title: "Ôn tài liệu",
      dueDate: DATE,
      dueTime: "14:30",
      durationMin: 90,
    });
    expect(r2).toMatchObject({ ok: true });
    const r3 = await createTodoAction({
      title: "Họp nhóm sản phẩm",
      dueDate: DATE,
      dueTime: "09:00",
      durationMin: 60,
      tag: "Công việc",
    });
    expect(r3).toMatchObject({ ok: true });
    await createTodoAction({
      title: "Việc ngày mai",
      dueDate: "2026-11-24",
    });

    expect(r1.ok && r2.ok && r3.ok).toBe(true);
    const list = await listTodosByDate(A.id, DATE);
    expect(list.map((t) => t.title)).toEqual([
      "Họp nhóm sản phẩm",
      "Ôn tài liệu",
      "Gọi điện cho mẹ",
    ]);
  });

  it("sửa việc, xóa mềm ẩn khỏi danh sách và Hoàn tác khôi phục lại đúng id", async () => {
    const created = await createTodoAction({
      title: "Skincare tối",
      dueDate: DATE,
      dueTime: "21:00",
      tag: "Routine",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;
    const id = created.data.id;

    const updated = await updateTodoAction({
      id,
      title: "Skincare tối muộn",
      dueDate: DATE,
      dueTime: "22:00",
      durationMin: 20,
      tag: "Routine",
    });
    expect(updated.ok).toBe(true);
    expect((await listTodosByDate(A.id, DATE))[0]?.title).toBe(
      "Skincare tối muộn",
    );

    const del = await deleteTodoAction(id);
    expect(del).toEqual({ ok: true, data: { id } });
    expect(await listTodosByDate(A.id, DATE)).toHaveLength(0);

    // Sửa hoặc xóa lại một việc đang xóa mềm báo không tìm thấy
    expect(
      await updateTodoAction({
        id,
        title: "Không sửa được khi đã xóa",
        dueDate: DATE,
      }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });

    const restored = await restoreTodoAction(id);
    expect(restored.ok).toBe(true);
    expect((await listTodosByDate(A.id, DATE)).map((t) => t.id)).toEqual([id]);

    // Khôi phục lần 2 khi việc đã active báo Không hoàn tác được
    expect(await restoreTodoAction(id)).toEqual({
      ok: false,
      error: { message: "Không hoàn tác được" },
    });
  });
});

describe("cách ly giữa người dùng A và B (AD-1)", () => {
  it("A không đọc, sửa, xóa hay khôi phục được Việc của B; lỗi giống id không tồn tại", async () => {
    asUser(B);
    const bTodo = await createTodoAction({
      title: "Việc riêng của B",
      dueDate: DATE,
    });
    expect(bTodo.ok).toBe(true);
    if (!bTodo.ok) return;
    const bId = bTodo.data.id;

    asUser(A);
    expect(await listTodosByDate(A.id, DATE)).toEqual([]);

    const editB = await updateTodoAction({
      id: bId,
      title: "Bị A sửa",
      dueDate: DATE,
    });
    const editMissing = await updateTodoAction({
      id: randomUUID(),
      title: "Bị A sửa",
      dueDate: DATE,
    });
    expect(editB).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(editB).toEqual(editMissing);

    const delB = await deleteTodoAction(bId);
    const delMissing = await deleteTodoAction(randomUUID());
    expect(delB).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(delB).toEqual(delMissing);

    // B xóa mềm việc của B, A thử restore việc của B cũng bị từ chối
    asUser(B);
    await deleteTodoAction(bId);

    asUser(A);
    expect(await restoreTodoAction(bId)).toEqual({
      ok: false,
      error: { message: "Không hoàn tác được" },
    });
    expect(await restoreTodoAction(randomUUID())).toEqual({
      ok: false,
      error: { message: "Không hoàn tác được" },
    });

    // B vẫn tự khôi phục được việc của mình
    asUser(B);
    expect((await restoreTodoAction(bId)).ok).toBe(true);
    expect((await listTodosByDate(B.id, DATE))[0]?.title).toBe(
      "Việc riêng của B",
    );
  });

  it("từ chối đầu vào sai bằng Zod và khi chưa đăng nhập", async () => {
    expect(
      await createTodoAction({ title: "", dueDate: DATE }),
    ).toEqual({
      ok: false,
      error: { message: "Nhập tiêu đề (tối đa 120 ký tự)" },
    });
    expect(await deleteTodoAction("not-a-uuid")).toEqual({
      ok: false,
      error: { message: "Mục này không hợp lệ." },
    });

    asUser(null);
    expect(
      await createTodoAction({ title: "Việc", dueDate: DATE }),
    ).toEqual({
      ok: false,
      error: { message: "Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại nhé." },
    });
  });

  it("xóa người dùng A thì todos của A bị xóa theo (cascade), của B nguyên vẹn", async () => {
    await createTodoAction({ title: "Của A", dueDate: DATE });
    asUser(B);
    await createTodoAction({ title: "Của B", dueDate: DATE });

    await db.delete(users).where(eq(users.id, A.id));
    const all = await db.select().from(todos);
    expect(all.map((r) => r.title)).toEqual(["Của B"]);
  });
});

describe("toggleTodoDoneAction và toggleItem: tick, idempotent, cách ly (Story 2.2)", () => {
  it("đặt done = true gán doneAt, đặt done = false xóa doneAt, idempotent khi gọi lặp và giữ nguyên thứ tự", async () => {
    const t1 = await createTodoAction({
      title: "Việc 1 (09:00)",
      dueDate: DATE,
      dueTime: "09:00",
    });
    const t2 = await createTodoAction({
      title: "Việc 2 (14:00)",
      dueDate: DATE,
      dueTime: "14:00",
    });
    expect(t1.ok && t2.ok).toBe(true);
    if (!t1.ok || !t2.ok) return;

    // Tick qua bảng ánh xạ toggleItem
    const tick1 = await toggleItem(
      { source: "todo", sourceId: t1.data.id },
      true,
    );
    expect(tick1).toEqual({ ok: true, data: { done: true } });

    // Gọi lặp lần nữa với done = true vẫn giữ done = true (idempotent, không lật ngược)
    const tick1Again = await toggleTodoDoneAction({
      id: t1.data.id,
      done: true,
    });
    expect(tick1Again.ok).toBe(true);
    if (tick1Again.ok) {
      expect(tick1Again.data.done).toBe(true);
      expect(tick1Again.data.doneAt).toBeInstanceOf(Date);
    }

    // Thứ tự danh sách giữ nguyên (việc đã xong không nhảy xuống cuối)
    const listAfterTick = await listTodosByDate(A.id, DATE);
    expect(listAfterTick.map((x) => ({ title: x.title, done: x.done }))).toEqual(
      [
        { title: "Việc 1 (09:00)", done: true },
        { title: "Việc 2 (14:00)", done: false },
      ],
    );

    // Bỏ tick đặt done = false và doneAt = null
    const untick = await toggleTodoDoneAction({
      id: t1.data.id,
      done: false,
    });
    expect(untick.ok).toBe(true);
    if (untick.ok) {
      expect(untick.data.done).toBe(false);
      expect(untick.data.doneAt).toBeNull();
    }
  });

  it("không tick được Việc của người khác, id không tồn tại, hoặc Việc đã xóa mềm", async () => {
    asUser(B);
    const bTodo = await createTodoAction({
      title: "Việc của B",
      dueDate: DATE,
    });
    expect(bTodo.ok).toBe(true);
    if (!bTodo.ok) return;

    asUser(A);
    const tickB = await toggleTodoDoneAction({
      id: bTodo.data.id,
      done: true,
    });
    const tickMissing = await toggleTodoDoneAction({
      id: randomUUID(),
      done: true,
    });
    expect(tickB).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
    expect(tickB).toEqual(tickMissing);

    // Việc của B vẫn chưa bị tick
    expect((await listTodosByDate(B.id, DATE))[0]?.done).toBe(false);

    // Việc của A nhưng đã xóa mềm cũng không tick được
    const aTodo = await createTodoAction({
      title: "Việc của A sắp xóa",
      dueDate: DATE,
    });
    expect(aTodo.ok).toBe(true);
    if (!aTodo.ok) return;
    await deleteTodoAction(aTodo.data.id);

    expect(
      await toggleTodoDoneAction({ id: aTodo.data.id, done: true }),
    ).toEqual({
      ok: false,
      error: { message: "Không tìm thấy mục này." },
    });
  });
});

describe("listTodosForView: theo ngày và 4 bộ lọc + cách ly A/B (Story 2.3)", () => {
  it("lọc đúng theo ngày đang xem, Hôm nay, Sắp tới, Quá hạn, Đã xong (mới nhất trước) và loại việc xóa mềm / của người khác", async () => {
    // Tạo dữ liệu của B để kiểm cách ly
    asUser(B);
    await createTodoAction({
      title: "Quá hạn của B",
      dueDate: "2026-11-20",
    });
    await createTodoAction({
      title: "Sắp tới của B",
      dueDate: "2026-11-25",
    });

    // Tạo dữ liệu của A
    asUser(A);
    const overdueOpen = await createTodoAction({
      title: "Quá hạn chưa xong",
      dueDate: "2026-11-21",
    });
    const overdueDone = await createTodoAction({
      title: "Quá hạn nhưng đã xong",
      dueDate: "2026-11-22",
    });
    const todayOpen = await createTodoAction({
      title: "Hôm nay chưa xong",
      dueDate: DATE,
      dueTime: "15:00",
    });
    const todayDone = await createTodoAction({
      title: "Hôm nay đã xong",
      dueDate: DATE,
      dueTime: "08:00",
    });
    const upcomingTomorrow = await createTodoAction({
      title: "Sắp tới ngày mai",
      dueDate: "2026-11-24",
      dueTime: "10:00",
    });
    const upcomingNextWeek = await createTodoAction({
      title: "Sắp tới tuần sau",
      dueDate: "2026-11-30",
    });
    const upcomingDone = await createTodoAction({
      title: "Sắp tới đã xong sớm",
      dueDate: "2026-11-25",
    });
    const deletedUpcoming = await createTodoAction({
      title: "Sắp tới đã xóa mềm",
      dueDate: "2026-11-24",
    });

    expect(
      overdueOpen.ok &&
        overdueDone.ok &&
        todayOpen.ok &&
        todayDone.ok &&
        upcomingTomorrow.ok &&
        upcomingNextWeek.ok &&
        upcomingDone.ok &&
        deletedUpcoming.ok,
    ).toBe(true);
    if (
      !overdueDone.ok ||
      !todayDone.ok ||
      !upcomingDone.ok ||
      !deletedUpcoming.ok
    ) {
      return;
    }

    // Đánh dấu xong theo thứ tự thời gian để kiểm sắp xếp doneAtDesc
    await toggleTodoDoneAction({ id: overdueDone.data.id, done: true });
    await new Promise((r) => setTimeout(r, 10));
    await toggleTodoDoneAction({ id: todayDone.data.id, done: true });
    await new Promise((r) => setTimeout(r, 10));
    await toggleTodoDoneAction({ id: upcomingDone.data.id, done: true });

    // Xóa mềm 1 việc
    await deleteTodoAction(deletedUpcoming.data.id);

    // 1. Xem theo ngày cụ thể (2026-11-24, không lọc)
    const byOtherDate = await listTodosForView(
      A.id,
      { date: "2026-11-24", filter: null },
      DATE,
    );
    expect(byOtherDate.map((x) => x.title)).toEqual(["Sắp tới ngày mai"]);

    // 2. Bộ lọc Hôm nay (bất kể view.date đang là ngày khác)
    const filterToday = await listTodosForView(
      A.id,
      { date: "2026-11-24", filter: "today" },
      DATE,
    );
    expect(filterToday.map((x) => x.title)).toEqual([
      "Hôm nay đã xong",
      "Hôm nay chưa xong",
    ]);

    // 3. Bộ lọc Sắp tới (due_date > today, chưa xong)
    const filterUpcoming = await listTodosForView(
      A.id,
      { date: DATE, filter: "upcoming" },
      DATE,
    );
    expect(filterUpcoming.map((x) => x.title)).toEqual([
      "Sắp tới ngày mai",
      "Sắp tới tuần sau",
    ]);

    // 4. Bộ lọc Quá hạn (due_date < today, chưa xong)
    const filterOverdue = await listTodosForView(
      A.id,
      { date: DATE, filter: "overdue" },
      DATE,
    );
    expect(filterOverdue.map((x) => x.title)).toEqual(["Quá hạn chưa xong"]);

    // 5. Bộ lọc Đã xong (done = true mọi ngày, mới nhất trước)
    const filterDone = await listTodosForView(
      A.id,
      { date: DATE, filter: "done" },
      DATE,
    );
    expect(filterDone.map((x) => x.title)).toEqual([
      "Sắp tới đã xong sớm",
      "Hôm nay đã xong",
      "Quá hạn nhưng đã xong",
    ]);
  });
});
