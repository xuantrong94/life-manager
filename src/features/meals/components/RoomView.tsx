"use client";

import {
  CalendarDays,
  ChevronLeft,
  Copy,
  Crown,
  KeyRound,
  LogOut,
  Plus,
  ShoppingBasket,
  Trash2,
  UserMinus,
  Users,
} from "lucide-react";
import { RefreshSpin, Spinner } from "@/components/shared/motion-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  createInviteAction,
  createRoomAction,
  deleteRoomAction,
  leaveRoomAction,
  removeMemberAction,
  transferOwnerAction,
} from "@/features/meals/actions";
import type { RoomMemberRecord, RoomOverview } from "@/features/meals/queries";
import {
  formatInviteCode,
  isInviteValid,
  ROOM_MAX_MEMBERS,
  ROOM_NAME_MAX,
} from "@/features/meals/room";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { ConfirmDangerDialog } from "./ConfirmDangerDialog";
import { RoomJoinSheet } from "./RoomJoinSheet";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

type Props = {
  overview: RoomOverview | null;
};

type DangerModal =
  | { kind: "rotate" }
  | { kind: "remove"; member: RoomMemberRecord }
  | { kind: "transfer"; member: RoomMemberRecord }
  | { kind: "leave" }
  | { kind: "delete" }
  | null;

