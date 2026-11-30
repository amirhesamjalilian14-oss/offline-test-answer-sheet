import emptyImg from "@/assets/images/empty-history.jpg";
import { STATUS_FA, computeStats, formatDateTime, toFa } from "../scripts/core";
import type { ExamRecord } from "../scripts/storage";

function percentLabel(p: number) {
  return `٪${toFa(p.toFixed(1))}`;
}

export function HistoryList({
  items,
  onOpen,
  onBack,
}: {
  items: ExamRecord[];
  onOpen: (rec: ExamRecord) => void;
  onBack: () => void;
}) {
  return (
    <div className="screen mx-auto w-full max-w-[560px] px-4 pb-10 pt-[calc(env(safe-area-inset-top)+16px)]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn btn-ghost min-h-[42px]! px-3!"
          onClick={onBack}
          aria-label="بازگشت"
        >
          →
        </button>
        <h1 className="text-[23px] font-black">سابقه‌ها</h1>
        <span className="num mr-auto text-[13px] font-bold text-[#6B6B63]">
          {toFa(items.length)} آزمون ثبت‌شده
        </span>
      </div>

      {items.length === 0 ? (
        <div className="sheet mt-5 overflow-hidden rounded-2xl">
          <img
            src={emptyImg}
            alt="برگه تست خالی روی میز"
            className="h-44 w-full object-cover object-center"
            loading="lazy"
          />
          <div className="p-5 text-center">
            <h2 className="text-[17px] font-black">هنوز سابقه‌ای ثبت نشده است</h2>
            <p className="mt-1.5 text-[14px] leading-7 text-[#6B6B63]">
              پس از پایان اولین آزمون، نتایج کامل همان‌جا ذخیره می‌شود و همیشه در دسترس خواهد بود.
            </p>
            <button type="button" className="btn btn-primary mt-4 w-full" onClick={onBack}>
              شروع آزمون
            </button>
          </div>
        </div>
      ) : (
        <ul className="mt-4 flex flex-col gap-3">
          {items.map((rec) => {
            const s = computeStats(rec.questions, rec.initial, rec.key);
            return (
              <li key={rec.id}>
                <button
                  type="button"
                  onClick={() => onOpen(rec)}
                  className="sheet w-full rounded-2xl p-4 text-right transition-transform active:scale-[0.99]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-[14.5px] font-black">
                        {formatDateTime(rec.finishedAt ?? rec.updatedAt)}
                      </p>
                      <p className="num mt-0.5 text-[13px] text-[#6B6B63]">
                        سؤال {toFa(rec.start)} تا {toFa(rec.end)} — {toFa(s.total)} سؤال
                      </p>
                    </div>
                    <div className="shrink-0 rounded-xl border-2 border-[#BFDBFE] bg-[#EFF6FF] px-3 py-1.5 text-center">
                      <span className="num block text-[19px] font-black leading-6 text-[#1E3A8A]">
                        {percentLabel(s.percent)}
                      </span>
                      <span className="block text-[10.5px] font-bold text-[#31548f]">درست</span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-[#DCFCE7] px-2.5 py-1 text-[12.5px] font-bold text-[#15803D]">
                      درست <span className="num font-black">{toFa(s.correct)}</span>
                    </span>
                    <span className="rounded-full bg-[#FEE2E2] px-2.5 py-1 text-[12.5px] font-bold text-[#B91C1C]">
                      غلط <span className="num font-black">{toFa(s.wrong)}</span>
                    </span>
                    <span className="rounded-full bg-[#F4F4F1] px-2.5 py-1 text-[12.5px] font-bold text-[#4a4a44]">
                      بی‌پاسخ <span className="num font-black">{toFa(s.unanswered)}</span>
                    </span>
                    <span className="rounded-full bg-[#FEF3C7] px-2.5 py-1 text-[12.5px] font-bold text-[#B45309]">
                      بررسی‌نشده <span className="num font-black">{toFa(s.unchecked)}</span>
                    </span>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function HistoryDetail({
  rec,
  onBack,
  onDelete,
}: {
  rec: ExamRecord;
  onBack: () => void;
  onDelete: (id: string) => void;
}) {
  const s = computeStats(rec.questions, rec.initial, rec.key);
  const tiles = [
    { label: "کل سؤالات", value: s.total, cls: "text-[#12141A]" },
    { label: "درست", value: s.correct, cls: "text-[#15803D]" },
    { label: "غلط", value: s.wrong, cls: "text-[#B91C1C]" },
    { label: "بی‌پاسخ", value: s.unanswered, cls: "text-[#4a4a44]" },
    { label: "بررسی‌نشده", value: s.unchecked, cls: "text-[#B45309]" },
  ];

  return (
    <div className="screen mx-auto w-full max-w-[560px] px-4 pb-12 pt-[calc(env(safe-area-inset-top)+16px)]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn btn-ghost min-h-[42px]! px-3!"
          onClick={onBack}
          aria-label="بازگشت"
        >
          →
        </button>
        <h1 className="text-[23px] font-black">جزئیات سابقه</h1>
      </div>

      <p className="mt-3 text-[14px] font-bold text-[#6B6B63]">
        {formatDateTime(rec.finishedAt ?? rec.updatedAt)}
      </p>
      <p className="num text-[13.5px] text-[#6B6B63]">
        بازه سؤالات: {toFa(rec.start)} تا {toFa(rec.end)} — {toFa(s.total)} سؤال
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {tiles.map((t) => (
          <div key={t.label} className="sheet rounded-xl px-3 py-3 text-center">
            <span className={`num block text-[26px] font-black leading-8 ${t.cls}`}>{toFa(t.value)}</span>
            <span className="block text-[12.5px] font-bold text-[#6B6B63]">{t.label}</span>
          </div>
        ))}
        <div className="rounded-xl border-2 border-[#BFDBFE] bg-[#EFF6FF] px-3 py-3 text-center">
          <span className="num block text-[26px] font-black leading-8 text-[#1E3A8A]">
            {percentLabel(s.percent)}
          </span>
          <span className="block text-[12.5px] font-bold text-[#31548f]">درصد پاسخ درست</span>
        </div>
      </div>

      <p className="mt-3 rounded-xl border border-[#E7E5DF] bg-[#FAFAF7] px-3 py-2 text-[12.5px] leading-6 text-[#6B6B63]">
        درصد پاسخ درست = درست ÷ کل سؤالات × ۱۰۰ (سؤالات بررسی‌نشده نه درست و نه غلط شمرده می‌شوند).
      </p>

      <div className="sheet mt-4 rounded-2xl px-4 py-2">
        {rec.questions.map((q) => {
          const a = rec.initial[q];
          const k = rec.key[q];
          const status = k === null || k === undefined ? "unchecked" : a === null || a === undefined ? "unanswered" : a === k ? "correct" : "wrong";
          const tone =
            status === "correct"
              ? "bg-[#DCFCE7] text-[#15803D]"
              : status === "wrong"
                ? "bg-[#FEE2E2] text-[#B91C1C]"
                : status === "unanswered"
                  ? "bg-[#F4F4F1] text-[#4a4a44]"
                  : "bg-[#FEF3C7] text-[#B45309]";
          return (
            <div className="qrow" key={q}>
              <span className="qnum num">{toFa(q)}</span>
              <span className="qcolon">:</span>
              <span className="leader" aria-hidden="true" />
              <span className="flex shrink-0 flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-[13px] font-bold text-[#6B6B63]">
                  شما:
                  <span className="num mr-1 text-[15px] font-black text-[#12141A]">
                    {a === null || a === undefined ? "بی‌جواب" : toFa(a)}
                  </span>
                </span>
                <span className="text-[13px] font-bold text-[#6B6B63]">
                  کلید:
                  <span className="num mr-1 text-[15px] font-black text-[#12141A]">
                    {k === null || k === undefined ? "—" : toFa(k)}
                  </span>
                </span>
                <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-black ${tone}`}>
                  {STATUS_FA[status]}
                </span>
              </span>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className="btn btn-danger mt-5 w-full"
        onClick={() => onDelete(rec.id)}
      >
        حذف این سابقه
      </button>
    </div>
  );
}
