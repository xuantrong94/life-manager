import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  CheckDraw,
  ChevronToggle,
  EyeIcon,
  GaugeArc,
  PaidBadge,
  PinIcon,
  PlusClose,
  ProgressRing,
  RefreshSpin,
  SaveStatus,
  type SaveStatusValue,
  SparklesBusy,
  Spinner,
  SunMoon,
  FeedbackGlyph,
  type FeedbackKind,
  InlineFeedback,
  FeedbackLabel,
  FeedbackRow,
  useInlineFeedback,
  useActionFeedback,
  useRowFeedback,
} from "../components";

function Card({ title, note, children }: { title: string; note: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      <div className="stage">{children}</div>
      <p>{note}</p>
    </section>
  );
}

function Demo() {
  const [dark, setDark] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [todo, setTodo] = useState(false);
  const [step, setStep] = useState(0);
  const [paid, setPaid] = useState(false);
  const [over, setOver] = useState(false);
  const [gaugeKey, setGaugeKey] = useState(0);
  const [fab, setFab] = useState(false);
  const [moon, setMoon] = useState(false);
  const [save, setSave] = useState<SaveStatusValue>("saved");
  const [turns, setTurns] = useState(0);
  const [open, setOpen] = useState(false);
  const [unpinned, setUnpinned] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    document.documentElement.dataset.reduced = String(reduced);
  }, [dark, reduced]);

  const saveText: Record<SaveStatusValue, string> = {
    idle: "",
    saving: "Đang lưu…",
    saved: "Đã lưu",
    offline: "Chưa lưu, mất mạng",
  };

  return (
    <>
      <header>
        <h1>Thư viện SVG animation, Life Manager</h1>
        <div className="toggles">
          <button aria-pressed={dark} onClick={() => setDark(!dark)}>Chế độ tối</button>
          <button aria-pressed={reduced} onClick={() => setReduced(!reduced)}>Giảm chuyển động</button>
        </div>
      </header>
      <main>
        <Card title="1. CheckDraw" note="Ô đổi nền trong 150ms, nét ✓ tự vẽ trong 200ms. Bỏ tick thì nét xóa ngược lại.">
          <button className="btn-icon" role="checkbox" aria-checked={todo} aria-label="Đánh dấu xong: Nộp báo cáo" onClick={() => setTodo(!todo)}>
            <CheckDraw checked={todo} />
          </button>
          <span className={todo ? "done" : undefined}>Nộp báo cáo tuần</span>
        </Card>

        <Card title="2. ProgressRing" note="Mỗi lần bấm, vòng đầy thêm 25%. Đủ 100% thì ✓ vẽ sau 150ms.">
          <button className="btn-icon accent" aria-label="Ghi nhận +15 phút" onClick={() => setStep((s) => (s + 1) % 5)}>
            <ProgressRing value={step / 4} size={30} />
          </button>
          <span>{step * 15} / 60 phút tuần này</span>
        </Card>

        <Card title="3. PaidBadge" note="Huy hiệu đổi sang màu accent và nét ✓ tự vẽ.">
          <PaidBadge paid={paid} />
          <span style={{ flex: 1 }}>{paid ? "Hóa đơn · Đã trả" : "Hóa đơn · Chưa trả"}</span>
          <button className="btn-text" onClick={() => setPaid(!paid)}>{paid ? "Hoàn tác" : "Đánh dấu đã trả"}</button>
        </Card>

        <Card title="4. GaugeArc" note="Vẽ một lần khi xuất hiện (250ms). Khi giá trị đổi, cung chạy tới giá trị mới.">
          <GaugeArc key={gaugeKey} value={over ? 1 : 0.62} over={over} />
          <div>
            <strong>{over ? "112%" : "62%"}</strong>
            <div className="meta">{over ? "Vượt ngân sách" : "Trong hạn mức"}</div>
            <button className="btn-text" onClick={() => setGaugeKey((k) => k + 1)}>Vẽ lại</button>{" "}
            <button className="btn-text" onClick={() => setOver(!over)}>Đổi mức</button>
          </div>
        </Card>

        <Card title="5. PlusClose" note="Dấu + xoay 135° thành × khi mở sheet thêm nhanh.">
          <button className="fab" aria-label="Thêm nhanh" aria-expanded={fab} onClick={() => setFab(!fab)}>
            <PlusClose open={fab} />
          </button>
        </Card>

        <Card title="6. SunMoon" note="Mặt trời xoay ra và mờ dần, trăng khuyết xoay vào thay chỗ.">
          <button className="btn-icon" aria-label={moon ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"} onClick={() => setMoon(!moon)}>
            <SunMoon showMoon={moon} />
          </button>
        </Card>

        <Card title="7. SaveStatus" note="Có ba trạng thái: đang lưu, đã lưu, mất mạng. Chữ trạng thái nằm trong vùng aria-live.">
          <SaveStatus status={save} />
          <span aria-live="polite" style={{ flex: 1 }}>{saveText[save]}</span>
          {(["saving", "saved", "offline"] as const).map((s) => (
            <button key={s} className="btn-text" onClick={() => setSave(s)}>{saveText[s]}</button>
          ))}
        </Card>

        <Card title="8. RefreshSpin" note="Mỗi lần bấm, icon xoay đúng một vòng (250ms), không lặp.">
          <span style={{ flex: 1 }}>“Mỗi ngày một chút.”</span>
          <button className="btn-icon" aria-label="Câu khác" onClick={() => setTurns((t) => t + 1)}>
            <RefreshSpin turns={turns} />
          </button>
        </Card>

        <Card title="9. ChevronToggle" note="Chevron xoay 180° khi mở.">
          <button className="btn-text" aria-expanded={open} onClick={() => setOpen(!open)}>
            Chi tiết calo <ChevronToggle open={open} size={20} />
          </button>
        </Card>

        <Card title="10. PinIcon, EyeIcon" note="Khi tắt, vạch chéo tự vẽ. Đầu ghim nghiêng nhẹ, con ngươi thu lại.">
          <button className="btn-icon" aria-pressed={unpinned} aria-label="Bỏ ghim" onClick={() => setUnpinned(!unpinned)}>
            <PinIcon off={unpinned} />
          </button>
          <button className="btn-icon" aria-pressed={hidden} aria-label="Ẩn số dư" onClick={() => setHidden(!hidden)}>
            <EyeIcon off={hidden} />
          </button>
        </Card>

        <Card title="11. SparklesBusy" note="Chỉ lấp lánh trong lúc AI đang chạy (giả lập 2,5 giây).">
          <SparklesBusy busy={busy} />
          <span style={{ flex: 1 }}>{busy ? "AI đang gợi ý…" : "Gợi ý món bằng AI"}</span>
          <button
            className="btn-text"
            disabled={busy}
            onClick={() => {
              setBusy(true);
              setTimeout(() => setBusy(false), 2500);
            }}
          >
            Gợi ý
          </button>
        </Card>

        <Card title="12. Spinner" note="Dùng thay Loader2 và LoaderCircle. Có nhãn thì bọc role=status. Khi giảm chuyển động, spinner đứng yên.">
          <Spinner label="Đang tải…" showLabel />
          <button className="btn-text primary" aria-busy="true"><Spinner size={16} /> Đang lưu</button>
        </Card>
      </main>
      <FeedbackDemo />
    </>
  );
}

