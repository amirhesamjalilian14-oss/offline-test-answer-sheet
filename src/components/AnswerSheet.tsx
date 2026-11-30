import { optionState, toFa } from "../scripts/core";
import type { ExamRecord } from "../scripts/storage";
import { Capsule } from "./ui";

/**
 * ردیف فرم سؤال:  شماره (راست) : راهنمای نقطه‌چین [۱][۲][۳][۴]
 * در حالت پاسخ‌گیری: گزینه انتخابی = سبز
 * در حالت مقایسه: کلید = سبز، پاسخ اولیه غلط = قرمز، بقیه بسته به وضعیت
 */
export function AnswerSheet({
  session,
  mode,
  onAnswer,
}: {
  session: ExamRecord;
  mode: "answering" | "comparing";
  onAnswer: (q: number, option: number) => void;
}) {
  return (
    <div>
      {session.questions.map((q) => (
        <div className="qrow" key={q}>
          <span className="qnum num">{toFa(q)}</span>
          <span className="qcolon">:</span>
          <span className="leader" aria-hidden="true" />
          <span className="opts">
            {[1, 2, 3, 4].map((o) => (
              <Capsule
                key={o}
                n={o}
                state={
                  mode === "answering"
                    ? session.initial[q] === o
                      ? "selected"
                      : "normal"
                    : optionState(session.initial[q], session.key[q], o)
                }
                onClick={() => onAnswer(q, o)}
              />
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}
