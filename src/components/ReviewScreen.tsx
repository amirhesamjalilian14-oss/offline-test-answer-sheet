import { toFa } from "../scripts/core";
import type { ExamRecord } from "../scripts/storage";

export function ReviewScreen({
  session,
  onCompare,
  onBack,
}: {
  session: ExamRecord;
  onCompare: () => void;
  onBack: () => void;
}) {
  const answered = session.questions.filter(
    (q) => session.initial[q] !== null && session.initial[q] !== undefined
  ).length;

  return (
    <div className="screen mx-auto w-full max-w-[560px] pb-40">
      <div className="stickybar px-4 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <h1 className="text-[21px] font-black">مرور پاسخ‌ها</h1>
          <span className="num text-[13px] font-bold text-[#6B6B63]">
            {toFa(answered)} از {toFa(session.questions.length)} پاسخ داده‌شده
          </span>
        </div>
        <div className="mt-2 flex items-center gap-3">
          <span className="num shrink-0 text-[12px] font-bold text-[#6B6B63]">
            {toFa(session.start)}–{toFa(session.end)}
          </span>
          <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E7E5DF]">
            <span
              className="block h-full rounded-full bg-[#2563EB] transition-all duration-300"
              style={{ width: `${(answered / Math.max(1, session.questions.length)) * 100}%` }}
            />
          </span>
        </div>
      </div>

      <div className="px-4 pt-3">
        <div className="sheet rounded-2xl px-4 py-2">
          {session.questions.map((q) => {
            const a = session.initial[q];
            const has = a !== null && a !== undefined;
            return (
              <div className="qrow" key={q}>
                <span className="qnum num">{toFa(q)}</span>
                <span className="qcolon">:</span>
                <span className="leader" aria-hidden="true" />
                <span className="text-[14px] font-bold text-[#6B6B63]">پاسخ شما:</span>
                {has ? (
                  <span className="num inline-flex h-9 min-w-[44px] items-center justify-center rounded-full border-2 border-[#93C5FD] bg-[#EFF6FF] px-3 text-[16px] font-black text-[#12141A]">
                    {toFa(a)}
                  </span>
                ) : (
                  <span className="inline-flex h-9 items-center rounded-full border-2 border-dashed border-[#E7E5DF] bg-[#FAFAF7] px-3 text-[13.5px] font-bold text-[#6B6B63]">
                    بی‌جواب
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E7E5DF] bg-[#FAFAF7]/95 px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3 backdrop-blur">
        <div className="mx-auto flex max-w-[560px] flex-col gap-2.5">
          <button type="button" className="btn btn-primary w-full" onClick={onCompare}>
            مقایسه با پاسخ‌نامه
          </button>
          <button type="button" className="btn btn-ghost w-full" onClick={onBack}>
            بازگشت به پاسخ‌برگ
          </button>
        </div>
      </div>
    </div>
  );
}
