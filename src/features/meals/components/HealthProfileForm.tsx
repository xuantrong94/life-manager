"use client";

import {
  Activity,
  Armchair,
  Bike,
  Calculator,
  ChevronLeft,
  Flame,
  Footprints,
  HeartPulse,
  PenLine,
  Trash2,
  User,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { type FormEvent, useMemo, useRef, useState } from "react";
import { Spinner } from "@/components/shared/motion-icons";
import { FormErrorSummary } from "@/components/shared/FormErrorSummary";
import {
  SegmentedField,
  type SegmentedOption,
} from "@/components/shared/Segmented";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  deleteHealthProfileAction,
  saveHealthProfileAction,
} from "@/features/meals/actions";
import {
  type ActivityLevel,
  computeTargetKcal,
  HEALTH_LIMITS,
  type HealthProfileRecord,
  type HealthSex,
  type TargetSource,
} from "@/features/meals/health";
import { parseQuantity } from "@/features/meals/logic";
import { FOCUS_RING_OFFSET } from "@/lib/active-style";
import { cn } from "@/lib/cn";
import { toLocalDate } from "@/lib/dates";
import { t } from "@/lib/i18n/vi";
import { notifyError, notifyInfo } from "@/lib/notify";
import { FeedbackSlot } from "@/components/shared/FeedbackSlot";

type Mode = TargetSource;
type Eligibility = "no" | "yes" | null;
type FieldKey =
  | "eligible"
  | "birthYear"
  | "sex"
  | "heightCm"
  | "weightKg"
  | "activityLevel"
  | "manualKcal";

const FIELD_IDS: Record<FieldKey, string> = {
  eligible: "health-eligible",
  birthYear: "health-birth-year",
  sex: "health-sex",
  heightCm: "health-height",
  weightKg: "health-weight",
  activityLevel: "health-activity",
  manualKcal: "health-manual-kcal",
};

const viNumber = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

function formatKcal(kcal: number, source: TargetSource): string {
  const formatted = viNumber.format(kcal);
  return t(
    source === "computed"
      ? "meals.health.kcalApprox"
      : "meals.health.kcalExact",
  ).replace("{n}", formatted);
}

function formatUpdatedDate(iso: string): string {
  const local = toLocalDate(new Date(iso));
  const [y, m, d] = local.split("-");
  return `${d}/${m}/${y}`;
}

function formatInitialDecimal(value: number | null | undefined): string {
  if (value === null || value === undefined) return "";
  return String(value).replace(".", ",");
}

const MODE_OPTIONS: readonly SegmentedOption<Mode>[] = [
  {
    value: "computed",
    label: t("meals.health.modeComputed"),
    icon: <Calculator aria-hidden="true" />,
  },
  {
    value: "manual",
    label: t("meals.health.modeManual"),
    icon: <PenLine aria-hidden="true" />,
  },
];

const SEX_OPTIONS: readonly SegmentedOption<HealthSex>[] = [
  {
    value: "female",
    label: t("meals.health.sexFemale"),
    icon: <UserRound aria-hidden="true" />,
  },
  {
    value: "male",
    label: t("meals.health.sexMale"),
    icon: <User aria-hidden="true" />,
  },
];

const ACTIVITY_OPTIONS: readonly SegmentedOption<ActivityLevel>[] = [
  {
    value: "sedentary",
    label: t("meals.health.activities.sedentary"),
    icon: <Armchair aria-hidden="true" />,
  },
  {
    value: "light",
    label: t("meals.health.activities.light"),
    icon: <Footprints aria-hidden="true" />,
  },
  {
    value: "moderate",
    label: t("meals.health.activities.moderate"),
    icon: <Bike aria-hidden="true" />,
  },
  {
    value: "very",
    label: t("meals.health.activities.very"),
    icon: <Activity aria-hidden="true" />,
  },
  {
    value: "extra",
    label: t("meals.health.activities.extra"),
    icon: <Flame aria-hidden="true" />,
  },
];

type Props = {
  initialProfile: HealthProfileRecord | null;
  /** Năm hiện tại theo giờ Việt Nam do máy chủ truyền để tránh lệch múi giờ. */
  currentYear: number;
};

