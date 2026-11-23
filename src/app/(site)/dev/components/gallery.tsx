"use client";

import {
  CalendarDays,
  Wallet,
  Sprout,
  NotebookPen,
  UtensilsCrossed,
  BookOpen,
} from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/shared/Card";
import { Chip } from "@/components/shared/Chip";
import { ChipRow } from "@/components/shared/ChipRow";
import { ProgressBar } from "@/components/shared/ProgressBar";
import { Sheet } from "@/components/shared/Sheet";
import { SkeletonCard, SkeletonRow } from "@/components/shared/Skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  notifyError,
  notifyInfo,
  notifyOffline,
  notifyUndo,
} from "@/lib/notify";

const CATEGORIES = [
  { name: "Tất cả" },
  { name: "Ăn uống", dot: "#3f7d58" },
  { name: "Đi lại", dot: "#2f6b96" },
  { name: "Mua sắm", dot: "#b5416f" },
  { name: "Hóa đơn", dot: "#b8611f" },
  { name: "Giải trí", dot: "#6b53a0" },
];

function setNavigatorOnline(online: boolean) {
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    get: () => online,
  });
  window.dispatchEvent(new Event(online ? "online" : "offline"));
}

export function Gallery() {
  const [chip, setChip] = useState("Ăn uống");
  const [formOpen, setFormOpen] = useState(false);
  const [text, setText] = useState("");

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div>
        <h1 className="text-[1.625rem] leading-[1.4] font-semibold tracking-[-0.01em]">
          Thư viện thành phần
        </h1>
        <p className="text-ink-secondary">
          Chỉ có ở môi trường dev (production trả 404).
        </p>
      </div>

      <section className="flex flex-col gap-3" aria-labelledby="g-net">
        <h2 id="g-net" className="text-title">
          Mạng (giả lập)
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => setNavigatorOnline(false)}
          >
            Giả lập mất mạng
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setNavigatorOnline(true)}
          >
            Có mạng lại
          </Button>
          <Button
            type="button"
            requiresOnline
            onClick={() => notifyInfo("Đã lưu (nút requiresOnline)")}
          >
            Nút ghi (requiresOnline)
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="g-card">
        <h2 id="g-card" className="text-title">
          Card
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
          <Card
            area="blue"
            icon={CalendarDays}
            title="Lịch"
            tagline="2 việc hôm nay"
            value="3 sự kiện"
            href="/calendar"
          />
          <Card
            area="green"
            icon={Wallet}
            title="Thu chi"
            tagline="Đã chi tháng này"
            value="4,2tr / 12tr"
            progress={{ value: 4.2, max: 12, label: "Đã chi 4,2tr / 12tr" }}
            href="/finance"
          />
          <Card
            area="purple"
            icon={Sprout}
            title="Học tập"
            tagline="Tuần này"
            value="0,5/10 giờ"
            progress={{ value: 0.5, max: 10, label: "0,5/10 giờ tuần này" }}
            href="/habits"
          />
          <Card
            area="orange"
            icon={BookOpen}
            title="Đọc sách"
            tagline="Năm nay"
            value="6/24 cuốn"
            progress={{ value: 6, max: 24, label: "6/24 cuốn" }}
            href="/habits"
          />
          <Card
            area="pink"
            icon={NotebookPen}
            title="Ghi chú"
            tagline="Mới nhất"
            value="12 ghi chú"
            href="/notes"
          />
          <Card
            area="yellow"
            icon={UtensilsCrossed}
            title="Thực đơn"
            tagline="Hôm nay"
            href="/meals"
          />
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="g-chip">
        <h2 id="g-chip" className="text-title">
          Chip và ChipRow
        </h2>
        <ChipRow label="Lọc theo danh mục">
          {CATEGORIES.map((c) => (
            <Chip
              key={c.name}
              dot={c.dot}
              selected={chip === c.name}
              onSelect={() => setChip(c.name)}
            >
              {c.name}
            </Chip>
          ))}
        </ChipRow>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="g-progress">
        <h2 id="g-progress" className="text-title">
          ProgressBar
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ProgressBar value={5} max={13} label="5/13 việc đã xong" />
          <ProgressBar value={13} max={13} label="13/13 việc đã xong" />
          <ProgressBar value={0} max={13} label="0/13 việc đã xong" />
          <ProgressBar value={13.2} max={12} label="Vượt 1,2tr / 12tr" />
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="g-skel">
        <h2 id="g-skel" className="text-title">
          Skeleton
        </h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <SkeletonCard />
          <SkeletonCard />
          <div className="col-span-2 md:col-span-1">
            <SkeletonRow />
            <SkeletonRow />
            <SkeletonRow />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="g-toast">
        <h2 id="g-toast" className="text-title">
          Toast
        </h2>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => notifyInfo("Phần này đang được chuẩn bị.")}
          >
            Thông tin
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              notifyUndo("Đã xóa việc", () => notifyInfo("Đã hoàn tác"))
            }
          >
            Có Hoàn tác (6 giây)
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => notifyError("Không lưu được. Bạn thử lại nhé.")}
          >
            Lỗi
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => notifyOffline()}
          >
            Mất mạng
          </Button>
        </div>
      </section>

      <section className="flex flex-col gap-3" aria-labelledby="g-sheet">
        <h2 id="g-sheet" className="text-title">
          Sheet có biểu mẫu (dirty)
        </h2>
        <div>
          <Button type="button" onClick={() => setFormOpen(true)}>
            Mở sheet biểu mẫu
          </Button>
        </div>
        <Sheet
          open={formOpen}
          onOpenChange={setFormOpen}
          title="Thêm việc"
          dirty={text.trim().length > 0}
          onDiscard={() => setText("")}
          footer={
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                className="flex-1"
                onClick={() => setFormOpen(false)}
              >
                Hủy
              </Button>
              <Button
                type="button"
                requiresOnline
                className="flex-1"
                onClick={() => {
                  setFormOpen(false);
                  setText("");
                  notifyInfo("Đã lưu");
                }}
              >
                Lưu
              </Button>
            </div>
          }
        >
          <div className="flex flex-col gap-1.5 px-4 py-2">
            <Label htmlFor="g-title">Tiêu đề</Label>
            <Input
              id="g-title"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Ví dụ: Gọi cho mẹ"
            />
          </div>
        </Sheet>
        <p className="text-sm text-ink-secondary">
          Gõ vào ô rồi đóng sheet để thấy hỏi lại “Bỏ thay đổi?”. Nút “+” trên
          khung mở QuickAddSheet.
        </p>
      </section>
    </div>
  );
}
