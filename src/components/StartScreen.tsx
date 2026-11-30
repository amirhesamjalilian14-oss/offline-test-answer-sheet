import { toFa, validateRange } from "../scripts/core";
import type { ExamRecord } from "../scripts/storage";
import { Logo } from "./ui";

export function StartScreen({
  startVal,
  endVal,
  setStartVal,
  setEndVal,
  error,
  session,
  onStart,
  onContinue,
  onHistory,
}: {
  startVal: string;
  endVal: string;
  setStartVal: (v: string) => void;
  setEndVal: (v: string) => void;
  error: string;
  session: ExamRecord | null;
  onStart: () => void;
  onContinue: () => void;
  onHistory: () => void;
}) {
  const preview = validateRange(startVal, endVal);

  return (
    <div className="screen mx-auto w-full max-w-[560px] px-4 pb-10 pt-[calc(env(safe-area-inset-top)+20px)]">
      <header className="flex items-start gap-3">
        <Logo size={48} />
        <div className="min-w-0">
          <h1 className="text-[30px] font-black leading-[1.25] tracking-tight">پاسخ‌برگ تستی</h1>
          <p className="text-[14px] leading-6 text-[#6B6B63]">
            برگه پاسخ چهارگزینه‌ای — کاملاً آفلاین و بدون اینترنت
          </p>
        </div>
      </header>

      {/* نوار عنوان فرم، الهام‌گرفته از سربرگ فرم‌های چاپی */}
      <div className="mt-5 flex items-center gap-3 border-y-2 border-[#12141A] py-1.5">
        <span className="text-[11px] font-black tracking-[0.18em] text-[#12141A]">OMR / ANSWER SHEET</span>
        <span className="h-3 w-px bg-[#E7E5DF]" />
        <span className="num text-[11px] font-bold text-[#6B6B63]">فرم شماره ۰۱</span>
        <span className="mr-auto h-2.5 w-2.5 bg-[#12141A]" aria-hidden="true" />
      </div>

      {session && (
        <button
          type="button"
          onClick={onContinue}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl border-2 border-[#93C5FD] bg-[#EFF6FF] px-4 py-3.5 text-right transition-colors hover:bg-[#DBEAFE]"
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-[18px] font-black text-white">
            ↺
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-black text-[#1E3A8A]">ادامه آزمون قبلی</span>
            <span className="num block text-[13px] text-[#31548f]">
              سؤال {toFa(session.start)} تا {toFa(session.end)} —{" "}
              {session.stage === "answering"
                ? "در حال پاسخ‌گیری"
                : session.stage === "review"
                  ? "مرور پاسخ‌ها"
                  : "در حال مقایسه"}
            </span>
          </span>
        </button>
      )}

      <section className="sheet mt-4 rounded-2xl p-4 sm:p-5">
        <h2 className="text-[15px] font-black text-[#12141A]">محدوده سؤالات آزمون</h2>
        <div className="mt-3 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-[#6B6B63]">شماره سؤال شروع</span>
            <input
              className="field"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={startVal}
              onChange={(e) => setStartVal(e.target.value)}
              placeholder="۱۲۴"
              aria-invalid={!!error}
              aria-label="شماره سؤال شروع"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-[13px] font-bold text-[#6B6B63]">شماره آخرین سؤال</span>
            <input
              className="field"
              type="text"
              inputMode="numeric"
              dir="ltr"
              value={endVal}
              onChange={(e) => setEndVal(e.target.value)}
              placeholder="۱۵۰"
              aria-invalid={!!error}
              aria-label="شماره آخرین سؤال"
            />
          </label>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-dashed border-[#E7E5DF] bg-[#FAFAF7] px-3 py-2.5">
          <span className="text-[13px] font-bold text-[#6B6B63]">تعداد سؤال‌های این آزمون</span>
          <span className="num text-[19px] font-black text-[#2563EB]">
            {preview.ok ? `${toFa(preview.count)} سؤال` : "—"}
          </span>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-xl border-2 border-[#FECACA] bg-[#FEE2E2] px-3 py-2.5 text-[14px] font-bold leading-6 text-[#B91C1C]"
          >
            {error}
          </p>
        )}

        <div className="mt-4 flex flex-col gap-2.5">
          <button type="button" className="btn btn-primary w-full" onClick={onStart}>
            شروع آزمون
          </button>
          <button type="button" className="btn btn-ghost w-full" onClick={onHistory}>
            مشاهده سابقه‌ها
          </button>
        </div>
      </section>

      <p className="mt-5 text-center text-[12.5px] leading-6 text-[#6B6B63]">
        پاسخ‌ها به‌صورت خودکار روی همین دستگاه ذخیره می‌شوند؛ با بستن برنامه یا خاموش شدن گوشی از بین نمی‌روند.
      </p>
    </div>
  );
}
