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

/** Một kết quả của Tìm kiếm chung (FR-41): mỗi khu vực tự dựng từ dữ liệu của mình, trang tìm kiếm chỉ hiển thị. */
export type SearchHit = {
  source: "notes" | "todo" | "calendar" | "finance" | "meals";
  sourceId: string;
  title: string;
  href: string;
  /** Ngày của mục: lần sửa, hạn, lần xảy ra sẽ mở hoặc ngày giao dịch. */
  date?: string | null;
  time?: string | null;
  /** Thông tin phụ đã sẵn để hiển thị (thẻ, danh mục, ví, loại món…). */
  details?: string[];
  /** Mô tả quy tắc lặp; có giá trị nghĩa là cả chuỗi hiện một dòng. */
  repeatLabel?: string | null;
  /** Đoạn nội dung có chỗ khớp, còn nguyên dấu. */
  snippet?: string | null;
  done?: boolean;
  /** Số tiền có dấu (âm là chi). */
  amountVnd?: number | null;
};