function formatViDate(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return "";
  return dt.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

/** Trang quản lý Phòng nấu cùng nhau: 2 lối Tạo/Vào khi chưa có Phòng; thành viên, mã mời, quyền chủ phòng khi đã ở Phòng. */
export function RoomView({ overview }: Props) {
  const router = useRouter();
  const [roomName, setRoomName] = useState("");
  // Mỗi lần đổi mã mời thành công, icon xoay đúng một vòng.
  const [rotateTurns, setRotateTurns] = useState(0);
  const [createError, setCreateError] = useState<string | null>(null);
  const [joinOpen, setJoinOpen] = useState(false);
  const [dangerModal, setDangerModal] = useState<DangerModal>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const nameInputId = useId();
  const nameErrorId = useId();

  function handleCreateRoom(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    startTransition(async () => {
      const res = await createRoomAction({ name: roomName });
      if (!res.ok) {
        setCreateError(res.error.message);
        return;
      }
      notifyInfo(t("meals.room.toasts.created"), { kind: "added" });
      setRoomName("");
      router.refresh();
    });
  }

  async function handleCopyInvite(code: string) {
    try {
      await navigator.clipboard.writeText(formatInviteCode(code));
      notifyInfo(t("meals.room.toasts.copiedInvite"), { kind: "copied" });
    } catch {
      notifyError(t("meals.room.errors.failed"));
    }
  }

  function handleConfirmDanger(typedText: string) {
    if (!overview || !dangerModal) return;
    setModalError(null);

    startTransition(async () => {
      if (dangerModal.kind === "rotate") {
        const res = await createInviteAction({ roomId: overview.id });
        if (!res.ok) {
          setModalError(res.error.message);
          return;
        }
        setRotateTurns((n) => n + 1);
        notifyInfo(t("meals.room.toasts.rotatedInvite"), { kind: "updated" });
      } else if (dangerModal.kind === "remove") {
        const res = await removeMemberAction({
          roomId: overview.id,
          memberUserId: dangerModal.member.userId,
        });
        if (!res.ok) {
          setModalError(res.error.message);
          return;
        }
        notifyInfo(
          t("meals.room.toasts.removedMember").replace(
            "{name}",
            dangerModal.member.name,
          ),
          { kind: "success" },
        );
      } else if (dangerModal.kind === "transfer") {
        const res = await transferOwnerAction({
          roomId: overview.id,
          newOwnerUserId: dangerModal.member.userId,
        });
        if (!res.ok) {
          setModalError(res.error.message);
          return;
        }
        notifyInfo(
          t("meals.room.toasts.transferredOwner").replace(
            "{name}",
            dangerModal.member.name,
          ),
          { kind: "success" },
        );
      } else if (dangerModal.kind === "leave") {
        const res = await leaveRoomAction({ roomId: overview.id });
        if (!res.ok) {
          setModalError(res.error.message);
          return;
        }
        notifyInfo(t("meals.room.toasts.leftRoom"), { kind: "success" });
      } else if (dangerModal.kind === "delete") {
        const res = await deleteRoomAction({
          roomId: overview.id,
          confirmName: typedText,
        });
        if (!res.ok) {
          setModalError(res.error.message);
          return;
        }
        notifyInfo(t("meals.room.toasts.deletedRoom"), { kind: "deleted" });
      }

      setDangerModal(null);
      router.refresh();
    });
  }

  const inviteExpired =
    overview?.inviteExpiresAt != null &&
    !isInviteValid(new Date(overview.inviteExpiresAt), new Date());

  return (
    <div className="RoomView flex w-full flex-col gap-5">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1.5">
          <Link
            href="/meals"
            className={cn(
              "inline-flex min-h-control items-center gap-1 self-start rounded-control pr-2.5 text-[0.9375rem] font-medium text-ink-primary transition-colors hover:bg-surface-subtle",
              FOCUS_RING_OFFSET,
            )}
          >
            <ChevronLeft
              aria-hidden="true"
              className="size-5"
              strokeWidth={1.75}
            />
            <span>{t("meals.room.backToMeals")}</span>
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] wrap-anywhere text-ink-primary">
              {overview ? overview.name : t("meals.room.pageTitle")}
            </h1>
            {overview ? (
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className="bg-surface-subtle tabular-nums text-ink-secondary">
                  {t("meals.room.memberCount")
                    .replace("{count}", String(overview.members.length))
                    .replace("{max}", String(ROOM_MAX_MEMBERS))}
                </Badge>
                {overview.isOwner ? (
                  <Badge className="bg-card-green text-ink-green">
                    {t("meals.room.ownerBadge")}
                  </Badge>
                ) : null}
              </div>
            ) : null}
          </div>
          <p className="text-meta text-ink-secondary">
            {t("meals.room.pageDescription")}
          </p>
          <FeedbackSlot />
        </div>

        {overview ? (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              asChild
              variant="outline"
              className="min-h-control rounded-pill px-4 text-sm"
            >
              <Link href="/meals/plan?scope=room">
                <CalendarDays
                  aria-hidden="true"
                  className="size-4 text-ink-green"
                  strokeWidth={1.75}
                />
                <span>{t("meals.room.openRoomPlan")}</span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="min-h-control rounded-pill px-4 text-sm"
            >
              <Link href="/meals/shopping?scope=room">
                <ShoppingBasket
                  aria-hidden="true"
                  className="size-4 text-ink-orange"
                  strokeWidth={1.75}
                />
                <span>{t("meals.room.openRoomShopping")}</span>
              </Link>
            </Button>
          </div>
        ) : null}
      </header>

      {!overview ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="flex flex-col gap-3.5 rounded-card border border-hairline bg-surface-base p-5">
            <div className="flex items-center gap-2.5 text-ink-primary">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-control bg-card-green text-ink-green">
                <Plus aria-hidden="true" className="size-5" strokeWidth={1.75} />
              </span>
              <h2 className="text-title">{t("meals.room.createPathTitle")}</h2>
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {t("meals.room.createPathBody")}
            </p>
            <form
              onSubmit={handleCreateRoom}
              className="mt-auto flex flex-col gap-3 pt-1"
            >
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={nameInputId}>
                  {t("meals.room.roomNameLabel")}
                </Label>
                <Input
                  id={nameInputId}
                  value={roomName}
                  onChange={(e) => {
                    setRoomName(e.target.value);
                    if (createError) setCreateError(null);
                  }}
                  placeholder={t("meals.room.roomNamePlaceholder")}
                  maxLength={ROOM_NAME_MAX}
                  aria-invalid={Boolean(createError)}
                  aria-describedby={createError ? nameErrorId : undefined}
                  disabled={isPending}
                  className="bg-surface-subtle"
                />
                {createError ? (
                  <p
                    id={nameErrorId}
                    role="alert"
                    className="text-meta text-danger"
                  >
                    {createError}
                  </p>
                ) : null}
              </div>
              <Button
                aria-busy={isPending}
                type="submit"
                requiresOnline
                disabled={isPending || roomName.trim().length === 0}
                className="cursor-pointer"
              >
                {isPending ? <Spinner size={16} /> : null}
                <span>
                  {isPending
                    ? t("meals.room.creating")
                    : t("meals.room.createAction")}
                </span>
              </Button>
            </form>
          </section>

          <section className="flex flex-col gap-3.5 rounded-card border border-hairline bg-surface-base p-5">
            <div className="flex items-center gap-2.5 text-ink-primary">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-control bg-card-purple text-ink-purple">
                <KeyRound
                  aria-hidden="true"
                  className="size-5"
                  strokeWidth={1.75}
                />
              </span>
              <h2 className="text-title">{t("meals.room.joinPathTitle")}</h2>
            </div>
            <p className="text-sm leading-relaxed text-ink-secondary">
              {t("meals.room.joinPathBody")}
            </p>
            <div className="mt-auto pt-2">
              <Button
                type="button"
                variant="outline"
                className="w-full cursor-pointer"
                onClick={() => setJoinOpen(true)}
              >
                {t("meals.room.openJoinSheet")}
              </Button>
            </div>
          </section>

          <RoomJoinSheet open={joinOpen} onOpenChange={setJoinOpen} />
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
          {/* Cột trái: Mã mời & Rời/Xóa phòng */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {overview.isOwner && overview.inviteCode ? (
              <section className="flex flex-col gap-3.5 rounded-card border border-hairline bg-surface-base p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-title text-ink-primary">
                    {t("meals.room.inviteSectionTitle")}
                  </h2>
                  {inviteExpired ? (
                    <Badge variant="danger">
                      {t("meals.room.inviteExpiredBadge")}
                    </Badge>
                  ) : overview.inviteExpiresAt ? (
                    <span className="text-meta tabular-nums text-ink-secondary">
                      {t("meals.room.inviteExpires").replace(
                        "{date}",
                        formatViDate(overview.inviteExpiresAt),
                      )}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center justify-between gap-3 rounded-control border border-hairline bg-surface-subtle px-4 py-3.5">
                  <code className="font-mono text-2xl font-semibold tracking-widest text-accent">
                    {formatInviteCode(overview.inviteCode)}
                  </code>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    onClick={() => handleCopyInvite(overview.inviteCode!)}
                    className="flex-1 cursor-pointer px-4 text-sm"
                  >
                    <Copy
                      aria-hidden="true"
                      className="size-4"
                      strokeWidth={1.75}
                    />
                    <span>{t("meals.room.copyInvite")}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    requiresOnline
                    onClick={() => {
                      setModalError(null);
                      setDangerModal({ kind: "rotate" });
                    }}
                    className="flex-1 cursor-pointer px-4 text-sm"
                  >
                    <RefreshSpin turns={rotateTurns} className="size-4" />
                    <span>{t("meals.room.rotateInvite")}</span>
                  </Button>
                </div>
              </section>
            ) : null}

            {overview.isOwner ? (
              <section className="flex flex-col gap-3 rounded-card border border-danger/30 bg-surface-subtle p-5">
                <h2 className="text-base font-semibold text-danger">
                  {t("meals.room.dangerZoneTitle")}
                </h2>
                <p className="text-sm text-ink-secondary">
                  {t("meals.room.leaveOwnerHint")}
                </p>
                <p className="text-sm text-ink-secondary">
                  {t("meals.room.deleteRoomHint")}
                </p>
                <div className="pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    requiresOnline
                    onClick={() => {
                      setModalError(null);
                      setDangerModal({ kind: "delete" });
                    }}
                    className="min-h-control cursor-pointer border-danger/40 px-4 text-sm text-danger hover:bg-card-pink"
                  >
                    <Trash2
                      aria-hidden="true"
                      className="size-4"
                      strokeWidth={1.75}
                    />
                    <span>{t("meals.room.deleteRoomAction")}</span>
                  </Button>
                </div>
              </section>
            ) : (
              <section className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-subtle p-5">
                <p className="text-sm text-ink-secondary">
                  {t("meals.room.confirmLeaveBody")}
                </p>
                <div>
                  <Button
                    type="button"
                    variant="outline"
                    requiresOnline
                    onClick={() => {
                      setModalError(null);
                      setDangerModal({ kind: "leave" });
                    }}
                    className="min-h-control cursor-pointer border-danger/40 px-4 text-sm text-danger hover:bg-card-pink"
                  >
                    <LogOut
                      aria-hidden="true"
                      className="size-4"
                      strokeWidth={1.75}
                    />
                    <span>{t("meals.room.leaveRoomAction")}</span>
                  </Button>
                </div>
              </section>
            )}
          </div>

          {/* Cột phải: Danh sách thành viên */}
          <section className="flex flex-col gap-3.5 rounded-card border border-hairline bg-surface-base p-5 lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-control bg-card-purple text-ink-purple">
                  <Users
                    aria-hidden="true"
                    className="size-4"
                    strokeWidth={1.75}
                  />
                </span>
                <h2 className="text-title text-ink-primary">
                  {t("meals.room.membersTitle")} ({overview.members.length})
                </h2>
              </div>
            </div>

            <ul className="divide-y divide-hairline">
              {overview.members.map((member) => (
                <li
                  key={member.userId}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="font-semibold wrap-anywhere text-ink-primary">
                      {member.name}
                    </span>
                    {member.isOwner ? (
                      <Badge className="bg-card-green text-ink-green">
                        {t("meals.room.ownerBadge")}
                      </Badge>
                    ) : null}
                    {member.isMe ? (
                      <Badge className="bg-surface-subtle text-ink-secondary">
                        {t("meals.room.meBadge")}
                      </Badge>
                    ) : null}
                  </div>

                  {overview.isOwner && !member.isMe ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        requiresOnline
                        onClick={() => {
                          setModalError(null);
                          setDangerModal({ kind: "transfer", member });
                        }}
                        className="min-h-control cursor-pointer px-3.5 text-sm"
                      >
                        <Crown
                          aria-hidden="true"
                          className="size-4"
                          strokeWidth={1.75}
                        />
                        <span>{t("meals.room.transferOwnerAction")}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        requiresOnline
                        onClick={() => {
                          setModalError(null);
                          setDangerModal({ kind: "remove", member });
                        }}
                        className="min-h-control cursor-pointer border-danger/40 px-3.5 text-sm text-danger hover:bg-card-pink"
                      >
                        <UserMinus
                          aria-hidden="true"
                          className="size-4"
                          strokeWidth={1.75}
                        />
                        <span>{t("meals.room.removeMemberAction")}</span>
                      </Button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          {dangerModal?.kind === "rotate" ? (
            <ConfirmDangerDialog
              open
              onOpenChange={(open) => !open && setDangerModal(null)}
              title={t("meals.room.confirmRotateTitle")}
              description={t("meals.room.confirmRotateBody")}
              confirmLabel={t("meals.room.confirmRotateBtn")}
              danger={false}
              busy={isPending}
              error={modalError}
              onConfirm={handleConfirmDanger}
            />
          ) : null}

          {dangerModal?.kind === "remove" ? (
            <ConfirmDangerDialog
              open
              onOpenChange={(open) => !open && setDangerModal(null)}
              title={t("meals.room.confirmRemoveTitle").replace(
                "{name}",
                dangerModal.member.name,
              )}
              description={t("meals.room.confirmRemoveBody").replace(
                "{name}",
                dangerModal.member.name,
              )}
              confirmLabel={t("meals.room.confirmRemoveBtn")}
              busy={isPending}
              error={modalError}
              onConfirm={handleConfirmDanger}
            />
          ) : null}

          {dangerModal?.kind === "transfer" ? (
            <ConfirmDangerDialog
              open
              onOpenChange={(open) => !open && setDangerModal(null)}
              title={t("meals.room.confirmTransferTitle").replace(
                "{name}",
                dangerModal.member.name,
              )}
              description={t("meals.room.confirmTransferBody").replace(
                "{name}",
                dangerModal.member.name,
              )}
              confirmLabel={t("meals.room.confirmTransferBtn")}
              danger={false}
              busy={isPending}
              error={modalError}
              onConfirm={handleConfirmDanger}
            />
          ) : null}

          {dangerModal?.kind === "leave" ? (
            <ConfirmDangerDialog
              open
              onOpenChange={(open) => !open && setDangerModal(null)}
              title={t("meals.room.confirmLeaveTitle").replace(
                "{name}",
                overview.name,
              )}
              description={t("meals.room.confirmLeaveBody")}
              confirmLabel={t("meals.room.confirmLeaveBtn")}
              busy={isPending}
              error={modalError}
              onConfirm={handleConfirmDanger}
            />
          ) : null}

          {dangerModal?.kind === "delete" ? (
            <ConfirmDangerDialog
              open
              onOpenChange={(open) => !open && setDangerModal(null)}
              title={t("meals.room.confirmDeleteTitle").replace(
                "{name}",
                overview.name,
              )}
              description={t("meals.room.confirmDeleteBody")}
              confirmLabel={t("meals.room.confirmDeleteBtn")}
              requiredText={overview.name}
              requiredInputLabel={t(
                "meals.room.confirmDeleteInputLabel",
              ).replace("{name}", overview.name)}
              requiredInputPlaceholder={t(
                "meals.room.confirmDeleteInputPlaceholder",
              )}
              busy={isPending}
              error={modalError}
              onConfirm={handleConfirmDanger}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}