/** Biểu mẫu hồ sơ sức khỏe và tính mức calo khuyến nghị một ngày. */
export function HealthProfileForm({ initialProfile, currentYear }: Props) {
  const [profile, setProfile] = useState<HealthProfileRecord | null>(
    initialProfile,
  );
  const [mode, setMode] = useState<Mode>(
    initialProfile?.targetSource ?? "computed",
  );
  // Không lưu câu trả lời loại trừ; mỗi lần mở trang người dùng tự xác nhận lại.
  const [eligible, setEligible] = useState<Eligibility>(null);
  const [birthYear, setBirthYear] = useState(
    initialProfile?.birthYear ? String(initialProfile.birthYear) : "",
  );
  const [sex, setSex] = useState<HealthSex | null>(initialProfile?.sex ?? null);
  const [heightCm, setHeightCm] = useState(
    formatInitialDecimal(initialProfile?.heightCm),
  );
  const [weightKg, setWeightKg] = useState(
    formatInitialDecimal(initialProfile?.weightKg),
  );
  const [activityLevel, setActivityLevel] = useState<ActivityLevel | null>(
    initialProfile?.activityLevel ?? null,
  );
  const [manualKcal, setManualKcal] = useState(
    initialProfile?.targetSource === "manual"
      ? String(initialProfile.targetKcal)
      : "",
  );

  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const busyRef = useRef(false);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const previewKcal = useMemo(() => {
    if (mode !== "computed" || eligible !== "no") return null;
    const yearTrim = birthYear.trim();
    if (!/^\d{4}$/.test(yearTrim)) return null;
    const yearNum = Number(yearTrim);
    const heightNum = parseQuantity(heightCm);
    const weightNum = parseQuantity(weightKg);
    if (!sex || !activityLevel) return null;
    return computeTargetKcal(
      {
        birthYear: yearNum,
        sex,
        heightCm: heightNum,
        weightKg: weightNum,
        activityLevel,
      },
      new Date(`${currentYear}-06-15T12:00:00Z`),
    );
  }, [
    mode,
    eligible,
    birthYear,
    sex,
    heightCm,
    weightKg,
    activityLevel,
    currentYear,
  ]);

  function clearFieldError(field: FieldKey) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setErrors({});
  }

  function validate():
    | { ok: true; payload: Record<string, unknown> }
    | { ok: false; nextErrors: Partial<Record<FieldKey, string>> } {
    const nextErrors: Partial<Record<FieldKey, string>> = {};

    if (mode === "manual") {
      const trimmed = manualKcal.trim();
      const parsed = /^\d+$/.test(trimmed) ? Number(trimmed) : Number.NaN;
      if (
        !Number.isInteger(parsed) ||
        parsed < HEALTH_LIMITS.minManualKcal ||
        parsed > HEALTH_LIMITS.maxManualKcal
      ) {
        nextErrors.manualKcal = t("meals.health.errors.manualKcal");
      }
      if (Object.keys(nextErrors).length > 0) {
        return { ok: false, nextErrors };
      }
      return { ok: true, payload: { mode: "manual", targetKcal: parsed } };
    }

    if (eligible !== "no") {
      nextErrors.eligible = t("meals.health.errors.eligible");
      return { ok: false, nextErrors };
    }

    const yearTrim = birthYear.trim();
    const yearNum = /^\d{4}$/.test(yearTrim) ? Number(yearTrim) : Number.NaN;
    if (!Number.isInteger(yearNum) || yearNum > currentYear) {
      nextErrors.birthYear = t("meals.health.errors.birthYear");
    } else {
      const age = currentYear - yearNum;
      if (age < HEALTH_LIMITS.minAge) {
        nextErrors.birthYear = t("meals.health.errors.under18");
      } else if (age > HEALTH_LIMITS.maxAge) {
        nextErrors.birthYear = t("meals.health.errors.birthYear");
      }
    }

    if (!sex) {
      nextErrors.sex = t("meals.health.errors.sex");
    }

    const heightNum = parseQuantity(heightCm);
    if (
      !Number.isFinite(heightNum) ||
      heightNum < HEALTH_LIMITS.minHeightCm ||
      heightNum > HEALTH_LIMITS.maxHeightCm
    ) {
      nextErrors.heightCm = t("meals.health.errors.height");
    }

    const weightNum = parseQuantity(weightKg);
    if (
      !Number.isFinite(weightNum) ||
      weightNum < HEALTH_LIMITS.minWeightKg ||
      weightNum > HEALTH_LIMITS.maxWeightKg
    ) {
      nextErrors.weightKg = t("meals.health.errors.weight");
    }

    if (!activityLevel) {
      nextErrors.activityLevel = t("meals.health.errors.activity");
    }

    if (Object.keys(nextErrors).length > 0) {
      return { ok: false, nextErrors };
    }

    return {
      ok: true,
      payload: {
        mode: "computed",
        eligible: "no",
        birthYear: yearNum,
        sex,
        heightCm: heightNum,
        weightKg: weightNum,
        activityLevel,
      },
    };
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busyRef.current) return;

    const checked = validate();
    if (!checked.ok) {
      setErrors(checked.nextErrors);
      queueMicrotask(() => errorSummaryRef.current?.focus());
      return;
    }

    busyRef.current = true;
    setSaving(true);
    setErrors({});
    try {
      const res = await saveHealthProfileAction(checked.payload);
      if (!res.ok) {
        notifyError(res.error.message || t("meals.health.toasts.saveFailed"));
        return;
      }
      setProfile(res.data);
      if (res.data.targetSource === "manual") {
        setBirthYear("");
        setSex(null);
        setHeightCm("");
        setWeightKg("");
        setActivityLevel(null);
        setManualKcal(String(res.data.targetKcal));
      } else {
        setBirthYear(res.data.birthYear ? String(res.data.birthYear) : "");
        setSex(res.data.sex);
        setHeightCm(formatInitialDecimal(res.data.heightCm));
        setWeightKg(formatInitialDecimal(res.data.weightKg));
        setActivityLevel(res.data.activityLevel);
      }
      notifyInfo(t("meals.health.toasts.saved"), { kind: "success" });
    } catch {
      notifyError(t("meals.health.toasts.saveFailed"));
    } finally {
      busyRef.current = false;
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (busyRef.current) return;
    busyRef.current = true;
    setDeleting(true);
    try {
      const res = await deleteHealthProfileAction();
      if (!res.ok) {
        notifyError(res.error.message || t("meals.health.toasts.deleteFailed"));
        return;
      }
      setProfile(null);
      setEligible(null);
      setBirthYear("");
      setSex(null);
      setHeightCm("");
      setWeightKg("");
      setActivityLevel(null);
      setManualKcal("");
      setErrors({});
      setConfirmDelete(false);
      notifyInfo(t("meals.health.toasts.deleted"), { kind: "deleted" });
    } catch {
      notifyError(t("meals.health.toasts.deleteFailed"));
    } finally {
      busyRef.current = false;
      setDeleting(false);
    }
  }

  const errorItems = (Object.keys(FIELD_IDS) as FieldKey[])
    .filter((key) => Boolean(errors[key]))
    .map((key) => ({ id: FIELD_IDS[key], message: errors[key] as string }));
  const showSave = mode === "manual" || eligible === "no";

  return (
    <div className="HealthProfileForm flex w-full flex-col gap-5">
      <header className="flex flex-col gap-1.5">
        <Link
          href="/meals"
          className={cn(
            "inline-flex min-h-control items-center gap-1 self-start rounded-control pr-2.5 text-[0.9375rem] font-medium text-ink-primary transition-colors hover:bg-surface-subtle",
            FOCUS_RING_OFFSET,
          )}
        >
          <ChevronLeft aria-hidden="true" className="size-5 shrink-0" />
          <span>{t("meals.backToList")}</span>
        </Link>
        <h1 className="text-[1.625rem] leading-[1.3] font-semibold tracking-[-0.01em] text-ink-primary">
          {t("meals.health.title")}
        </h1>
        <p className="text-meta text-ink-secondary">
          {t("meals.health.subtitle")}
        </p>
      </header>
      <FeedbackSlot />

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          {profile ? (
            <section
              aria-labelledby="health-saved-title"
              className="flex flex-col gap-3 rounded-card border border-hairline bg-card-green p-5 text-ink-primary"
            >
              <div className="flex items-center justify-between gap-2">
                <p
                  id="health-saved-title"
                  className="text-sm font-medium text-ink-green"
                >
                  {t("meals.health.savedLabel")}
                </p>
                <HeartPulse
                  aria-hidden="true"
                  className="size-6 shrink-0 text-ink-green"
                  strokeWidth={1.75}
                />
              </div>
              <p className="text-display wrap-anywhere tabular-nums text-ink-primary">
                {formatKcal(profile.targetKcal, profile.targetSource)}
              </p>
              <p className="border-t border-hairline pt-3 text-meta text-ink-secondary">
                {t("meals.health.savedMeta")
                  .replace(
                    "{source}",
                    t(
                      profile.targetSource === "computed"
                        ? "meals.health.modeComputed"
                        : "meals.health.modeManual",
                    ),
                  )
                  .replace("{date}", formatUpdatedDate(profile.updatedAt))}
              </p>
            </section>
          ) : (
            <section className="flex flex-col gap-2 rounded-card border border-dashed border-field bg-surface-subtle p-5">
              <span className="inline-flex size-10 items-center justify-center rounded-control bg-card-pink text-ink-pink">
                <HeartPulse
                  aria-hidden="true"
                  className="size-5"
                  strokeWidth={1.75}
                />
              </span>
              <h2 className="text-base font-semibold text-ink-primary">
                {t("meals.health.emptyTitle")}
              </h2>
              <p className="text-meta text-ink-secondary">
                {t("meals.health.emptyMessage")}
              </p>
            </section>
          )}
        </aside>

        <section className="flex flex-col gap-4 rounded-card border border-hairline bg-surface-base p-5 lg:col-span-8">
          <div className="sm:max-w-sm">
            <SegmentedField
              label={t("meals.health.modeLabel")}
              options={MODE_OPTIONS}
              value={mode}
              onChange={switchMode}
            />
          </div>

          {errorItems.length > 0 ? (
            <FormErrorSummary
              ref={errorSummaryRef}
              title={t("meals.health.errorSummaryTitle").replace(
                "{n}",
                String(errorItems.length),
              )}
              items={errorItems}
            />
          ) : null}

          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-4"
          >
            {mode === "computed" ? (
              <>
                <div className="rounded-control border border-hairline bg-surface-subtle p-4">
                  <fieldset
                    id={FIELD_IDS.eligible}
                    tabIndex={-1}
                    className="flex min-w-0 flex-col gap-2 border-0 p-0 outline-none"
                  >
                    <legend className="mb-1 text-[0.9375rem] font-semibold text-ink-primary">
                      {t("meals.health.eligibilityLegend")}
                    </legend>
                  <ul className="list-disc space-y-0.5 pl-5 text-sm text-ink-secondary">
                    <li>{t("meals.health.eligibilityItems.under18")}</li>
                    <li>
                      {t("meals.health.eligibilityItems.pregnantOrNursing")}
                    </li>
                    <li>
                      {t("meals.health.eligibilityItems.medicalCondition")}
                    </li>
                  </ul>
                  <RadioGroup
                    aria-label={t("meals.health.eligibilityLegend")}
                    value={eligible ?? ""}
                    onValueChange={(val) => {
                      setEligible(val as Eligibility);
                      clearFieldError("eligible");
                    }}
                    className="mt-1 flex flex-col gap-1 sm:flex-row sm:gap-5"
                  >
                    {(
                      [
                        { value: "no", label: t("meals.health.eligibilityNo") },
                        {
                          value: "yes",
                          label: t("meals.health.eligibilityYes"),
                        },
                      ] as const
                    ).map((item) => {
                      const selected = eligible === item.value;
                      const radioId = `health-eligible-${item.value}`;
                      return (
                        <div
                          key={item.value}
                          className="flex min-h-control items-center gap-2"
                        >
                          <RadioGroupItem
                            id={radioId}
                            value={item.value}
                            className="size-control rounded-full"
                          >
                            <span
                              aria-hidden="true"
                              className={cn(
                                "block size-[22px] rounded-full border",
                                selected
                                  ? "border-[7px] border-accent"
                                  : "border-field bg-surface-base",
                              )}
                            />
                          </RadioGroupItem>
                          <Label
                            htmlFor={radioId}
                            className="cursor-pointer py-2 text-[0.9375rem] font-normal text-ink-primary"
                          >
                            {item.label}
                          </Label>
                        </div>
                      );
                    })}
                  </RadioGroup>
                  {errors.eligible ? (
                    <p className="text-meta text-danger">{errors.eligible}</p>
                  ) : null}
                  </fieldset>
                </div>

                {eligible === null ? (
                  <p className="text-meta text-ink-secondary">
                    {profile
                      ? t("meals.health.eligibilityHintSaved")
                      : t("meals.health.eligibilityHintNew")}
                  </p>
                ) : null}

                {eligible === "yes" ? (
                  <div className="flex flex-col gap-3 rounded-control border border-hairline bg-surface-subtle p-4">
                    <p role="status" className="text-sm text-ink-primary">
                      {t("meals.health.excludedNotice")}
                    </p>
                    <Button
                      type="button"
                      variant="outline"
                      className="w-full cursor-pointer sm:w-auto sm:self-start"
                      onClick={() => switchMode("manual")}
                    >
                      {t("meals.health.switchToManual")}
                    </Button>
                  </div>
                ) : null}

                {eligible === "no" ? (
                  <>
                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor={FIELD_IDS.birthYear}>
                          {t("meals.health.birthYear")}
                        </Label>
                        <Input
                          id={FIELD_IDS.birthYear}
                          inputMode="numeric"
                          autoComplete="bday-year"
                          value={birthYear}
                          aria-invalid={Boolean(errors.birthYear) || undefined}
                          aria-describedby={
                            errors.birthYear
                              ? `${FIELD_IDS.birthYear}-err`
                              : undefined
                          }
                          className={cn(errors.birthYear && "border-danger")}
                          onChange={(e) => {
                            setBirthYear(e.target.value);
                            clearFieldError("birthYear");
                          }}
                        />
                        {errors.birthYear ? (
                          <p
                            id={`${FIELD_IDS.birthYear}-err`}
                            className="text-meta text-danger"
                          >
                            {errors.birthYear}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label>{t("meals.health.sex")}</Label>
                        <SegmentedField
                          id={FIELD_IDS.sex}
                          label={t("meals.health.sex")}
                          options={SEX_OPTIONS}
                          value={sex}
                          invalid={Boolean(errors.sex)}
                          describedBy={
                            errors.sex
                              ? `${FIELD_IDS.sex}-err`
                              : `${FIELD_IDS.sex}-hint`
                          }
                          onChange={(val) => {
                            setSex(val);
                            clearFieldError("sex");
                          }}
                        />
                        <p
                          id={`${FIELD_IDS.sex}-hint`}
                          className="text-meta text-ink-secondary"
                        >
                          {t("meals.health.sexHint")}
                        </p>
                        {errors.sex ? (
                          <p
                            id={`${FIELD_IDS.sex}-err`}
                            className="text-meta text-danger"
                          >
                            {errors.sex}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor={FIELD_IDS.heightCm}>
                          {t("meals.health.heightCm")}
                        </Label>
                        <Input
                          id={FIELD_IDS.heightCm}
                          inputMode="decimal"
                          value={heightCm}
                          aria-invalid={Boolean(errors.heightCm) || undefined}
                          aria-describedby={
                            errors.heightCm
                              ? `${FIELD_IDS.heightCm}-err`
                              : undefined
                          }
                          className={cn(errors.heightCm && "border-danger")}
                          onChange={(e) => {
                            setHeightCm(e.target.value);
                            clearFieldError("heightCm");
                          }}
                        />
                        {errors.heightCm ? (
                          <p
                            id={`${FIELD_IDS.heightCm}-err`}
                            className="text-meta text-danger"
                          >
                            {errors.heightCm}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor={FIELD_IDS.weightKg}>
                          {t("meals.health.weightKg")}
                        </Label>
                        <Input
                          id={FIELD_IDS.weightKg}
                          inputMode="decimal"
                          value={weightKg}
                          aria-invalid={Boolean(errors.weightKg) || undefined}
                          aria-describedby={
                            errors.weightKg
                              ? `${FIELD_IDS.weightKg}-err`
                              : undefined
                          }
                          className={cn(errors.weightKg && "border-danger")}
                          onChange={(e) => {
                            setWeightKg(e.target.value);
                            clearFieldError("weightKg");
                          }}
                        />
                        {errors.weightKg ? (
                          <p
                            id={`${FIELD_IDS.weightKg}-err`}
                            className="text-meta text-danger"
                          >
                            {errors.weightKg}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <Label>{t("meals.health.activityLevel")}</Label>
                      <SegmentedField
                        id={FIELD_IDS.activityLevel}
                        label={t("meals.health.activityLevel")}
                        placeholder={t("meals.health.activityPlaceholder")}
                        options={ACTIVITY_OPTIONS}
                        value={activityLevel}
                        invalid={Boolean(errors.activityLevel)}
                        describedBy={
                          errors.activityLevel
                            ? `${FIELD_IDS.activityLevel}-err`
                            : undefined
                        }
                        onChange={(val) => {
                          setActivityLevel(val);
                          clearFieldError("activityLevel");
                        }}
                      />
                      {errors.activityLevel ? (
                        <p
                          id={`${FIELD_IDS.activityLevel}-err`}
                          className="text-meta text-danger"
                        >
                          {errors.activityLevel}
                        </p>
                      ) : null}
                    </div>

                    {previewKcal !== null ? (
                      <section
                        aria-live="polite"
                        className="flex flex-col gap-1.5 rounded-control border border-hairline bg-card-green p-4 text-ink-primary"
                      >
                        <div className="flex flex-wrap items-baseline justify-between gap-2">
                          <p className="text-sm font-medium text-ink-green">
                            {t("meals.health.previewLabel")}
                          </p>
                          <p className="text-number wrap-anywhere tabular-nums text-ink-green">
                            {formatKcal(previewKcal, "computed")}
                          </p>
                        </div>
                        <p className="text-meta text-ink-secondary">
                          {t("meals.health.disclaimer")}
                        </p>
                      </section>
                    ) : null}
                  </>
                ) : null}
              </>
            ) : (
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={FIELD_IDS.manualKcal}>
                  {t("meals.health.manualKcal")}
                </Label>
                <Input
                  id={FIELD_IDS.manualKcal}
                  inputMode="numeric"
                  value={manualKcal}
                  aria-invalid={Boolean(errors.manualKcal) || undefined}
                  aria-describedby={
                    errors.manualKcal
                      ? `${FIELD_IDS.manualKcal}-err ${FIELD_IDS.manualKcal}-hint`
                      : `${FIELD_IDS.manualKcal}-hint`
                  }
                  className={cn(
                    "sm:max-w-xs",
                    errors.manualKcal && "border-danger",
                  )}
                  onChange={(e) => {
                    setManualKcal(e.target.value);
                    clearFieldError("manualKcal");
                  }}
                />
                <p
                  id={`${FIELD_IDS.manualKcal}-hint`}
                  className="text-meta text-ink-secondary"
                >
                  {t("meals.health.manualHint")}
                </p>
                {errors.manualKcal ? (
                  <p
                    id={`${FIELD_IDS.manualKcal}-err`}
                    className="text-meta text-danger"
                  >
                    {errors.manualKcal}
                  </p>
                ) : null}
              </div>
            )}

            {showSave || profile ? (
              <div className="flex flex-col-reverse gap-2.5 border-t border-hairline pt-4 sm:flex-row sm:items-center sm:justify-between">
                {profile ? (
                  <Button
                    type="button"
                    variant="outline"
                    requiresOnline
                    disabled={deleting}
                    onClick={() => setConfirmDelete(true)}
                    className="w-full cursor-pointer border-danger/40 text-danger hover:bg-card-pink sm:w-auto"
                  >
                    <Trash2 aria-hidden="true" className="size-4" />
                    <span>{t("meals.health.delete")}</span>
                  </Button>
                ) : (
                  <span className="hidden sm:block" />
                )}

                {showSave ? (
                  <Button
                    aria-busy={saving}
                    type="submit"
                    requiresOnline
                    disabled={saving}
                    className="w-full cursor-pointer sm:w-auto sm:min-w-40"
                  >
                    {saving ? <Spinner size={16} /> : null}
                    <span>
                      {saving
                        ? t("meals.health.saving")
                        : t("meals.health.save")}
                    </span>
                  </Button>
                ) : null}
              </div>
            ) : null}
          </form>
        </section>
      </div>

      <Dialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <DialogContent>
          <DialogTitle>{t("meals.health.deleteConfirmTitle")}</DialogTitle>
          <DialogDescription>
            {t("meals.health.deleteConfirmText")}
          </DialogDescription>
          <div className="mt-2 flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1 cursor-pointer"
              disabled={deleting}
              onClick={() => setConfirmDelete(false)}
            >
              {t("meals.health.deleteKeep")}
            </Button>
            <Button
              type="button"
              variant="danger"
              className="flex-1 cursor-pointer"
              disabled={deleting}
              onClick={handleDelete}
            >
              {deleting
                ? t("meals.health.deleting")
                : t("meals.health.deleteConfirm")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
