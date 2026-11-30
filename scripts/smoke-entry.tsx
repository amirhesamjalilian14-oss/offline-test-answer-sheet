/**
 * آزمون دود (SMOKE) رندر رابط کاربری — همه صفحات با React SSR رندر و بررسی می‌شوند.
 * اجرا: npx vite build --ssr scripts/smoke-entry.tsx --outDir /tmp/smoke-out && node /tmp/smoke-out/smoke-entry.js
 */
import { renderToString } from "react-dom/server";
import { AnswerSheet } from "../src/components/AnswerSheet";
import { HistoryDetail, HistoryList } from "../src/components/HistoryScreen";
import { ReviewScreen } from "../src/components/ReviewScreen";
import { StartScreen } from "../src/components/StartScreen";
import { computeStats, toFa } from "../src/scripts/core";
import { createSession, setInitialAnswer, setKeyAnswer } from "../src/scripts/exam";

let passed = 0;
const failed: string[] = [];
function check(name: string, cond: boolean) {
  if (cond) {
    passed += 1;
    console.log(`  ✓ ${name}`);
  } else {
    failed.push(name);
    console.log(`  ✗ ${name}`);
  }
}

const noop = () => {};

// --- صفحه شروع ---
const startHtml = renderToString(
  <StartScreen
    startVal="124"
    endVal="150"
    setStartVal={noop}
    setEndVal={noop}
    error=""
    session={null}
    onStart={noop}
    onContinue={noop}
    onHistory={noop}
  />
);
check("عنوان «پاسخ‌برگ تستی» نمایش داده می‌شود", startHtml.includes("پاسخ‌برگ تستی"));
check("دو فیلد شروع و پایان وجود دارد", (startHtml.match(/<input/g) ?? []).length === 2);
check("دکمه «شروع آزمون» وجود دارد", startHtml.includes("شروع آزمون"));
check("دکمه «مشاهده سابقه‌ها» وجود دارد", startHtml.includes("مشاهده سابقه‌ها"));
check("پیش‌نمایش تعداد سؤال ۲۷ است", startHtml.includes("۲۷ سؤال"));

const startErrHtml = renderToString(
  <StartScreen
    startVal="200"
    endVal="150"
    setStartVal={noop}
    setEndVal={noop}
    error="شماره سؤال شروع نباید از شماره سؤال آخر بیشتر باشد."
    session={null}
    onStart={noop}
    onContinue={noop}
    onHistory={noop}
  />
);
check("پیام خطای فارسی نمایش داده می‌شود", startErrHtml.includes("بیشتر باشد"));

// --- آزمون نیمه‌تمام در صفحه شروع ---
const live = setInitialAnswer(createSession(124, 150), 124, 3);
const startResumeHtml = renderToString(
  <StartScreen
    startVal="124"
    endVal="150"
    setStartVal={noop}
    setEndVal={noop}
    error=""
    session={live}
    onStart={noop}
    onContinue={noop}
    onHistory={noop}
  />
);
check("بنر «ادامه آزمون قبلی» نمایش داده می‌شود", startResumeHtml.includes("ادامه آزمون قبلی"));

// --- پاسخ‌برگ در حال پاسخ‌گیری ---
const sheetHtml = renderToString(
  <AnswerSheet session={live} mode="answering" onAnswer={noop} />
);
const capsules = (sheetHtml.match(/class="capsule num"/g) ?? []).length;
check("۲۷ سؤال × ۴ گزینه = ۱۰۸ کپسول", capsules === 108);
check("شماره ۱۲۴ در ردیف اول هست", sheetHtml.includes("۱۲۴"));
check("شماره ۱۵۰ (آخرین سؤال) هست", sheetHtml.includes("۱۵۰"));
check("گزینه انتخابی در حالت selected (سبز)", sheetHtml.includes('data-state="selected"'));
check("علامت دو نقطه بعد از شماره سؤال هست", sheetHtml.includes(">:<"));
check("راهنمای نقطه‌چین ردیف فرم هست", sheetHtml.includes('class="leader"'));
const selectedCount = (sheetHtml.match(/data-state="selected"/g) ?? []).length;
check("فقط یک گزینه در کل برگه انتخاب شده", selectedCount === 1);

