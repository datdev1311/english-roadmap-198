import { useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import type { LessonDTO } from "@english/shared";
import { useLevelDetail, useLevels, useLessonProgress, useLevelThemeAndSeo } from "../hooks/useCurriculum";
import { LessonCard } from "../components/roadmap/LessonCard";
import { QuizEngine } from "../components/quiz/QuizEngine";
import { LeadCaptureForm } from "../components/funnel/LeadCaptureForm";

export function LevelDetailPage() {
  const { slug = "beginner" } = useParams();
  const { data: allLevels = [] } = useLevels(false);
  const { data, isLoading, error } = useLevelDetail(slug);
  const [selectedFile, setSelectedFile] = useState("ALL");
  const [search, setSearch] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  useLevelThemeAndSeo(data?.level);
  const { doneSet, doneCount, toggleDone } = useLessonProgress(data?.level.code || "L1");

  const filesMap = useMemo(() => {
    const map = new Map<string, LessonDTO[]>();
    (data?.lessons || []).forEach((les) => {
      const arr = map.get(les.file_unit) || [];
      arr.push(les);
      map.set(les.file_unit, arr);
    });
    return map;
  }, [data?.lessons]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-slate-500">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-800" />
        <p className="text-sm font-semibold">Đang tải chi tiết cấp độ từ Supabase...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl py-20 px-5 text-center">
        <h2 className="font-display text-2xl font-bold text-slate-900 mb-2">Không tìm thấy cấp độ "{slug}"</h2>
        <p className="text-sm text-slate-600 mb-5">{error instanceof Error ? error.message : "Đường dẫn không hợp lệ."}</p>
          <Link to="/" className="btn-brand rounded-xl px-5 py-3 text-sm font-bold">
            ← Quay về Trang chủ 6 Cấp độ
          </Link>
      </div>
    );
  }

  const { level, lessons, quiz, prevLevel, nextLevel } = data;
  const fileNames = Array.from(filesMap.keys());
  const progressPct = lessons.length ? Math.round((doneCount / lessons.length) * 100) : 0;
  const q = search.trim().toLowerCase();
  const visibleFiles = selectedFile === "ALL" ? fileNames : fileNames.filter((f) => f === selectedFile);

  return (
    <div>
      {/* 6-Level Switcher Bar */}
        <div className="border-b border-slate-200/80 bg-white/90 py-3">
          <div className="w-full flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 lg:px-12">
              <Link to="/" className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-600 hover:text-brand-primary transition">
                <span>←</span>
                <span>Lộ trình tổng 198 ngày</span>
              </Link>
              <div className="flex flex-wrap gap-1.5">
                {allLevels.map((item) => {
                  const active = item.code === level.code;
                  return (
                    <Link
                      key={item.code}
                      to={`/level/${item.slug}`}
                      onClick={() => { setSelectedFile("ALL"); setSearch(""); }}
                      className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-bold transition shadow-2xs"
                      style={
                        active
                            ? { backgroundColor: item.color, borderColor: item.color, color: "#fff", boxShadow: `0 6px 14px -4px ${item.color}80` }
                            : { backgroundColor: "#ffffff", borderColor: "#e2e8f0", color: "#475569" }
                      }
                    >
                      <strong>{item.code}</strong>
                      <span className="opacity-90">{item.cefr}</span>
                    </Link>
                  );
                })}
              </div>
          </div>
        </div>

        {/* LEVEL HERO */}
            <section className="hero-mesh py-14 lg:py-18">
              <div className="w-full grid items-center gap-12 px-5 sm:px-8 lg:px-12 lg:grid-cols-12">
                <div className="lg:col-span-7">
                    <span className="inline-flex items-center gap-2 rounded-full border border-brand-soft bg-white/90 px-4 py-1.5 text-xs font-extrabold text-brand-primary shadow-xs mb-5">
                      {level.badge_text}
                    </span>
                    <h1
                      className="font-display text-3xl sm:text-5xl xl:text-[52px] font-extrabold leading-[1.15] text-slate-900 mb-5 [&>span]:text-brand-primary"
                      dangerouslySetInnerHTML={{ __html: level.headline }}
                    />
                      <p className="text-base sm:text-lg leading-relaxed text-slate-600 mb-7 max-w-2xl">{level.subheadline}</p>
                      <ul className="grid gap-3 mb-8 text-sm sm:text-[15.5px] font-medium text-slate-700">
                        {level.bullets.map((b) => (
                              <li key={b} className="flex items-start gap-3">
                                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-soft text-xs font-extrabold text-brand-primary">
                                  ✓
                                </span>
                                <span>{b}</span>
                              </li>
              ))}
                            </ul>
                                <div className="flex flex-wrap gap-3.5">
                                  <a href="#dang-ky" className="btn-brand rounded-2xl px-7 py-4 text-sm sm:text-base font-bold">
                                    🎁 Nhận Trọn Bộ Tài Liệu {level.code} Miễn Phí →
                                  </a>
                                    <a href="#chuong-trinh" className="rounded-2xl border border-slate-300 bg-white px-7 py-4 text-sm sm:text-base font-bold text-slate-800 shadow-xs hover:border-brand-primary hover:text-brand-primary transition">
                                      📚 Xem Đủ {lessons.length} Bài Học ({fileNames.length} Files)
                                    </a>
                                </div>
                            </div>

                            <div className="lg:col-span-5">
                                  <div className="surface-elevated p-6 sm:p-7">
                                    <div className="rounded-2xl bg-brand-hero p-6 text-white mb-5 shadow-md">
                                      <div className="font-mono-code text-[11px] font-bold uppercase tracking-widest opacity-85">
                                        TỔNG QUAN CẤP ĐỘ {level.level_num} / 6
                                      </div>
                                      <h2 className="font-display text-2xl font-extrabold mt-1.5">{level.vi_name} ({level.cefr})</h2>
                                      <p className="text-xs sm:text-sm opacity-90 mt-1">{level.book_title}</p>
                                    </div>

                                      <div className="grid grid-cols-4 gap-2.5 mb-5">
                                        {[
                                          [fileNames.length, "Files"],
                                          [lessons.length, "YouTube"],
                                          [lessons.length, "TikTok/Reels"],
                                          [lessons.length, "PDF A4"],
                                        ].map(([n, label]) => (
                  <div key={String(label)} className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-3 text-center">
                    <strong className="font-mono-code block text-2xl font-extrabold text-brand-primary leading-tight">{n}</strong>
                    <span className="text-[11px] font-semibold text-slate-500 mt-0.5 block">{label}</span>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 text-xs sm:text-sm leading-relaxed mb-3">
                <strong className="block text-[11px] uppercase tracking-wide text-slate-400 mb-1">🎯 Phù hợp với bạn nếu:</strong>
                {level.entry_desc}
              </div>
              <div className="rounded-2xl border border-brand-soft bg-brand-soft p-4 text-xs sm:text-sm leading-relaxed">
                <strong className="block text-[11px] uppercase tracking-wide text-brand-primary mb-1">🏆 Cam kết đầu ra sau {lessons.length} ngày:</strong>
                {level.outcome_desc}
              </div>
            </div>
          </div>
        </div>
                                    </section>

                                    {/* PAIN POINTS */}
                                      <section className="border-y border-slate-200/80 bg-white py-16">
                                        <div className="w-full px-5 sm:px-8 lg:px-12">
                                              <div className="mx-auto max-w-2xl text-center mb-10">
                                                <span className="inline-block rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-xs font-bold text-rose-700 mb-3">
                                                  💔 Nhận diện rào cản ở ngưỡng {level.code}
                                                </span>
                                                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">{level.pains_title}</h2>
                                              </div>
                                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                                                  {level.pains.map((p, i) => (
                                                      <div key={p.title} className="surface-card surface-card-hover p-6">
                                                        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 font-mono-code font-extrabold mb-4">
                                                          0{i + 1}
                                                        </div>
                                                        <h3 className="font-display text-lg font-bold text-slate-900 mb-2">{p.title}</h3>
                                                        <p className="text-sm leading-relaxed text-slate-600">{p.desc}</p>
                                                      </div>
            ))}
                                                    </div>
        </div>
                                              </section>

                                              {/* 4 MASTERY PILLARS */}
                                                <section className="py-16">
                                                  <div className="w-full px-5 sm:px-8 lg:px-12">
                                                        <div className="mx-auto max-w-2xl text-center mb-10">
                                                          <span className="inline-block rounded-full border border-brand-soft bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-primary mb-3">
                                                            🏆 4 Trụ cột đầu ra của {level.code}
                                                          </span>
                                                          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                                                            Bạn Sẽ Làm Chủ Những Gì Sau Cấp Độ Này?
                                                          </h2>
                                                        </div>
                                                          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                                                            {level.pillars.map((pl, i) => (
                                                                <div key={pl.title} className="surface-card surface-card-hover p-6">
                                                                  <div className="flex items-center justify-between mb-4">
                                                                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-2xl">{pl.icon}</span>
                                                                    <span className="font-mono-code rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-bold text-slate-500">
                                                                      TRỤ CỘT 0{i + 1}
                                                                    </span>
                                                                  </div>
                                                                  <h3 className="font-display text-lg font-bold text-slate-900 mb-2">{pl.title}</h3>
                                                                  <p className="text-sm leading-relaxed text-slate-600">{pl.desc}</p>
                                                                </div>
            ))}
                                                              </div>
        </div>
                                                        </section>

                                                        {/* INTERACTIVE SYLLABUS + PROGRESS TRACKER */}
                                                          <section className="border-y border-slate-200/80 bg-white py-16" id="chuong-trinh">
                                                            <div className="w-full px-5 sm:px-8 lg:px-12">
                                                                  <div className="mx-auto max-w-2xl text-center mb-10">
                                                                    <span className="inline-block rounded-full border border-brand-soft bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-primary mb-3">
                                                                      📚 Giáo trình chi tiết từng File / Unit
                                                                    </span>
                                                                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">
                                                                        Toàn Bộ {lessons.length} Bài Học ({level.code}) &amp; Bảng Theo Dõi Tiến Độ
                                                                      </h2>
                                                                      <p className="text-sm text-slate-600">Tích chọn ô vuông khi hoàn thành hoặc bấm tên bài để mở trang học chuyên sâu.</p>
                                                                  </div>

                                                                      <div className="surface-card p-6 mb-6">
                                                                        <div className="flex flex-wrap items-center justify-between gap-4 mb-3.5">
                                                                          <div>
                                                                            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">Tiến độ cá nhân tự lưu</div>
                                                                            <strong className="font-display text-base sm:text-lg text-slate-900">
                                                                              {level.vi_name}: <span className="text-brand-primary">{doneCount}/{lessons.length} bài ({progressPct}%)</span>
                                                                            </strong>
                                                                          </div>
                                                                          <input
                                                                            type="search"
                                                                            value={search}
                                                                            onChange={(e) => setSearch(e.target.value)}
                                                                            placeholder="Tìm nhanh bài học, ngữ pháp, từ vựng..."
                                                                            className="w-full sm:w-96 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-brand-primary focus:bg-white focus:outline-none transition"
                                                                          />
                                                                        </div>
                                                                          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                                                                            <div className="h-full rounded-full bg-brand-primary transition-all duration-300" style={{ width: `${progressPct}%` }} />
                                                                          </div>
                                                                        </div>

                                                                          <div className="flex flex-wrap gap-2 mb-6">
                                                                            <button
                                                                              type="button"
                                                                              onClick={() => setSelectedFile("ALL")}
              className={`rounded-xl border px-4 py-2 text-xs font-bold cursor-pointer transition ${selectedFile === "ALL" ? "border-brand-primary bg-brand-primary text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                                                                                }`}
                                                                            >
                                                                              Tất cả ({lessons.length} bài)
                                                                            </button>
                                                                            {fileNames.map((fn) => (
                                                                              <button
                                                                                key={fn}
                                                                                type="button"
                                                                                onClick={() => setSelectedFile(fn)}
                className={`rounded-xl border px-4 py-2 text-xs font-bold cursor-pointer transition ${selectedFile === fn ? "border-brand-primary bg-brand-primary text-white shadow-sm" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                                                                                  }`}
                                                                              >
                                                                                {fn} ({filesMap.get(fn)?.length})
                                                                              </button>
                                                                            ))}
                                                                          </div>

                                                                            <div className="grid gap-6">
                                                                              {visibleFiles.map((fn) => {
                                                                                const items = (filesMap.get(fn) || []).filter(
                                                                                  (l) => !q || l.title.toLowerCase().includes(q) || l.grammar.toLowerCase().includes(q) || l.vocab.toLowerCase().includes(q) || l.lesson_code.toLowerCase().includes(q)
                                                                                );
                                                                                if (!items.length) return null;
                                                                                const doneInFile = items.filter((i) => doneSet.has(i.lead_code)).length;
                                                                                return (
                                                                                          <div key={fn} className="surface-card p-6">
                                                                                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 mb-5">
                                                                                              <div className="flex items-center gap-3">
                                                                                                <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft font-mono-code text-xs font-extrabold text-brand-primary">
                                                                                                  {fn.replace("File ", "F")}
                                                                                                </span>
                                                                                                <div>
                                                                                                  <strong className="font-display text-lg text-slate-900 block leading-tight">{fn}</strong>
                                                                                                  <span className="text-xs text-slate-500">
                                                                                                    {items.length} bài học • Đã hoàn thành {doneInFile}/{items.length}
                                                                                                  </span>
                                                                                                </div>
                                                                                              </div>
                                                                                                <span className="rounded-full bg-brand-soft px-3.5 py-1 text-xs font-extrabold text-brand-primary">
                                                                                                  {level.code} • {fn}
                                                                                                </span>
                                                                                            </div>
                                                                                              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                                                                                                {items.map((les) => (
                                                                                                  <LessonCard
                                                                                                    key={les.lead_code}
                                                                                                    lesson={les}
                                                                                                    level={level}
                                                                                                    isDone={doneSet.has(les.lead_code)}
                                                                                                    onToggleDone={toggleDone}
                                                                                                  />
                                                                                                ))}
                                                                                              </div>
                                                                                            </div>
                                                                                            );
            })}
                                                                                          </div>
                                                                                      </div>
                                                                                    </section>

                                                                                    {/* LEVEL DIAGNOSTIC QUIZ */}
                                                                                    <section className="bg-brand-hero py-16 text-white" id="test-cap-do">
                                                                                      <div className="w-full px-5 sm:px-8 lg:px-12">
                                                                                            <div className="mx-auto max-w-2xl text-center mb-10">
                                                                                              <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-white/90 mb-3">
                                                                                                🎯 Mini-Test chuyên sâu {level.code}
                                                                                              </span>
                                                                                              <h2 className="font-display text-2xl sm:text-3xl font-extrabold mb-2">Kiểm Tra Nhanh 5 Câu Chuẩn Kiến Thức {level.code}</h2>
                                                                                            </div>
                                                                                            <QuizEngine questions={quiz} mode="level" currentLevel={level} />
                                                                                        </div>
                                                                                    </section>

                                                                                    {/* VALUE STACK + FAQ */}
                                                                                    <section className="py-16">
                                                                                      <div className="w-full max-w-5xl mx-auto px-5 sm:px-8 lg:px-12">
                                                                                              <div className="surface-elevated border-2 border-brand-primary p-7 sm:p-10 mb-14">
                                                                                                <div className="text-center mb-7">
                                                                                                  <span className="inline-block rounded-full border border-brand-soft bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-primary mb-2">
                                                                                                    🎁 Quà tặng độc quyền {level.code}
                                                                                                  </span>
                                                                                                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                                                                                                    Nhận Trọn Bộ Học Liệu {level.code} Miễn Phí 100%
                                                                                                  </h2>
                                                                                                </div>
                                                                                                  <ul className="grid gap-3 mb-7">
                                                                                                    {level.offer_items.map((it) => (
                <li key={it.name} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 px-5 py-3.5 text-sm">
                  <span className="font-bold text-slate-800">✅ {it.name}</span>
                  <span className="font-mono-code font-bold text-slate-400 line-through shrink-0">{it.price}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-soft bg-brand-soft p-6">
              <div>
                <div className="text-xs font-bold text-slate-600">Trọn bộ tài liệu {level.vi_name}</div>
                <div className="font-display text-2xl sm:text-3xl font-extrabold text-brand-primary">MIỄN PHÍ 100% HÔM NAY</div>
              </div>
              <a href="#dang-ky" className="btn-brand rounded-xl px-6 py-3.5 text-sm font-bold">
                Nhận Tài Liệu {level.code} Ngay →
              </a>
            </div>
          </div>

          <div id="faq">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-center mb-7">Câu Hỏi Thường Gặp Về {level.code}</h2>
            <div className="grid gap-3.5">
              {level.faqs.map((f, i) => (
                <div key={f.q} className="surface-card overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                    className="flex w-full items-center justify-between gap-4 px-6 py-4.5 text-left text-sm sm:text-base font-bold text-slate-900 cursor-pointer"
                  >
                    <span>{i + 1}. {f.q}</span>
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-lg text-brand-primary font-bold">
                      {openFaq === i ? "−" : "+"}
                    </span>
                  </button>
                  {openFaq === i && <div className="px-6 pb-5 text-sm leading-relaxed text-slate-600">{f.a}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* LEAD FORM */ }
                                                                                                      < section className = "bg-brand-hero py-16 text-white" id = "dang-ky" >
                                                                                                      <div className="w-full px-5 sm:px-8 lg:px-12">
                                                                                                        <div className="mx-auto max-w-2xl text-center mb-8">
                                                                                                            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-white/90 mb-3">
                                                                                                              🚀 Nhận tài liệu trong 30 giây
                                                                                                            </span>
                                                                                                              <h2 className="font-display text-2xl sm:text-3xl font-extrabold mb-2">
                                                                                                                Đăng Ký Nhận Trọn Bộ Tài Liệu {level.vi_name} ({lessons.length} Bài)
                                                                                                              </h2>
                                                                                                            </div>
                                                                                                            <LeadCaptureForm defaultLevelCode={level.code} sourceRoute={`/level/${level.slug}`} lockLevel />
                                                                                                        </div>
                                                                                                      </section>

      {/* PREV / HUB / NEXT */ }
                                                                                                      < section className = "py-12" >
                                                                                                        <div className="w-full grid gap-5 px-5 sm:px-8 lg:px-12 md:grid-cols-3">
                                                                                                          {prevLevel ? (
                                                                                                              <Link to={`/level/${prevLevel.slug}`} className="surface-card surface-card-hover p-6">
                                                                                                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">← Cấp độ trước</div>
                                                                                                                <div className="font-display text-lg font-bold text-slate-900 mt-1">{prevLevel.vi_name} ({prevLevel.cefr})</div>
                                                                                                              </Link>
                                                                                                              ) : (
                                                                                                                <Link to="/" className="surface-card surface-card-hover p-6">
                                                                                                                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">← Điểm xuất phát</div>
                                                                                                                  <div className="font-display text-lg font-bold text-slate-900 mt-1">Trang Chủ 6 Cấp Độ</div>
                                                                                                                </Link>
          )}
                                                                                                                  <Link to="/" className="surface-card surface-card-hover border-brand-soft bg-brand-soft p-6 text-center">
                                                                                                                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-brand-primary">🗺️ Tổng quan hệ sinh thái</div>
                                                                                                                    <div className="font-display text-lg font-bold text-slate-900 mt-1">Xem Cả 6 Cấp Độ (198 Bài)</div>
                                                                                                                  </Link>
                                                                                                                  {nextLevel ? (
                                                                                                                      <Link to={`/level/${nextLevel.slug}`} className="surface-card surface-card-hover p-6 text-right">
                                                                                                                        <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Cấp độ tiếp theo →</div>
                                                                                                                        <div className="font-display text-lg font-bold text-slate-900 mt-1">{nextLevel.vi_name} ({nextLevel.cefr})</div>
                                                                                                                      </Link>
                                                                                                                      ) : (
                                                                                                                        <a href="#dang-ky" className="surface-card surface-card-hover p-6 text-right">
                                                                                                                          <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">🏆 Đích đến C1</div>
                                                                                                                          <div className="font-display text-lg font-bold text-slate-900 mt-1">Nhận Bộ C1 Mastery Pack</div>
                                                                                                                        </a>
          )}
                                                                                                                      </div>
                                                                                                                    </section>
    </div>
                                                                                                                );
}
