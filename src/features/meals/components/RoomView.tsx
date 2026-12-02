"use client";

import {
  ArrowLeft,
  CalendarDays,
  Copy,
  Crown,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  ShoppingBasket,
  Trash2,
  UserMinus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { toast } from "sonner";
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
import { t } from "@/lib/i18n/vi";
import { ConfirmDangerDialog } from "./ConfirmDangerDialog";
import { RoomJoinSheet } from "./RoomJoinSheet";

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
      toast.success(t("meals.room.toasts.created"));
      setRoomName("");
      router.refresh();
    });
  }

  async function handleCopyInvite(code: string) {
    try {
      await navigator.clipboard.writeText(formatInviteCode(code));
      toast.success(t("meals.room.toasts.copiedInvite"));
    } catch {
      toast.error(t("meals.room.errors.failed"));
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
        toast.success(t("meals.room.toasts.rotatedInvite"));
      } else if (dangerModal.kind === "remove") {
        const res = await removeMemberAction({
          roomId: overview.id,
          memberUserId: dangerModal.member.userId,
        });
        if (!res.ok) {
          setModalError(res.error.message);
          return;
        }
        toast.success(
          t("meals.room.toasts.removedMember").replace(
            "{name}",
            dangerModal.member.name,
          ),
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
        toast.success(
          t("meals.room.toasts.transferredOwner").replace(
            "{name}",
            dangerModal.member.name,
          ),
        );
      } else if (dangerModal.kind === "leave") {
        const res = await leaveRoomAction({ roomId: overview.id });
        if (!res.ok) {
          setModalError(res.error.message);
          return;
        }
        toast.success(t("meals.room.toasts.leftRoom"));
      } else if (dangerModal.kind === "delete") {
        const res = await deleteRoomAction({
          roomId: overview.id,
          confirmName: typedText,
        });
        if (!res.ok) {
          setModalError(res.error.message);
          return;
        }
        toast.success(t("meals.room.toasts.deletedRoom"));
      }

      setDangerModal(null);
      router.refresh();
    });
  }

  const inviteExpired =
    overview?.inviteExpiresAt != null &&
    !isInviteValid(new Date(overview.inviteExpiresAt), new Date());

  return (
    <div className="RoomView mx-auto flex w-full max-w-[760px] flex-col gap-4">
      <div className="flex flex-col gap-1">
        <Link
          href="/meals"
          className="inline-flex min-h-11 w-fit items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink-primary"
        >
          <ArrowLeft aria-hidden="true" className="size-4" strokeWidth={1.75} />
          <span>{t("meals.room.backToMeals")}</span>
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-[1.625rem] leading-[1.35] font-semibold tracking-[-0.01em] text-ink-primary">
            {overview ? overview.name : t("meals.room.pageTitle")}
          </h1>
          {overview ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="outline">
                {t("meals.room.memberCount")
                  .replace("{count}", String(overview.members.length))
                  .replace("{max}", String(ROOM_MAX_MEMBERS))}
              </Badge>
              {overview.isOwner ? (
                <Badge
                  variant="outline"
                  className="border-accent/40 bg-accent-soft text-accent"
                >
                  {t("meals.room.ownerBadge")}
                </Badge>
              ) : null}
            </div>
          ) : null}
        </div>
        <p className="text-[0.9375rem] leading-normal text-ink-secondary">
          {t("meals.room.pageDescription")}
        </p>
      </div>

      {!overview ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <section className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
            <div className="flex items-center gap-2 text-ink-primary">
              <Plus aria-hidden="true" className="size-5 text-accent" strokeWidth={1.75} />
              <h2 className="text-lg font-semibold">
                {t("meals.room.createPathTitle")}
              </h2>
            </div>
            <p className="text-sm leading-normal text-ink-secondary">
              {t("meals.room.createPathBody")}
            </p>
            <form onSubmit={handleCreateRoom} className="mt-auto flex flex-col gap-3">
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
                />
                {createError ? (
                  <p id={nameErrorId} role="alert" className="text-sm text-danger">
                    {createError}
                  </p>
                ) : null}
              </div>
              <Button
                type="submit"
                requiresOnline
                disabled={isPending || roomName.trim().length === 0}
              >
                {isPending ? t("meals.room.creating") : t("meals.room.createAction")}
              </Button>
            </form>
          </section>

          <section className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
            <div className="flex items-center gap-2 text-ink-primary">
              <KeyRound aria-hidden="true" className="size-5 text-accent" strokeWidth={1.75} />
              <h2 className="text-lg font-semibold">
                {t("meals.room.joinPathTitle")}
              </h2>
            </div>
            <p className="text-sm leading-normal text-ink-secondary">
              {t("meals.room.joinPathBody")}
            </p>
            <div className="mt-auto pt-2">
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setJoinOpen(true)}
              >
                {t("meals.room.openJoinSheet")}
              </Button>
            </div>
          </section>

          <RoomJoinSheet open={joinOpen} onOpenChange={setJoinOpen} />
        </div>
      ) : (
        <>
          <section className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
            <h2 className="text-base font-semibold text-ink-primary">
              {t("meals.room.quickLinksTitle")}
            </h2>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Link
                href="/meals/plan?scope=room"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-field bg-surface-subtle px-4 py-2.5 text-sm font-medium text-ink-primary hover:bg-surface-base"
              >
                <CalendarDays aria-hidden="true" className="size-4 text-accent" strokeWidth={1.75} />
                <span>{t("meals.room.openRoomPlan")}</span>
              </Link>
              <Link
                href="/meals/shopping?scope=room"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-pill border border-field bg-surface-subtle px-4 py-2.5 text-sm font-medium text-ink-primary hover:bg-surface-base"
              >
                <ShoppingBasket aria-hidden="true" className="size-4 text-accent" strokeWidth={1.75} />
                <span>{t("meals.room.openRoomShopping")}</span>
              </Link>
            </div>
          </section>

          {overview.isOwner && overview.inviteCode ? (
            <section className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-ink-primary">
                  {t("meals.room.inviteSectionTitle")}
                </h2>
                {inviteExpired ? (
                  <Badge variant="danger">{t("meals.room.inviteExpiredBadge")}</Badge>
                ) : overview.inviteExpiresAt ? (
                  <span className="text-xs text-ink-secondary">
                    {t("meals.room.inviteExpires").replace(
                      "{date}",
                      formatViDate(overview.inviteExpiresAt),
                    )}
                  </span>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-field bg-surface-subtle px-4 py-3">
                <code className="font-mono text-xl font-semibold tracking-widest text-ink-primary">
                  {formatInviteCode(overview.inviteCode)}
                </code>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => handleCopyInvite(overview.inviteCode!)}
                  >
                    <Copy aria-hidden="true" className="size-4" strokeWidth={1.75} />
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
                  >
                    <RefreshCw aria-hidden="true" className="size-4" strokeWidth={1.75} />
                    <span>{t("meals.room.rotateInvite")}</span>
                  </Button>
                </div>
              </div>
            </section>
          ) : null}

          <section className="flex flex-col gap-3 rounded-card border border-hairline bg-surface-base p-4">
            <div className="flex items-center gap-2">
              <Users aria-hidden="true" className="size-5 text-accent" strokeWidth={1.75} />
              <h2 className="text-base font-semibold text-ink-primary">
                {t("meals.room.membersTitle")}
              </h2>
            </div>

            <ul className="divide-y divide-hairline">
              {overview.members.map((member) => (
                <li
                  key={member.userId}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 first:pt-0 last:pb-0"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    <span className="font-medium text-ink-primary wrap-anywhere">
                      {member.name}
                    </span>
                    {member.isOwner ? (
                      <Badge
                  variant="outline"
                  className="border-accent/40 bg-accent-soft text-accent"
                >
                  {t("meals.room.ownerBadge")}
                </Badge>
                    ) : null}
                    {member.isMe ? (
                      <Badge variant="outline">{t("meals.room.meBadge")}</Badge>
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
                      >
                        <Crown aria-hidden="true" className="size-4" strokeWidth={1.75} />
                        <span>{t("meals.room.transferOwnerAction")}</span>
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        requiresOnline
                        onClick={() => {
                          setModalError(null);
                          setDangerModal({ kind: "remove", member });
                        }}
                      >
                        <UserMinus aria-hidden="true" className="size-4" strokeWidth={1.75} />
                        <span>{t("meals.room.removeMemberAction")}</span>
                      </Button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>

          {overview.isOwner ? (
            <section className="flex flex-col gap-3 rounded-card border border-danger/40 bg-surface-base p-4">
              <h2 className="text-base font-semibold text-danger">
                {t("meals.room.dangerZoneTitle")}
              </h2>
              <p className="text-sm text-ink-secondary">
                {t("meals.room.leaveOwnerHint")}
              </p>
              <p className="text-sm text-ink-secondary">
                {t("meals.room.deleteRoomHint")}
              </p>
              <div>
                <Button
                  type="button"
                  variant="danger"
                  requiresOnline
                  onClick={() => {
                    setModalError(null);
                    setDangerModal({ kind: "delete" });
                  }}
                >
                  <Trash2 aria-hidden="true" className="size-4" strokeWidth={1.75} />
                  <span>{t("meals.room.deleteRoomAction")}</span>
                </Button>
              </div>
            </section>
          ) : (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-hairline bg-surface-base p-4">
              <p className="text-sm text-ink-secondary">
                {t("meals.room.confirmLeaveBody")}
              </p>
              <Button
                type="button"
                variant="danger"
                requiresOnline
                onClick={() => {
                  setModalError(null);
                  setDangerModal({ kind: "leave" });
                }}
              >
                <LogOut aria-hidden="true" className="size-4" strokeWidth={1.75} />
                <span>{t("meals.room.leaveRoomAction")}</span>
              </Button>
            </section>
          )}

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
              requiredInputLabel={t("meals.room.confirmDeleteInputLabel").replace(
                "{name}",
                overview.name,
              )}
              requiredInputPlaceholder={t("meals.room.confirmDeleteInputPlaceholder")}
              busy={isPending}
              error={modalError}
              onConfirm={handleConfirmDanger}
            />
          ) : null}
        </>
      )}
    </div>
  );
}
