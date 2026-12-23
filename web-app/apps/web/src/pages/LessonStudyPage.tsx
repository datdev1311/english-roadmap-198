import { Link, useParams } from "react-router-dom";
import { useLessonDetail, useLessonProgress, useLevelThemeAndSeo } from "../hooks/useCurriculum";
import { extractYouTubeEmbedUrl } from "../lib/analytics";
import { LeadCaptureForm } from "../components/funnel/LeadCaptureForm";

export function LessonStudyPage() {
  const { leadCode = "L1-1A" } = useParams();
  const { data, isLoading, error } = useLessonDetail(leadCode);

  useLevelThemeAndSeo(
    data?.level,
    data
      ? {
          title: `Ngày ${String(data.lesson.day_number).padStart(3, "0")} • ${data.lesson.lead_code}: ${data.lesson.title}`,
    desc: `${data.level.vi_name} — Ngữ pháp: ${data.lesson.grammar} | Từ vựng: ${data.lesson.vocab}`,
        }
      : undefined
  );

const { doneSet, toggleDone } = useLessonProgress(data?.level.code || "L1");

if (isLoading) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-slate-500">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
      <p className="text-sm font-semibold">Đang tải nội dung bài học {leadCode}...</p>
    </div>
  );
}

if (error || !data) {
  return (
    <div className="mx-auto max-w-xl py-20 px-5 text-center">
      <h2 className="font-display text-2xl font-bold mb-2">Không tìm thấy bài học "{leadCode}"</h2>
      <Link to="/" className="btn-brand inline-block mt-4 rounded-xl px-5 py-3 text-sm font-bold">
        ← Quay về Lộ trình 198 Ngày
      </Link>
    </div>
  );
}

const { lesson, level, prevLesson, nextLesson } = data;
const isDone = doneSet.has(lesson.lead_code);
const embedUrl = extractYouTubeEmbedUrl(lesson.youtube_url);
const resolvedPdfUrl = lesson.pdf_url?.startsWith("../") ? "/materials/L1-1A.html" : lesson.pdf_url;

const doneBtnClass = isDone
  ? "rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-xs font-extrabold text-emerald-800 shadow-xs cursor-pointer transition"
  : "rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-extrabold text-slate-700 hover:border-brand-primary hover:text-brand-primary cursor-pointer transition";

