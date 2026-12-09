import { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  CheckDraw,
  FeedbackLabel,
  FeedbackRow,
  InlineFeedback,
  PlusClose,
  useActionFeedback,
  useInlineFeedback,
  useRowFeedback,
} from "../components";

/** Mockup cấp trang: trang To-do điện thoại với khe phản hồi giữ chỗ dưới tiêu đề. */
type Item = { id: string; title: string; done: boolean };
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function Page() {
  const [route, setRoute] = useState<"todo" | "home">("todo");
  const [items, setItems] = useState<Item[]>([
    { id: "a", title: "Nộp báo cáo tuần", done: false },
    { id: "b", title: "Mua sữa", done: true },
    { id: "c", title: "Gọi điện cho mẹ", done: false },
  ]);
  const [sheet, setSheet] = useState(false);
  const [title, setTitle] = useState("");
  const [fail, setFail] = useState(false);
  const [seq, setSeq] = useState(1);
  const save = useActionFeedback({ successMs: 0 });
  const fb = useInlineFeedback();
  const rows = useRowFeedback();

  async function submit() {
    const ok = await save.run(async () => {
      await wait(800);
      if (fail) throw new Error("x");
      return true;
    });
    if (!ok) return; // lỗi hiện ngay trong Sheet, Sheet không đóng
    const id = `n${seq}`;
    setSeq(seq + 1);
    setItems((l) => [{ id, title: title || `Việc mới ${seq}`, done: false }, ...l]);
    setSheet(false);
    setTitle("");
    rows.flash(id, "added");
    fb.show("added", "Đã thêm việc");
  }

  function remove(item: Item) {
    const index = items.indexOf(item);
    rows.remove(item.id, () => setItems((l) => l.filter((x) => x.id !== item.id)));
    fb.show("deleted", "Đã xóa việc", {
      action: {
        label: "Hoàn tác",
        onClick: () => {
          setItems((l) => {
            const n = [...l];
            n.splice(index, 0, item);
            return n;
          });
          rows.flash(item.id, "added");
          setTimeout(() => fb.show("undone", "Đã hoàn tác"), 160);
        },
      },
    });
  }

  const slot = (
    <div className="fb-slot">
      {fb.item ? (
        <InlineFeedback
          key={fb.item.id}
          kind={fb.item.kind}
          message={fb.item.message}
          phase={fb.phase}
          action={fb.item.action}
          countdown={fb.item.action ? fb.item.duration : undefined}
          paused={fb.paused}
          onPause={fb.pause}
          onResume={fb.resume}
        />
      ) : null}
    </div>
  );

  return (
    <div className="phone">
      <div className="screen">
        {route === "todo" ? (
          <>
            <h1 className="title">To-do</h1>
            <div className="subtitle">Thứ Bảy, 6/12 · 1/3 xong</div>
            {slot}
            <div className="list">
              {items.map((x) => (
                <FeedbackRow key={x.id} state={rows.stateOf(x.id)}>
                  <div className="row">
                    <button
                      className="hit"
                      role="checkbox"
                      aria-checked={x.done}
                      aria-label={`Đánh dấu xong: ${x.title}`}
                      onClick={() => setItems((l) => l.map((y) => (y.id === x.id ? { ...y, done: !y.done } : y)))}
                    >
                      <CheckDraw checked={x.done} />
                    </button>
                    <span className={x.done ? "done grow" : "grow"}>{x.title}</span>
                    <button className="link" onClick={() => remove(x)}>Xóa</button>
                  </div>
                </FeedbackRow>
              ))}
            </div>
          </>
        ) : (
          <>
            <h1 className="title">Trang chủ</h1>
            <div className="subtitle">Chào buổi chiều</div>
            {slot}
            <div className="card">Phản hồi đi theo sang trang mới. Bấm Hoàn tác ở đây vẫn được nếu chưa hết giờ.</div>
          </>
        )}
        <button className="fab" aria-label="Thêm việc" aria-expanded={sheet} onClick={() => setSheet(!sheet)}>
          <PlusClose open={sheet} />
        </button>
        <nav className="tabbar">
          <button aria-current={route === "home" ? "page" : undefined} onClick={() => setRoute("home")}>Trang chủ</button>
          <button aria-current={route === "todo" ? "page" : undefined} onClick={() => setRoute("todo")}>To-do</button>
        </nav>
        {sheet ? (
          <div className="sheet" role="dialog" aria-label="Thêm việc">
            <h2>Thêm việc</h2>
            <input placeholder="Tiêu đề" value={title} onChange={(e) => setTitle(e.target.value)} />
            <label className="meta">
              <input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> Giả lập lỗi khi lưu
            </label>
            {save.state === "error" ? (
              <InlineFeedback kind="error" message="Không lưu được, thử lại" />
            ) : null}
            <button className="primary" aria-busy={save.state === "pending"} onClick={submit}>
              <FeedbackLabel state={save.state} idle="Lưu" pending="Đang lưu" success="Đã lưu" error="Thử lại" />
            </button>
          </div>
        ) : null}
      </div>
      <p className="note">
        Khe phản hồi cao 36px, nằm ngay dưới tiêu đề và luôn giữ chỗ, nên bố cục không nhảy. Khi lưu xong, Sheet đóng; trang đích hiện “Đã thêm việc” và hàng mới nháy nền. Khi lỗi, Sheet giữ nguyên, nút đổi thành “Thử lại” và dòng báo lỗi hiện ngay trong Sheet.
      </p>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Page />);
