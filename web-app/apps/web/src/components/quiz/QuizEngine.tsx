import { useState } from "react";
import { Link } from "react-router-dom";
import type { LevelDTO, QuizQuestionDTO } from "@english/shared";

interface QuizEngineProps {
  questions: QuizQuestionDTO[];
  mode: "placement" | "level";
  levels?: LevelDTO[];
  currentLevel?: LevelDTO;
}

export function QuizEngine({ questions, mode, levels = [], currentLevel }: QuizEngineProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);

  if (!questions.length) {
    return (
        <div className="mx-auto max-w-2xl surface-elevated p-8 text-center text-slate-500">
          Đang tải câu hỏi kiểm tra trình độ...
        </div>
        );
  }

  const finished = index >= questions.length;
  const correctCount = questions.reduce((acc, q, i) => acc + (answers[i] === q.correct_index ? 1 : 0), 0);

        function handleSelect(optIdx: number) {
          setAnswers((prev) => [...prev, optIdx]);
    setIndex((prev) => prev + 1);
  }

        function reset() {
          setIndex(0);
        setAnswers([]);
  }

        if (!finished) {
    const q = questions[index];
        const pct = Math.round(((index + 1) / questions.length) * 100);
        return (
            <div className="mx-auto max-w-3xl surface-elevated p-7 sm:p-10 text-slate-900">
              <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2.5">
                <span className="uppercase tracking-wider text-brand-primary">
                  {mode === "placement"
                    ? `Placement Test Oxford • Mức ${q.level_label || q.level_code}`
                    : `Mini-Test ${currentLevel?.vi_name || ""}`}
                </span>
                <span className="font-mono-code">
                  {index + 1} / {questions.length}
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 mb-6">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, background: "linear-gradient(90deg, var(--primary), #f59e0b)" }}
                />
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold leading-snug text-slate-900 mb-6">
                {q.question}
              </h3>
              <div className="grid gap-3">
                {q.options.map((opt, optIdx) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelect(optIdx)}
                    className="group flex items-center gap-3.5 w-full rounded-2xl border border-slate-200 bg-slate-50/70 px-5 py-4 text-left text-sm sm:text-base font-semibold text-slate-800 hover:border-brand-primary hover:bg-brand-soft hover:shadow-sm transition cursor-pointer"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-slate-200 bg-white text-xs font-extrabold text-slate-600 group-hover:border-brand-primary group-hover:bg-brand-primary group-hover:text-white transition">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{opt}</span>
                  </button>
                ))}
              </div>
            </div>
            );
  }

            const recommended =
            mode === "placement" && levels.length
            ? levels[Math.min(Math.max(correctCount - 1, 0), levels.length - 1)]
            : currentLevel;

            return (
              <div className="mx-auto max-w-3xl surface-elevated p-7 sm:p-10 text-slate-900">
                <div className="text-center">
                    <span className="inline-block rounded-full border border-brand-soft bg-brand-soft px-4 py-1.5 text-xs font-extrabold text-brand-primary mb-3">
                      KẾT QUẢ TEST: {correctCount} / {questions.length} CÂU ĐÚNG
                    </span>
                      <h3 className="font-display text-2xl sm:text-3xl font-bold mb-2">
                        {mode === "placement" && recommended
                          ? `Gợi ý bắt đầu: ${recommended.vi_name} (${recommended.cefr})`
                          : correctCount >= 4
                            ? `Bạn nắm khá vững nền tảng ${currentLevel?.code || ""}!`
                            : `Rất đúng cấp độ để bắt đầu ngay từ Ngày ${String(currentLevel?.start_day || 1).padStart(3, "0")}!`}
                      </h3>
                      {recommended && <p className="text-slate-600 text-sm sm:text-base mb-6">{recommended.entry_desc}</p>}
                    </div>

                      <div className="grid gap-3 my-6">
                        {questions.map((q, i) => {
                          const isOk = answers[i] === q.correct_index;
                          return (
            <div
              key={q.id}
              className={`rounded-2xl border p-4 text-sm ${
                isOk ? "border-emerald-200 bg-emerald-50/75" : "border-rose-200 bg-rose-50/75"
              }`}
            >
              <div className="font-bold text-slate-900">
                {isOk ? "✅" : "❌"} {q.question}
              </div>
              <div className="text-slate-700 mt-1.5 leading-relaxed">
                Đáp án đúng: <strong className="text-slate-900">{q.options[q.correct_index]}</strong> — {q.explanation}
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-3 mt-7">
        {mode === "placement" && recommended ? (
          <Link to={`/level/${recommended.slug}`} className="btn-brand rounded-xl px-6 py-3.5 text-sm font-bold">
            🚀 Vào Ngay Trang {recommended.vi_name} →
          </Link>
        ) : (
          <a href="#dang-ky" className="btn-brand rounded-xl px-6 py-3.5 text-sm font-bold">
            🎁 Tải Trọn Bộ PDF &amp; Workbook {currentLevel?.code} →
          </a>
        )}
        <button
          type="button"
          onClick={reset}
          className="rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-slate-700 hover:border-brand-primary hover:text-brand-primary transition cursor-pointer"
        >
          Làm lại bài test
        </button>
      </div>
    </div>
  );
}