return (
  <div>
    {/* Breadcrumb Bar */}
    <div className="border-b border-slate-200/80 bg-white/90 py-3">
      <div className="w-full flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 lg:px-12 text-xs sm:text-sm font-bold">
        <div className="flex items-center gap-2 text-slate-500">
          <Link to="/" className="hover:text-brand-primary transition">Trang chủ</Link>
          <span>/</span>
          <Link to={`/level/${level.slug}`} className="hover:text-brand-primary transition">{level.vi_name}</Link>
          <span>/</span>
          <span className="font-mono-code text-slate-900">{lesson.lead_code}</span>
        </div>
        <button type="button" onClick={() => toggleDone(lesson.lead_code)} className={doneBtnClass}>
          {isDone ? "✅ Đã hoàn thành bài này" : "⬜ Đánh dấu đã học xong"}
        </button>
      </div>
      </div >

      {/* Lesson Header & Video Player */}
      <section className="hero-mesh py-10 lg:py-12">
        <div className="w-full px-5 sm:px-8 lg:px-12">
          <div className="mb-7">
            <span
              className="font-mono-code inline-block rounded-full px-4 py-1.5 text-xs font-bold mb-3 shadow-xs"
              style={{ backgroundColor: level.badge_bg, color: level.color }}
            >
              NGÀY {String(lesson.day_number).padStart(3, "0")} / 198 • {level.vi_name} ({level.cefr}) • {lesson.file_unit} – Bài {lesson.lesson_code} ({lesson.page_ref})
            </span>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 mb-2">
              Bài {lesson.lesson_code}: {lesson.title}
            </h1>
            <p className="text-sm text-slate-500">
              Giáo trình gốc: <strong className="text-slate-800">{level.book_title}</strong> ({lesson.page_ref}) • Mã tài liệu:{" "}
              <strong className="font-mono-code text-brand-primary">{lesson.lead_code}</strong>
            </p>
          </div>

                      <div className="grid gap-8 lg:grid-cols-12 items-start mb-10">
                        {/* Left: Video Player */}
                        <div className="lg:col-span-8">
                          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-950 shadow-2xl">
                            {embedUrl ? (
                  <div className="aspect-video w-full">
                    <iframe
                      src={embedUrl}
                      title={lesson.title}
                      className="h-full w-full"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center p-10 sm:p-16 text-center text-white bg-brand-hero min-h-[360px]">
                    <div className="grid h-18 w-18 place-items-center rounded-full bg-rose-600 text-2xl shadow-xl ring-8 ring-rose-500/25 mb-5">
                      ▶
                    </div>
                    <h2 className="font-display text-xl sm:text-2xl font-bold mb-2">
                      Video Bài Giảng YouTube ({lesson.lead_code}) Sắp Ra Mắt
                    </h2>
                    <p className="max-w-lg text-sm text-white/80 mb-6 leading-relaxed">
                      Video bài giảng chi tiết cho bài học này đang được biên tập. Bạn có thể học trước phần tóm tắt Ngữ pháp – Từ vựng – Phát âm bên cạnh hoặc đăng ký nhận thông báo ngay khi phát sóng!
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a href="#dang-ky" className="rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow hover:bg-amber-300 transition">
                        🎁 Nhận Thông Báo &amp; Tài Liệu Bài {lesson.lead_code}
                      </a>
                      {resolvedPdfUrl && (
                        <a
                          href={resolvedPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-xl bg-white/15 px-5 py-3 text-sm font-bold text-white hover:bg-white/25 transition"
                        >
                          📄 Mở Tờ PDF Tóm Tắt ({lesson.lead_code})
                        </a>
                      )}
                    </div>
                  </div>
                              )}
                            </div>
                          </div>

                              {/* Right: 3 Structured Study Cards + Resources */}
                              <div className="lg:col-span-4 grid gap-4">
                                <div className="surface-card p-5">
                                  <div className="text-xs font-extrabold uppercase tracking-wider text-brand-primary mb-2">📐 Ngữ pháp (Grammar)</div>
                                  <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{lesson.grammar}</p>
                                </div>
                                  <div className="surface-card p-5">
                                    <div className="text-xs font-extrabold uppercase tracking-wider text-brand-primary mb-2">🗂️ Từ vựng (Vocabulary)</div>
                                    <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{lesson.vocab}</p>
                                  </div>
                                      <div className="surface-card p-5">
                                        <div className="text-xs font-extrabold uppercase tracking-wider text-brand-primary mb-2">🎙️ Phát âm (Pronunciation)</div>
                                        <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{lesson.pronunciation}</p>
                                      </div>

                                        <div className="rounded-2xl border border-brand-soft bg-brand-soft p-5">
                                          <strong className="block text-xs font-extrabold uppercase tracking-wider text-brand-primary mb-3">
                                            Tài nguyên bài {lesson.lead_code}
                                          </strong>
                                          <div className="flex flex-wrap gap-2">
                                            {resolvedPdfUrl && (
                                              <a href={resolvedPdfUrl} target="_blank" rel="noopener noreferrer" className="btn-brand rounded-xl px-4 py-2 text-xs font-bold">
                                                📄 Tải PDF 1 Trang
                                              </a>
                                            )}
                                            {lesson.youtube_url && (
                                              <a href={lesson.youtube_url} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white">
                                                ▶ YouTube
                                              </a>
                                            )}
                                            {lesson.tiktok_url && (
                                              <a href={lesson.tiktok_url} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white">
                                                🎵 TikTok 60s
                                              </a>
                                            )}
                                            {lesson.fb_reels_url && (
                                              <a href={lesson.fb_reels_url} target="_blank" rel="noopener noreferrer" className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white">
                                                📘 FB Reels
                                              </a>
                                            )}
                                            {!resolvedPdfUrl && !lesson.youtube_url && !lesson.tiktok_url && !lesson.fb_reels_url && (
                                              <span className="text-xs text-slate-600">
                                                Học liệu video &amp; PDF đang được cập nhật — đăng ký bên dưới để nhận trọn bộ miễn phí.
                                              </span>
                                            )}
                                          </div>
                                        </div>
                                    </div>
                                  </div>

          {/* Prev / Next Lesson */}
                                <div className="grid gap-5 sm:grid-cols-2">
                                  {prevLesson ? (
                                    <Link to={`/lesson/${prevLesson.lead_code}`} className="surface-card surface-card-hover p-6">
                                      <div className="font-mono-code text-xs font-bold text-slate-400">
                                        ← Bài trước (Ngày {String(prevLesson.day_number).padStart(3, "0")})
                                      </div>
                                      <div className="font-display text-lg font-bold text-slate-900 mt-1">
                                        {prevLesson.lesson_code}: {prevLesson.title}
                                      </div>
                                    </Link>
                                  ) : (
                                    <Link to={`/level/${level.slug}`} className="surface-card surface-card-hover p-6">
                                      <div className="text-xs font-bold text-slate-400">← Danh sách bài</div>
                                      <div className="font-display text-lg font-bold text-slate-900 mt-1">Quay lại {level.vi_name}</div>
                                    </Link>
                                  )}
                                  {nextLesson && (
                                    <Link to={`/lesson/${nextLesson.lead_code}`} className="surface-card surface-card-hover p-6 text-right">
                                      <div className="font-mono-code text-xs font-bold text-slate-400">
                                        Bài tiếp theo (Ngày {String(nextLesson.day_number).padStart(3, "0")}) →
                                      </div>
                                      <div className="font-display text-lg font-bold text-slate-900 mt-1">
                                        {nextLesson.lesson_code}: {nextLesson.title}
                                      </div>
                                    </Link>
                                  )}
                                </div>
                              </div>
      </section>

                            <section className="bg-brand-hero py-14 text-white" id="dang-ky">
                              <div className="w-full px-5 sm:px-8 lg:px-12">
                                <div className="text-center mb-7">
                                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold mb-1">
                                    Nhận Bộ Workbook &amp; Audio Cho Bài {lesson.lead_code}
                                  </h2>
                                  <p className="text-sm text-white/80">Điền thông tin để nhận trọn bộ học liệu {level.vi_name} miễn phí.</p>
                                </div>
                                <LeadCaptureForm defaultLevelCode={level.code} sourceRoute={`/lesson/${lesson.lead_code}`} lockLevel />
                              </div>
                  </section>
    </div>
              );
}
