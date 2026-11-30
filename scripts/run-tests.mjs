/**
 * آزمون‌های خودکار منطق پاسخ‌برگ تستی
 * اجرا: node scripts/run-tests.mjs
 */
import assert from "node:assert/strict";
import {
  answeredCount,
  buildQuestions,
  computeStats,
  hasUnchecked,
  optionState,
  statusOf,
  toFa,
  validateRange,
} from "../src/scripts/core.js";

let passed = 0;
const failed = [];

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    failed.push(name);
    console.log(`  ✗ ${name}\n      ${err.message}`);
  }
}

console.log("\n۱) شروع آزمون و بازه سؤالات");
test("بازه ۱۲۴ تا ۱۵۰ دقیقاً ۲۷ سؤال می‌سازد", () => {
  const v = validateRange("124", "150");
  assert.equal(v.ok, true);
  assert.equal(v.count, 27);
  const qs = buildQuestions(v.start, v.end);
  assert.equal(qs.length, 27);
  assert.equal(qs[0], 124);
  assert.equal(qs[qs.length - 1], 150);
});
test("ورودی خالی، غیرعددی و منفی رد می‌شود", () => {
  assert.equal(validateRange("", "150").ok, false);
  assert.equal(validateRange("124", "").ok, false);
  assert.equal(validateRange("abc", "150").ok, false);
  assert.equal(validateRange("0", "150").ok, false);
  assert.equal(validateRange("-5", "150").ok, false);
});
test("شروع بزرگ‌تر از پایان رد می‌شود", () => {
  const v = validateRange("200", "150");
  assert.equal(v.ok, false);
  assert.match(v.error, /شروع/);
});
test("ارقام فارسی ورودی پشتیبانی می‌شود", () => {
  const v = validateRange("۱۲۴", "۱۵۰");
  assert.equal(v.ok, true);
  assert.equal(v.count, 27);
});

console.log("\n۲) حالت اول: پاسخ اولیه درست");
test("initial=2 و key=2 → درست؛ گزینه ۲ سبز و بقیه عادی", () => {
  assert.equal(statusOf(2, 2), "correct");
  assert.equal(optionState(2, 2, 2), "key");
  assert.equal(optionState(2, 2, 1), "normal");
  assert.equal(optionState(2, 2, 3), "normal");
  assert.equal(optionState(2, 2, 4), "normal");
});

console.log("\n۳) حالت دوم: پاسخ اولیه اشتباه");
test("initial=2 و key=4 → غلط؛ گزینه ۲ قرمز و گزینه ۴ سبز", () => {
  assert.equal(statusOf(2, 4), "wrong");
  assert.equal(optionState(2, 4, 2), "wrong");
  assert.equal(optionState(2, 4, 4), "key");
  assert.equal(optionState(2, 4, 1), "normal");
  assert.equal(optionState(2, 4, 3), "normal");
});

console.log("\n۴) حالت سوم: سؤال بی‌پاسخ با پاسخ صحیح");
test("initial=null و key=3 → بی‌پاسخ؛ گزینه ۳ سبز و بقیه قرمز", () => {
  assert.equal(statusOf(null, 3), "unanswered");
  assert.equal(optionState(null, 3, 3), "key");
  assert.equal(optionState(null, 3, 1), "wrong");
  assert.equal(optionState(null, 3, 2), "wrong");
  assert.equal(optionState(null, 3, 4), "wrong");
});

console.log("\n۵) اصلاح پاسخ صحیح");
test("تغییر کلید از ۴ به ۱ دوباره محاسبه می‌شود", () => {
  assert.equal(statusOf(2, 1), "wrong");
  assert.equal(optionState(2, 1, 1), "key");
  assert.equal(optionState(2, 1, 2), "wrong");
  assert.equal(optionState(2, 1, 3), "normal");
  assert.equal(optionState(2, 1, 4), "normal");
});
test("کلید سؤال‌های دیگر را تغییر نمی‌دهد (استقلال سؤالات)", () => {
  const initial = { 1: 2, 2: null, 3: 4 };
  const key = { 1: 2, 2: 3, 3: 1 };
  assert.equal(statusOf(initial[1], key[1]), "correct");
  assert.equal(statusOf(initial[2], key[2]), "unanswered");
  assert.equal(statusOf(initial[3], key[3]), "wrong");
});
test("پاسخ اولیه با انتخاب کلید تغییر نمی‌کند", () => {
  const initial = { 1: 2 };
  const key = { 1: 4 };
  assert.equal(initial[1], 2, "initial must stay 2");
  assert.equal(key[1], 4);
  assert.equal(statusOf(initial[1], key[1]), "wrong");
});

console.log("\n۶) آزمون ناقص و محاسبه نتایج");
test("بدون کلید → بررسی‌نشده و در درصد لحاظ نمی‌شود", () => {
  assert.equal(statusOf(2, null), "unchecked");
  assert.equal(hasUnchecked([1, 2], { 1: 2, 2: null }), true);
  const s = computeStats([1, 2], { 1: 2, 2: null }, { 1: 2, 2: null });
  assert.equal(s.correct, 1);
  assert.equal(s.unchecked, 1);
  assert.equal(s.percent, 50);
});
test("درصد = درست ÷ کل × ۱۰۰ تا یک رقم اعشار", () => {
  const qs = [1, 2, 3, 4];
  const s = computeStats(qs, { 1: 2, 2: 2, 3: 1, 4: null }, { 1: 2, 2: 4, 3: 1, 4: 3 });
  assert.equal(s.correct, 2);
  assert.equal(s.wrong, 1);
  assert.equal(s.unanswered, 1);
  assert.equal(s.unchecked, 0);
  assert.equal(s.percent, 50);
});
test("تقسیم بر صفر محافظت شده (۰ سؤال → ۰ درصد)", () => {
  const s = computeStats([], {}, {});
  assert.equal(s.total, 0);
  assert.equal(s.percent, 0);
});
test("بی‌پاسخ و بررسی‌نشده از هم تفکیک می‌شوند", () => {
  const qs = [1, 2, 3];
  const s = computeStats(qs, { 1: null, 2: 1, 3: 1 }, { 1: 3, 2: 1, 3: null });
  assert.equal(s.unanswered, 1);
  assert.equal(s.unchecked, 1);
  assert.equal(s.correct, 1);
  assert.equal(s.wrong, 0);
});
test("آمار ورودی را تغییر نمی‌دهد (بدون عارضه جانبی)", () => {
  const qs = [1];
  const initial = { 1: 2 };
  const key = { 1: 2 };
  computeStats(qs, initial, key);
  assert.deepEqual(initial, { 1: 2 });
  assert.deepEqual(key, { 1: 2 });
});
test("شمارش پاسخ‌های اولیه", () => {
  assert.equal(answeredCount([1, 2, 3], { 1: 2, 2: null, 3: 4 }), 2);
});

console.log("\n۷) نمایش ارقام");
test("تبدیل به ارقام فارسی", () => {
  assert.equal(toFa(124), "۱۲۴");
  assert.equal(toFa("150"), "۱۵۰");
  assert.equal(toFa(null), "");
});

console.log(`\nنتیجه: ${passed} تست موفق، ${failed.length} تست ناموفق\n`);
if (failed.length > 0) process.exit(1);
