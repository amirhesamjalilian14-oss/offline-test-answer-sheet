/**
 * ساخت و به‌روزرسانی جلسه آزمون — لایه منطق بین UI و ذخیره‌سازی
 */
import {
  answeredCount,
  buildQuestions,
  computeStats,
  hasUnchecked,
  statusOf,
  type QuestionStatus,
} from "./core";
import type { ExamRecord, Stage } from "./storage";

export function createSession(start: number, end: number): ExamRecord {
  const now = Date.now();
  const questions = buildQuestions(start, end);
  const initial: Record<number, number | null> = {};
  const key: Record<number, number | null> = {};
  for (const q of questions) {
    initial[q] = null;
    key[q] = null;
  }
  return {
    id: "current",
    start,
    end,
    questions,
    initial,
    key,
    stage: "answering",
    startedAt: now,
    updatedAt: now,
  };
}

export function setInitialAnswer(rec: ExamRecord, q: number, option: number | null): ExamRecord {
  return { ...rec, initial: { ...rec.initial, [q]: option }, updatedAt: Date.now() };
}

export function setKeyAnswer(rec: ExamRecord, q: number, option: number | null): ExamRecord {
  return { ...rec, key: { ...rec.key, [q]: option }, updatedAt: Date.now() };
}

export function setStage(rec: ExamRecord, stage: Stage): ExamRecord {
  return { ...rec, stage, updatedAt: Date.now() };
}

export function finishSession(rec: ExamRecord): ExamRecord {
  return { ...rec, stage: "comparing", finishedAt: Date.now(), updatedAt: Date.now() };
}

export function statsOf(rec: ExamRecord) {
  return computeStats(rec.questions, rec.initial, rec.key);
}

export function statusList(rec: ExamRecord): { q: number; status: QuestionStatus }[] {
  return rec.questions.map((q) => ({ q, status: statusOf(rec.initial[q], rec.key[q]) }));
}

export { answeredCount, hasUnchecked };
