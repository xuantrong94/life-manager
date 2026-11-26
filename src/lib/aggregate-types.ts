export type TodoSource = "todo" | "finance" | "habits";

export type CalendarItemSource = "calendar" | "finance" | "habits" | "meals";

/** Kiểu chuẩn của một Việc hiển thị trên To-do (AD-5). */
export type TodoItem = {
  source: TodoSource;
  sourceId: string;
  title: string;
  date: string;
  dueTime?: string | null;
  durationMin?: number | null;
  tag?: string | null;
  done: boolean;
  href?: string;
  subtitle?: string | null;
  overdue?: boolean;
  daysOverdue?: number;
  amountVnd?: number | null;
  recurrence?: string | null;
  paymentId?: string | null;
};

/** Kiểu chuẩn của một Mục lịch hiển thị trên Lịch (AD-5). */
export type CalendarItem = {
  source: CalendarItemSource;
  sourceId: string;
  title: string;
  date: string;
  startsAt?: string | null;
  endsAt?: string | null;
  allDay?: boolean;
  color?: string | null;
  href?: string;
  subtitle?: string | null;
  ariaLabel?: string | null;
};
