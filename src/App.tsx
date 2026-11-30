import { App as CapApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnswerSheet } from "./components/AnswerSheet";
import { HistoryDetail, HistoryList } from "./components/HistoryScreen";
import { ReviewScreen } from "./components/ReviewScreen";
import { StartScreen } from "./components/StartScreen";
import { CountChip, Dialog, OmStrip, type DialogSpec } from "./components/ui";
import { answeredCount, hasUnchecked, toFa, validateRange } from "./scripts/core";
import {
  createSession,
  finishSession,
  setInitialAnswer,
  setKeyAnswer,
  setStage,
  statsOf,
} from "./scripts/exam";
import {
  addHistory,
  clearCurrent,
  deleteHistory,
  listHistory,
  loadCurrent,
  requestPersistentStorage,
  saveCurrent,
  type ExamRecord,
} from "./scripts/storage";

type Screen = "start" | "exam" | "review" | "compare" | "history" | "historyDetail";

function routeFor(rec: ExamRecord): Screen {
  if (rec.stage === "answering") return "exam";
  if (rec.stage === "review") return "review";
  return "compare";
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("start");
  const [session, setSession] = useState<ExamRecord | null>(null);
  const [history, setHistory] = useState<ExamRecord[]>([]);
  const [detail, setDetail] = useState<ExamRecord | null>(null);
  const [detailFrom, setDetailFrom] = useState<Screen>("history");
  const [startVal, setStartVal] = useState("124");
  const [endVal, setEndVal] = useState("150");
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<DialogSpec | null>(null);
  const [ready, setReady] = useState(false);
  const bootRef = useRef(true);

  // بارگذاری اولیه از حافظه دائمی دستگاه
  useEffect(() => {
    bootRef.current = true;
    void requestPersistentStorage();
    (async () => {
      const [cur, hist] = await Promise.all([loadCurrent(), listHistory()]);
      if (bootRef.current) {
        setSession(cur);
        setHistory(hist);
        setReady(true);
      }
    })();
    return () => {
      bootRef.current = false;
    };
  }, []);

  // ذخیره خودکار وضعیت آزمون در جریان
  useEffect(() => {
    if (session) void saveCurrent(session);
  }, [session]);

  const applyRange = useCallback((start: number, end: number) => {
    const rec = createSession(start, end);
    setSession(rec);
    setScreen("exam");
  }, []);

  const handleStart = useCallback(() => {
    const v = validateRange(startVal, endVal);
    if (!v.ok) {
      setError(v.error);
      return;
    }
    setError("");
    if (session) {
      setDialog({
        title: "آزمون نیمه‌تمام وجود دارد",
        message: `آزمون سؤال ${toFa(session.start)} تا ${toFa(session.end)} هنوز تمام نشده است. با شروع آزمون جدید، این آزمون کنار گذاشته می‌شود. ادامه می‌دهید؟`,
        confirmLabel: "شروع آزمون جدید",
        cancelLabel: "ادامه آزمون قبلی",
        danger: true,
        onConfirm: () => applyRange(v.start, v.end),
        onCancel: () => setScreen(routeFor(session)),
      });
      return;
    }
    applyRange(v.start, v.end);
  }, [session, startVal, endVal, applyRange]);

  const handleAnswer = useCallback(
    (q: number, option: number) => {
      setSession((s) => {
        if (!s) return s;
        return screen === "compare" ? setKeyAnswer(s, q, option) : setInitialAnswer(s, q, option);
      });
    },
    [screen]
  );

  const handleFinishExam = useCallback(() => {
    if (!session) return;
    setSession(setStage(session, "review"));
    setScreen("review");
  }, [session]);

  const handleOpenCompare = useCallback(() => {
    if (!session) return;
    setSession(setStage(session, "comparing"));
    setScreen("compare");
  }, [session]);

  const commitFinish = useCallback(async (rec: ExamRecord) => {
    const finished = finishSession(rec);
    setSession(null);
    setDetailFrom("history");
    // رکورد ذخیره‌شده (با شناسه نهایی h-…) نمایش داده می‌شود تا حذف از همین صفحه درست کار کند
    const stored = await addHistory(finished);
    setDetail(stored);
    setScreen("historyDetail");
    await clearCurrent();
    // محافظت در برابر نوشتن همزمانِ آخرین ذخیره خودکار
    setTimeout(() => void clearCurrent(), 600);
    setHistory(await listHistory());
  }, []);

  const handleFinishCompare = useCallback(() => {
    if (!session) return;
    if (hasUnchecked(session.questions, session.key)) {
      setDialog({
        title: "پایان آزمون",
        message:
          "برای بعضی از سؤالات هنوز پاسخ صحیح ثبت نشده است. آیا می‌خواهید آزمون را به همین شکل پایان دهید؟",
        confirmLabel: "پایان آزمون",
        cancelLabel: "ادامه مقایسه",
        danger: true,
        onConfirm: () => void commitFinish(session),
      });
      return;
    }
    void commitFinish(session);
  }, [session, commitFinish]);

  const handleDelete = useCallback((id: string) => {
    setDialog({
      title: "حذف سابقه",
      message: "این سابقه برای همیشه حذف می‌شود و قابل بازگردانی نیست. مطمئن هستید؟",
      confirmLabel: "حذف",
      cancelLabel: "انصراف",
      danger: true,
      onConfirm: () => {
        void (async () => {
          await deleteHistory(id);
          setHistory(await listHistory());
          setDetail(null);
          setScreen("history");
        })();
      },
    });
  }, []);

  const closeDialog = useCallback(() => setDialog(null), []);

  const handleBackToSheet = useCallback(() => {
    if (!session) return;
    setSession(setStage(session, "answering"));
    setScreen("exam");
  }, [session]);

  // دکمه «بازگشت» سخت‌افزاری اندروید: به‌جای بستن ناگهانی برنامه، به صفحه قبلی برمی‌گردد
  const backRef = useRef<() => void>(() => {});
  backRef.current = () => {
    if (dialog) {
      dialog.onCancel?.();
      setDialog(null);
      return;
    }
    switch (screen) {
      case "review":
        handleBackToSheet();
        return;
      case "historyDetail":
        setScreen(detailFrom);
        return;
      case "exam":
      case "compare":
      case "history":
        setScreen("start");
        return;
      default:
        void CapApp.exitApp();
    }
  };
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const handle = CapApp.addListener("backButton", () => backRef.current());
    return () => {
      void handle.then((h) => h.remove());
    };
  }, []);

  const st = session ? statsOf(session) : null;

  if (!ready) {
    return (
      <div className="flex min-h-full items-center justify-center">
        <span className="num text-[14px] font-bold text-[#6B6B63]">در حال بازیابی اطلاعات…</span>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#FAFAF7]">
      <OmStrip />

      {screen === "start" && (
        <StartScreen
          startVal={startVal}
          endVal={endVal}
          setStartVal={(v) => {
            setStartVal(v);
            setError("");
          }}
          setEndVal={(v) => {
            setEndVal(v);
            setError("");
          }}
          error={error}
          session={session}
          onStart={handleStart}
          onContinue={() => session && setScreen(routeFor(session))}
          onHistory={() => setScreen("history")}
        />
      )}

      {screen === "exam" && session && (
        <div className="screen mx-auto w-full max-w-[560px] pb-40">
          <div className="stickybar px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <h1 className="text-[21px] font-black">پاسخ‌برگ</h1>
              <span className="num text-[13px] font-bold text-[#6B6B63]">
                {toFa(answeredCount(session.questions, session.initial))} از{" "}
                {toFa(session.questions.length)} پاسخ
              </span>
            </div>
            <div className="mt-2 flex items-center gap-3">
              <span className="num shrink-0 text-[12px] font-bold text-[#6B6B63]">
                {toFa(session.start)}–{toFa(session.end)}
              </span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E7E5DF]">
                <span
                  className="block h-full rounded-full bg-[#2563EB] transition-all duration-300"
                  style={{
                    width: `${
                      (answeredCount(session.questions, session.initial) /
                        Math.max(1, session.questions.length)) *
                      100
                    }%`,
                  }}
                />
              </span>
              <button
                type="button"
                className="shrink-0 text-[12.5px] font-black text-[#2563EB] underline underline-offset-4"
                onClick={() => setScreen("start")}
              >
                خانه
              </button>
            </div>
          </div>

          <div className="px-4 pt-3">
            <div className="sheet rounded-2xl px-4 py-2">
              <AnswerSheet session={session} mode="answering" onAnswer={handleAnswer} />
            </div>
            <p className="mt-3 text-center text-[12.5px] text-[#6B6B63]">
              با لمس هر گزینه، پاسخ آن سؤال بلافاصله ذخیره می‌شود.
            </p>
          </div>

          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E7E5DF] bg-[#FAFAF7]/95 px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3 backdrop-blur">
            <div className="mx-auto flex max-w-[560px] flex-col gap-2.5">
              <button type="button" className="btn btn-primary w-full" onClick={handleFinishExam}>
                اتمام تست‌ها
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === "review" && session && (
        <ReviewScreen
          session={session}
          onCompare={handleOpenCompare}
          onBack={handleBackToSheet}
        />
      )}

      {screen === "compare" && session && (
        <div className="screen mx-auto w-full max-w-[560px] pb-40">
          <div className="stickybar px-4 py-3">
            <div className="flex items-baseline justify-between gap-3">
              <h1 className="text-[21px] font-black">مقایسه با پاسخ‌نامه</h1>
              <span className="flex items-center gap-3">
                <span className="num text-[13px] font-bold text-[#6B6B63]">
                  {toFa(session.start)}–{toFa(session.end)}
                </span>
                <button
                  type="button"
                  className="text-[12.5px] font-black text-[#2563EB] underline underline-offset-4"
                  onClick={() => setScreen("start")}
                >
                  خانه
                </button>
              </span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <CountChip label="درست" value={st!.correct} tone="ok" />
              <CountChip label="غلط" value={st!.wrong} tone="bad" />
              <CountChip label="بی‌پاسخ" value={st!.unanswered} tone="muted" />
              <CountChip label="بررسی‌نشده" value={st!.unchecked} tone="warn" />
            </div>
            <p className="mt-2 text-[12.5px] leading-6 text-[#6B6B63]">
              سبز = پاسخ صحیح · قرمز = پاسخ اولیه نادرست · برای هر سؤال یک گزینه از پاسخ‌نامه انتخاب کنید.
            </p>
          </div>

          <div className="px-4 pt-3">
            <div className="sheet rounded-2xl px-4 py-2">
              <AnswerSheet session={session} mode="comparing" onAnswer={handleAnswer} />
            </div>
          </div>

          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E7E5DF] bg-[#FAFAF7]/95 px-4 pb-[calc(env(safe-area-inset-bottom)+14px)] pt-3 backdrop-blur">
            <div className="mx-auto flex max-w-[560px] flex-col gap-2.5">
              <button type="button" className="btn btn-ok w-full" onClick={handleFinishCompare}>
                پایان
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === "history" && (
        <HistoryList
          items={history}
          onOpen={(rec) => {
            setDetail(rec);
            setDetailFrom("history");
            setScreen("historyDetail");
          }}
          onBack={() => setScreen("start")}
        />
      )}

      {screen === "historyDetail" && detail && (
        <HistoryDetail
          rec={detail}
          onBack={() => setScreen(detailFrom)}
          onDelete={handleDelete}
        />
      )}

      {dialog && <Dialog spec={dialog} onClose={closeDialog} />}
    </div>
  );
}
