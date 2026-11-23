import type { ReactNode, Ref } from "react";

type Item = { id: string; message: string };

type Props = {
  title: string;
  /** Lỗi theo ô: mỗi dòng là liên kết tới ô sai. */
  items?: Item[];
  /** Thông điệp chung khi không có lỗi theo ô. */
  message?: string;
  /** Hành động kèm theo (ví dụ nút Thử lại). */
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
};

/** Khối tóm tắt lỗi biểu mẫu: role="alert", nhận focus bằng ref sau khi gửi lỗi. */
export function FormErrorSummary({
  title,
  items,
  message,
  children,
  ref,
}: Props) {
  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      className="rounded-lg border border-danger p-3 text-sm leading-relaxed outline-none focus-visible:ring-2 focus-visible:ring-danger"
    >
      <p className="font-semibold text-danger">{title}</p>
      {message ? <p className="text-ink-primary">{message}</p> : null}
      {items?.length ? (
        <ul className="mt-0.5">
          {items.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                className="inline-block py-1 text-danger underline underline-offset-2"
              >
                {item.message}
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {children}
    </div>
  );
}
