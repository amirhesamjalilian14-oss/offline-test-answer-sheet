import { toFa } from "../scripts/core";

export function OmStrip() {
  return <div className="omr-strip" aria-hidden="true" />;
}

/** لوگوی برنامه: ستون حباب‌های فرم OMR */
export function Logo({ size = 44 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" role="presentation">
      <rect x="1" y="1" width="46" height="46" rx="12" fill="#FFFFFF" stroke="#E7E5DF" />
      <rect x="11" y="9" width="26" height="8" rx="4" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2" />
      <rect x="11" y="20" width="26" height="8" rx="4" fill="#16A34A" />
      <rect x="11" y="31" width="26" height="8" rx="4" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2" />
      <rect x="5" y="20" width="3" height="8" fill="#12141A" />
    </svg>
  );
}

export function Capsule({
  n,
  state = "normal",
  onClick,
  disabled,
}: {
  n: number;
  state?: "normal" | "selected" | "key" | "wrong";
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      className="capsule num"
      data-state={state}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={state === "selected" || state === "key"}
      aria-label={`گزینه ${toFa(n)}`}
    >
      {toFa(n)}
    </button>
  );
}

export interface DialogSpec {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel?: () => void;
}

export function Dialog({ spec, onClose }: { spec: DialogSpec; onClose: () => void }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
      role="dialog"
      aria-modal="true"
      aria-label={spec.title}
    >
      <div className="absolute inset-0 bg-[#12141A]/45" onClick={onClose} />
      <div className="pop relative w-full max-w-sm rounded-2xl border border-[#E7E5DF] bg-white p-5 shadow-2xl">
        <h2 className="text-[19px] font-black leading-8">{spec.title}</h2>
        <p className="mt-2 text-[15px] leading-7 text-[#4a4a44]">{spec.message}</p>
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            className={`btn ${spec.danger ? "btn-danger" : "btn-primary"} w-full`}
            onClick={() => {
              spec.onConfirm();
              onClose();
            }}
          >
            {spec.confirmLabel}
          </button>
          {spec.cancelLabel && (
            <button
              type="button"
              className="btn btn-ghost w-full"
              onClick={() => {
                spec.onCancel?.();
                onClose();
              }}
            >
              {spec.cancelLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function CountChip({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "ok" | "bad" | "muted" | "warn" | "blue";
}) {
  const tones: Record<string, string> = {
    ok: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]",
    bad: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]",
    muted: "bg-[#F4F4F1] text-[#4a4a44] border-[#E7E5DF]",
    warn: "bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]",
    blue: "bg-[#EFF6FF] text-[#1E3A8A] border-[#BFDBFE]",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-bold ${tones[tone]}`}
    >
      <span className="num font-black">{toFa(value)}</span>
      <span>{label}</span>
    </span>
  );
}