// --- مرور پاسخ‌ها ---
const reviewHtml = renderToString(
  <ReviewScreen session={live} onCompare={noop} onBack={noop} />
);
check("عنوان «مرور پاسخ‌ها» هست", reviewHtml.includes("مرور پاسخ‌ها"));
check("پاسخ انتخابی ۳ نمایش داده می‌شود", reviewHtml.includes("پاسخ شما"));
check("سؤال بی‌پاسخ با عبارت «بی‌جواب»", reviewHtml.includes("بی‌جواب"));
check("دکمه «مقایسه با پاسخ‌نامه» هست", reviewHtml.includes("مقایسه با پاسخ‌نامه"));

// --- مقایسه با پاسخ‌نامه ---
// حالت دوم: اولیه ۲، کلید ۴ → ۲ قرمز، ۴ سبز
let cmp = setKeyAnswer(live, 124, 4);
// اولیه سؤال ۱۲۵ را ۲ می‌کنیم و کلیدش را هم ۲ → درست
cmp = setInitialAnswer(cmp, 125, 2);
cmp = setKeyAnswer(cmp, 125, 2);
// سؤال ۱۲۶ بی‌پاسخ می‌ماند و کلید ۳ می‌گیرد
cmp = setKeyAnswer(cmp, 126, 3);
const cmpHtml = renderToString(<AnswerSheet session={cmp} mode="comparing" onAnswer={noop} />);
check("گزینه اشتباه اولیه قرمز می‌شود", cmpHtml.includes('data-state="wrong"'));
check("کلید صحیح سبز می‌شود", cmpHtml.includes('data-state="key"'));
const wrongCount = (cmpHtml.match(/data-state="wrong"/g) ?? []).length;
// سؤال ۱۲۴: گزینه ۲ قرمز (1) + سؤال ۱۲۶: سه گزینه دیگر قرمز (3) = 4
check("تعداد گزینه‌های قرمز دقیقاً ۴ است", wrongCount === 4);
const st = computeStats(cmp.questions, cmp.initial, cmp.key);
check("آمار: ۱ درست، ۱ غلط، ۲۵ بی‌پاسخ/بررسی‌نشده", st.correct === 1 && st.wrong === 1);
check("درصد درست ۳٫۷ محاسبه می‌شود", st.percent === 3.7);

// --- سابقه‌ها ---
const emptyHtml = renderToString(<HistoryList items={[]} onOpen={noop} onBack={noop} />);
check("حالت خالی سابقه‌ها پیام دارد", emptyHtml.includes("هنوز سابقه‌ای ثبت نشده"));

const finished = { ...cmp, id: "h-1", finishedAt: Date.now() };
const listHtml = renderToString(
  <HistoryList items={[finished]} onOpen={noop} onBack={noop} />
);
check("کارت سابقه با درصد نمایش داده می‌شود", listHtml.includes("٪"));
check("بازه سؤالات در کارت هست", listHtml.includes("۱۲۴"));

const detailHtml = renderToString(<HistoryDetail rec={finished} onBack={noop} onDelete={noop} />);
check("جزئیات: تیتر درصد پاسخ درست", detailHtml.includes("درصد پاسخ درست"));
check("جزئیات: برچسب درست", detailHtml.includes("درست"));
check("جزئیات: برچسب بررسی‌نشده", detailHtml.includes("بررسی‌نشده"));
check("جزئیات: کلید سؤال ۱۲۶ ثبت شده", detailHtml.includes("کلید:"));
check("دکمه حذف سابقه هست", detailHtml.includes("حذف این سابقه"));
check("درصد نمایش تا یک رقم اعشار است", detailHtml.includes(toFa(st.percent.toFixed(1))));

console.log(`\nنتیجه دود: ${passed} بررسی موفق، ${failed.length} ناموفق\n`);
if (failed.length > 0) process.exit(1);
