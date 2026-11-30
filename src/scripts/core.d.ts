export declare const OPTION_COUNT: number[];
export type QuestionStatus = "correct" | "wrong" | "unanswered" | "unchecked";
export type OptionState = "normal" | "selected" | "key" | "wrong";

export declare function toFa(value: number | string | null | undefined): string;
export declare function toEn(value: number | string | null | undefined): number | null;
export declare function validateQuestionNumber(
  raw: unknown,
  label: string
): { ok: true; value: number } | { ok: false; error: string };
export declare function validateRange(
  startRaw: unknown,
  endRaw: unknown
): { ok: true; start: number; end: number; count: number } | { ok: false; error: string };
export declare function buildQuestions(start: number, end: number): number[];
export declare function statusOf(initial?: number | null, key?: number | null): QuestionStatus;
export declare const STATUS_FA: Record<QuestionStatus, string>;
export declare function optionState(
  initial: number | null | undefined,
  key: number | null | undefined,
  option: number
): OptionState;
export declare function computeStats(
  questions: number[],
  initial: Record<number, number | null>,
  key: Record<number, number | null>
): {
  total: number;
  correct: number;
  wrong: number;
  unanswered: number;
  unchecked: number;
  percent: number;
};
export declare function hasUnchecked(
  questions: number[],
  key: Record<number, number | null>
): boolean;
export declare function answeredCount(
  questions: number[],
  initial: Record<number, number | null>
): number;
export declare function formatDateTime(ts: number): string;
