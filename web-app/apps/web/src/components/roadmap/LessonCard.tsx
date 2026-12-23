import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import type { LessonDTO, LevelDTO } from "@english/shared";

interface LessonCardProps {
  lesson: LessonDTO;
  level: LevelDTO;
  isDone?: boolean;
  onToggleDone?: (leadCode: string) => void;
}

export function LessonCard({ lesson, level, isDone = false, onToggleDone }: LessonCardProps) {
  return (
    <div
      className={`lesson-tile p-5 pl-6 flex flex-col justify-between ${isDone ? "is-done" : ""}`}
      style={{ "--tile-accent": level.color } as CSSProperties}
    >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3 text-xs">
                <div className="flex items-center gap-2.5">
                  {onToggleDone && (
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => onToggleDone(lesson.lead_code)}
                      aria-label={`Đánh dấu hoàn thành ${lesson.lead_code}`}
                      className="h-4.5 w-4.5 rounded accent-brand cursor-pointer"
                    />
                  )}
                  <span
                    className="rounded-lg px-2.5 py-1 text-[11.5px] font-bold tracking-tight"
                    style={{ backgroundColor: level.color_soft, color: level.color }}
                  >
                    {lesson.file_unit} • Bài {lesson.lesson_code} ({lesson.page_ref})
                  </span>
                </div>
                <span className="font-mono-code text-[11.5px] font-semibold text-slate-400">
                  Day {String(lesson.day_number).padStart(3, "0")} •{" "}
                  <strong className="text-slate-700">{lesson.lead_code}</strong>
                </span>
              </div>

            <Link
              to={`/lesson/${lesson.lead_code}`}
              className="font-display block text-[17px] font-bold leading-snug text-slate-900 hover:text-brand-primary transition mb-3.5"
            >
              {lesson.title}
            </Link>

                <div className="grid gap-2 text-[12.5px] leading-relaxed text-slate-600">
                  <div className="flex items-start gap-2 rounded-lg bg-slate-50/90 px-2.5 py-1.5 border border-slate-100">
                    <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-slate-400 mt-0.5 w-16">
                      Grammar
                    </span>
                    <span className="font-medium text-slate-800">{lesson.grammar}</span>
                  </div>
                  <div className="flex items-start gap-2 rounded-lg bg-slate-50/90 px-2.5 py-1.5 border border-slate-100">
                    <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-slate-400 mt-0.5 w-16">
                      Vocab
                    </span>
                    <span className="text-slate-700">{lesson.vocab}</span>
                  </div>
                  <div className="flex items-start gap-2 rounded-lg bg-slate-50/90 px-2.5 py-1.5 border border-slate-100">
                    <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-slate-400 mt-0.5 w-16">
                      IPA
                    </span>
                    <span className="text-slate-600">{lesson.pronunciation}</span>
                  </div>
                </div>
              </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {lesson.youtube_url && (
                      <a
                        href={lesson.youtube_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition"
                      >
                        ▶ YouTube
                      </a>
                    )}
                    {lesson.tiktok_url && (
                      <a
                        href={lesson.tiktok_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-slate-300 bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-900 hover:bg-slate-200 transition"
                      >
                        🎵 TikTok
                      </a>
                    )}
                    {lesson.fb_reels_url && (
                      <a
                        href={lesson.fb_reels_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100 transition"
                      >
                        📘 Reels
                      </a>
                    )}
                    {lesson.pdf_url && (
                      <a
                        href={lesson.pdf_url.startsWith("../") ? "/materials/L1-1A.html" : lesson.pdf_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-lg border border-brand-soft bg-brand-soft px-2.5 py-1 text-[11px] font-bold text-brand-primary hover:opacity-90 transition"
                      >
                        📄 PDF
                      </a>
                    )}
                  </div>

                  <Link
                    to={`/lesson/${lesson.lead_code}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-brand-primary transition"
                  >
                    <span>Học bài</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>
              );
}
