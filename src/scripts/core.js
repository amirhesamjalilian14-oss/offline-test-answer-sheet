/**
 * منطق خالص پاسخ‌برگ تستی — بدون وابستگی به DOM یا IndexedDB
 * تا با Node هم قابل آزمایش باشد (scripts/run-tests.mjs)
 */

export const OPTION_COUNT = [1, 2, 3, 4];

/** تبدیل هر عدد یا رشته‌ای به ارقام فارسی */
export function toFa(value) {
  if (value === null || value === undefined || value === "") return "";
  const digits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(value).replace(/[0-9]/g, (d) => digits[+d]);
}

/** تبدیل ارقام فارسی/عربی ورودی به عدد صحیح (یا null) */
export function toEn(value) {
  if (value === null || value === undefined) return null;
  const s = String(value)
    .trim()
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[٬,\s]/g, "");
  if (s === "") return null;
  if (!/^\d+$/.test(s)) return NaN;
  return parseInt(s, 10);
}

/** اعتبارسنجی یک شماره سؤال */
export function validateQuestionNumber(raw, label) {
  if (raw === null || raw === undefined || String(raw).trim() === "") {
    return { ok: false, error: `«${label}» را وارد کنید؛ فیلد نمی‌تواند خالی باشد.` };
  }
  const n = toEn(raw);
  if (n === null || Number.isNaN(n)) {
    return { ok: false, error: `«${label}» باید یک عدد صحیح مثبت باشد.` };
  }
  if (n <= 0) {
    return { ok: false, error: `«${label}» باید بزرگ‌تر از صفر باشد.` };
  }
  return { ok: true, value: n };
}

/** اعتبارسنجی بازه سؤالات */
export function validateRange(startRaw, endRaw) {
  const s = validateQuestionNumber(startRaw, "شماره سؤال شروع");
  if (!s.ok) return s;
  const e = validateQuestionNumber(endRaw, "شماره آخرین سؤال");
  if (!e.ok) return e;
  if (s.value > e.value) {
    return {
      ok: false,
      error: "شماره سؤال شروع نباید از شماره سؤال آخر بیشتر باشد.",
    };
  }
  return { ok: true, start: s.value, end: e.value, count: e.value - s.value + 1 };
}

/** ساخت فهرست شماره سؤال‌های بازه — دقیقاً مطابق ورودی کاربر */
export function buildQuestions(start, end) {
  const out = [];
  for (let i = start; i <= end; i += 1) out.push(i);
  return out;
}

/**
 * وضعیت نهایی یک سؤال در مرحله مقایسه
 * @returns {'correct'|'wrong'|'unanswered'|'unchecked'}
 */
export function statusOf(initial, key) {
  if (key === null || key === undefined) return "unchecked";
  if (initial === null || initial === undefined) return "unanswered";
  return initial === key ? "correct" : "wrong";
}

export const STATUS_FA = {
  correct: "درست",
  wrong: "غلط",
  unanswered: "بی‌پاسخ",
  unchecked: "بررسی‌نشده",
};

/**
 * رنگ هر گزینه در مرحله مقایسه
 * @returns {'normal'|'selected'|'key'|'wrong'}
 */
export function optionState(initial, key, option) {
  if (key === null || key === undefined) {
    return initial === option ? "selected" : "normal";
  }
  if (key === option) return "key";
  if (initial === option) return "wrong";
  if (initial === null || initial === undefined) return "wrong"; // سؤال بی‌پاسخ: بقیه قرمز
  return "normal";
}

/** محاسبه آمار نهایی — تقسیم بر صفر محافظت شده، درصد تا یک رقم اعشار */
export function computeStats(questions, initial, key) {
  const list = Array.isArray(questions) ? questions : [];
  const total = list.length;
  const stats = { total, correct: 0, wrong: 0, unanswered: 0, unchecked: 0, percent: 0 };
  for (const q of list) {
    stats[statusOf(initial?.[q], key?.[q])] += 1;
  }
  stats.percent = total > 0 ? Math.round((stats.correct / total) * 1000) / 10 : 0;
  return stats;
}

/** آیا هنوز سؤالی پاسخ صحیح ندارد؟ */
export function hasUnchecked(questions, key) {
  return (questions || []).some((q) => key?.[q] === null || key?.[q] === undefined);
}

/** تعداد پاسخ‌های ثبت‌شده در مرحله اولیه */
export function answeredCount(questions, initial) {
  return (questions || []).filter((q) => initial?.[q] !== null && initial?.[q] !== undefined).length;
}

/** قالب تاریخ و ساعت فارسی برای سابقه‌ها */
export function formatDateTime(ts) {
  try {
    const d = new Date(ts);
    const date = new Intl.DateTimeFormat("fa-IR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(d);
    const time = new Intl.DateTimeFormat("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
    return `${date} — ساعت ${time}`;
  } catch {
    return "";
  }
}