const KINDS: { kind: FeedbackKind; label: string }[] = [
  { kind: "success", label: "Đã lưu" },
  { kind: "added", label: "Đã thêm" },
  { kind: "updated", label: "Đã cập nhật" },
  { kind: "deleted", label: "Đã xóa" },
  { kind: "copied", label: "Đã sao chép" },
  { kind: "undone", label: "Đã hoàn tác" },
  { kind: "error", label: "Không lưu được" },
  { kind: "offline", label: "Mất mạng" },
  { kind: "info", label: "Thông tin" },
];

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function FeedbackDemo() {
  const [replay, setReplay] = useState(0);
  const [failNext, setFailNext] = useState(false);
  const save = useActionFeedback();
  const fb = useInlineFeedback();
  const rows = useRowFeedback();
  const [items, setItems] = useState([
    { id: "a", title: "Mua sữa" },
    { id: "b", title: "Gọi điện cho mẹ" },
    { id: "c", title: "Đóng tiền điện" },
  ]);
  const [seq, setSeq] = useState(1);

  function add() {
    const id = `n${seq}`;
    setSeq(seq + 1);
    setItems((list) => [{ id, title: `Việc mới ${seq}` }, ...list]);
    rows.flash(id, "added");
    fb.show("added", "Đã thêm việc");
  }

  function update(id: string) {
    setItems((list) => list.map((x) => (x.id === id ? { ...x, title: `${x.title.replace(/ \(đã sửa\)$/, "")} (đã sửa)` } : x)));
    rows.flash(id, "updated");
    fb.show("updated", "Đã cập nhật");
  }

  function remove(id: string) {
    const index = items.findIndex((x) => x.id === id);
    const removed = items[index];
    rows.remove(id, () => setItems((list) => list.filter((x) => x.id !== id)));
    fb.show("deleted", `Đã xóa “${removed.title}”`, {
      action: {
        label: "Hoàn tác",
        onClick: () => {
          setItems((list) => {
            const next = [...list];
            next.splice(index, 0, removed);
            return next;
          });
          rows.flash(id, "added");
          setTimeout(() => fb.show("undone", "Đã hoàn tác"), 160);
        },
      },
    });
  }

  return (
    <main>
      <h2 className="section-title">Phản hồi thao tác (chuẩn bị thay toast)</h2>

      <section className="card wide">
        <h2>FeedbackGlyph, 9 loại</h2>
        <div className="stage glyphs" key={replay}>
          {KINDS.map(({ kind, label }) => (
            <figure key={kind}>
              <FeedbackGlyph kind={kind} size={28} />
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>
        <div><button className="btn-text" onClick={() => setReplay((r) => r + 1)}>Phát lại</button></div>
        <p>Mỗi glyph tự vẽ một lần khi xuất hiện. Đổi key để phát lại.</p>
      </section>

      <section className="card">
        <h2>FeedbackLabel trên nút Lưu</h2>
        <div className="stage">
          <button
            className="btn-text primary"
            aria-busy={save.state === "pending"}
            onClick={() => save.run(async () => { await wait(900); if (failNext) throw new Error("x"); })}
          >
            <FeedbackLabel state={save.state} idle="Lưu" pending="Đang lưu" success="Đã lưu" error="Thử lại" />
          </button>
          <label className="meta"><input type="checkbox" checked={failNext} onChange={(e) => setFailNext(e.target.checked)} /> Lần sau lỗi</label>
        </div>
        <p>Nút đi qua các trạng thái Đang lưu, rồi Đã lưu (✓ tự vẽ, giữ 1,2 giây) hoặc Thử lại (!). Bề rộng nút không đổi. Dùng cho Sheet, nơi thao tác lưu thường đóng sheet ngay.</p>
      </section>

      <section className="card">
        <h2>InlineFeedback và FeedbackRow</h2>
        <div className="feedback-slot">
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
        <div className="list">
          {items.map((x) => (
            <FeedbackRow key={x.id} state={rows.stateOf(x.id)}>
              <div className="row">
                <span style={{ flex: 1 }}>{x.title}</span>
                <button className="btn-text" onClick={() => update(x.id)}>Sửa</button>
                <button className="btn-text" onClick={() => remove(x.id)}>Xóa</button>
              </div>
            </FeedbackRow>
          ))}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn-text" onClick={add}>Thêm việc</button>
          <button className="btn-text" onClick={() => fb.show("copied", "Đã sao chép mã phòng")}>Sao chép</button>
          <button className="btn-text" onClick={() => fb.show("error", "Không lưu được, thử lại")}>Lỗi</button>
          <button className="btn-text" onClick={() => fb.show("offline", "Đang mất mạng, chưa lưu được")}>Mất mạng</button>
        </div>
        <p>Phản hồi hiện ngay tại khu vực vừa thao tác, mỗi lúc chỉ một dòng. Tự ẩn sau 4 giây, hoặc 6 giây nếu có Hoàn tác (có vòng đếm ngược). Rê chuột hoặc focus vào thì tạm dừng. Hàng mới thêm hoặc vừa sửa sẽ nháy nền, hàng bị xóa thu gọn lại.</p>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Demo />);
