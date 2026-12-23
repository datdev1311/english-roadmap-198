import { useState } from "react";
import { Link } from "react-router-dom";
import type { LevelCode } from "@english/shared";
import { useLevels, useLevelThemeAndSeo, usePlacementQuiz } from "../hooks/useCurriculum";
import { LessonCard } from "../components/roadmap/LessonCard";
import { QuizEngine } from "../components/quiz/QuizEngine";
import { LeadCaptureForm } from "../components/funnel/LeadCaptureForm";

const HOME_FAQS = [
  { q: "Mất gốc hoàn toàn, gần như không biết gì có học theo được không?", a: "Hoàn toàn được! Level 1 (Beginner — Ngày 001 đến 028) bắt đầu từ câu chào 'Hello, I'm...', bảng chữ cái, số đếm 0–10 và từng âm IPA cực chậm rãi." },
  { q: "Mỗi ngày bận rộn chỉ rảnh 15–20 phút thì học thế nào?", a: "Mỗi bài giảng YouTube tinh gọn trong 12–20 phút. Bạn có thể học 3 bài/tuần và dành 1 phút mỗi tối xem TikTok/FB Reels ôn lại bài cũ." },
  { q: "Mình đã có nền tảng cơ bản rồi, có cần học lại từ Level 1 không?", a: "Không cần! Làm ngay Mini Placement Test 6 câu trên trang để nhảy thẳng vào đúng Level phù hợp (L2–L6)." },
  { q: "Học trọn bộ 6 cấp độ sẽ đạt trình độ tương đương bao nhiêu?", a: "Chuẩn CEFR Oxford: hết Level 3 đạt B1 giao tiếp độc lập, hết Level 4–5 đạt B2 (IELTS 6.0–7.0), hết Level 6 đạt C1 (IELTS 7.5–8.5+)." },
];

export function HomePage() {
  useLevelThemeAndSeo(null, {
    title: "English Roadmap 198 — Lộ Trình Tự Học Tiếng Anh Cho Người Mất Gốc (6 Cấp Độ)",
    desc: "Lộ trình 198 ngày bám sát trọn bộ 6 cuốn Oxford New English File từ A0 đến C1.",
  });

  const { data: levels = [], isLoading, error } = useLevels(true);
  const { data: placementQuiz = [] } = usePlacementQuiz();
  const [activeCode, setActiveCode] = useState<LevelCode>("L1");
  const [search, setSearch] = useState("");
  const [openFaq, setOpenFaq] = useState<number>(0);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-slate-500">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-teal-700" />
        <p className="text-sm font-semibold">Đang tải lộ trình 6 cấp độ &amp; 198 bài học từ Supabase...</p>
      </div>
    );
  }

  if (error || !levels.length) {
    return (
      <div className="mx-auto max-w-xl py-20 px-5 text-center">
        <h2 className="font-display text-xl font-bold text-rose-700 mb-2">Không thể tải dữ liệu lộ trình</h2>
        <p className="text-sm text-slate-600">{error instanceof Error ? error.message : "Vui lòng kiểm tra kết nối API/Supabase."}</p>
      </div>
    );
  }

  const activeLevel = levels.find((x) => x.code === activeCode) || levels[0];
  const totalLessons = levels.reduce((sum, lv) => sum + (lv.lessons?.length || lv.lesson_count), 0);
  const q = search.trim().toLowerCase();
  const filteredLessons = (activeLevel.lessons || []).filter(
    (l) =>
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.grammar.toLowerCase().includes(q) ||
      l.vocab.toLowerCase().includes(q) ||
      l.lesson_code.toLowerCase().includes(q) ||
      l.file_unit.toLowerCase().includes(q)
  );

  return (
    <div>
      {/* S01: HERO */}
          <section className="hero-mesh py-14 lg:py-20">
            <div className="w-full grid items-center gap-12 px-5 sm:px-8 lg:px-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <span className="inline-flex items-center gap-2 rounded-full border border-brand-soft bg-white/90 px-4 py-1.5 text-xs font-bold text-brand-primary shadow-xs mb-5">
                  <span>✨</span>
                  <span>{totalLessons} Bài Học Chuẩn Oxford • 6 Cấp Độ A0 → C1 • Miễn Phí 100%</span>
                </span>
                <h1 className="font-display text-3xl sm:text-5xl xl:text-[54px] font-extrabold leading-[1.14] text-slate-900 mb-5">
                  Lộ Trình Tự Học Tiếng Anh Cho Người Mất Gốc:{" "}
                  <span className="text-brand-primary">Từ Con Số 0 Đến Giao Tiếp Tự Tin</span>
                </h1>
                <p className="text-base sm:text-lg leading-relaxed text-slate-600 mb-7 max-w-2xl">
                  Bám sát trọn bộ 6 cuốn <strong className="text-slate-900">Oxford New English File</strong> — Mỗi ngày chỉ cần{" "}
                  <strong className="text-slate-900">15 phút</strong>: xem 1 bài giảng YouTube, ôn nhanh 60s TikTok/Reels và tải tờ PDF Cheat-Sheet + Audio luyện Shadowing miễn phí.
                </p>
                <ul className="grid gap-3 mb-8 text-sm sm:text-[15.5px] text-slate-700">
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-soft text-xs font-extrabold text-brand-primary">✓</span>
                    <span><strong className="text-slate-900">Thứ tự chuẩn sư phạm:</strong> {totalLessons} bài học kế thừa liên tục từ Beginner (A0) đến Advanced (C1).</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-soft text-xs font-extrabold text-brand-primary">✓</span>
                    <span><strong className="text-slate-900">Trang học chi tiết từng bài:</strong> Nhúng video YouTube, tóm tắt IPA &amp; đánh dấu tiến độ tự lưu.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-brand-soft text-xs font-extrabold text-brand-primary">✓</span>
                    <span><strong className="text-slate-900">Miễn phí học liệu thực hành:</strong> Tờ PDF tóm tắt 1 trang A4 + Mini Workbook có đáp án.</span>
                  </li>
                </ul>
                <div className="flex flex-wrap gap-3.5">
                  <a href="#dang-ky" className="btn-brand rounded-2xl px-7 py-4 text-sm sm:text-base font-bold">
                    🎁 Nhận Lộ Trình &amp; PDF Miễn Phí →
                  </a>
                  <Link to="/test" className="rounded-2xl border border-slate-300 bg-white px-7 py-4 text-sm sm:text-base font-bold text-slate-800 shadow-xs hover:border-brand-primary hover:text-brand-primary transition">
                    🎯 Test Trình Độ Nhanh (2 Phút)
                  </Link>
                </div>
              </div>

          <div className="lg:col-span-5">
            <div className="surface-elevated p-6 sm:p-7">
              <div className="rounded-2xl bg-brand-hero p-6 text-white mb-5 shadow-md">
                <div className="font-mono-code text-[11px] font-bold uppercase tracking-widest opacity-80">
                  BẢN ĐỒ HỌC TẬP {totalLessons} NGÀY
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-bold mt-1.5">Chọn Trực Tiếp 1 Trong 6 Cấp Độ</h2>
                <p className="text-xs sm:text-sm opacity-90 mt-1">Mỗi cấp độ có trang riêng, bài Test 5 câu &amp; bảng theo dõi tiến độ</p>
              </div>
              <div className="grid gap-2.5">
                {levels.map((lv) => (
                  <Link
                    key={lv.code}
                    to={`/level/${lv.slug}`}
                    className="group flex items-center justify-between rounded-2xl border border-slate-200/90 bg-slate-50/70 px-4 py-3 text-sm font-bold text-slate-800 hover:border-brand-primary hover:bg-white hover:shadow-md transition"
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: lv.color }} />
                      <span className="group-hover:text-brand-primary transition">{lv.vi_name}</span>
                    </span>
                    <span className="rounded-full px-3 py-1 text-xs font-extrabold" style={{ backgroundColor: lv.badge_bg, color: lv.color }}>
                      {lv.cefr} • {lv.lessons?.length || lv.lesson_count} bài →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

              {/* S02: 4-STEP METHOD */ }
              < section className = "border-y border-slate-200/80 bg-white py-16" >
              <div className="w-full px-5 sm:px-8 lg:px-12">
                <div className="mx-auto max-w-2xl text-center mb-12">
                  <span className="inline-block rounded-full border border-brand-soft bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-primary mb-3">
                    ⚙️ Cơ chế học 4 bước
                  </span>
                  <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
                    Hệ Sinh Thái "15 Phút Mỗi Ngày" Chuẩn Oxford
                  </h2>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    ["🎬", "BƯỚC 01 • 10 PHÚT", "Học sâu trên YouTube", "Giải mã ngữ pháp 3 bước cực dễ hiểu + từ vựng theo cụm sát trang Student's Book."],
                    ["🎙️", "BƯỚC 02 • 3 PHÚT", "Luyện nói Shadowing", "Nghe & đọc đuổi theo Audio chuẩn Oxford để chỉnh âm đuôi, trọng âm và ngữ điệu."],
                    ["📄", "BƯỚC 03 • 2 PHÚT", "Chốt bài bằng PDF", "Mở tờ Cheat-Sheet 1 trang A4 + làm nhanh 5 câu Mini Workbook có đáp án."],
                    ["📱", "BƯỚC 04 • MỖI TỐI", "Ôn phản xạ TikTok/Reels", "Xem video 60s sửa lỗi kinh điển & comment mini-quiz duy trì chuỗi 198 ngày."],
                  ].map(([icon, tag, title, desc]) => (
              <div key={tag} className="surface-card surface-card-hover p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-2xl">{icon}</span>
                  <span className="font-mono-code rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-bold text-slate-600">{tag}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{desc}</p>
              </div>
                  ))}
              </div>
        </div>
    </section>

      {/* S03: INTERACTIVE 6-LEVEL ROADMAP */}
      <section className="py-16" id="lo-trinh">
        <div className="w-full px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center mb-10">
            <span className="inline-block rounded-full border border-brand-soft bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-primary mb-3">
              🗺️ Khám phá trọn bộ {totalLessons} bài học
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 mb-3">
              Lộ Trình Chi Tiết 6 Cấp Độ (A0 → C1)
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">Chọn tab cấp độ để lọc bài học hoặc bấm vào từng bài để mở trang học chi tiết.</p>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 mb-7">
            {levels.map((lv) => {
              const active = lv.code === activeLevel.code;
              const tabBtnClass = active
                ? "flex items-center gap-2 rounded-2xl border border-transparent px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-lg transition cursor-pointer"
                : "flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-600 hover:border-slate-300 hover:bg-slate-50 transition cursor-pointer";
              const tabBadgeClass = active
                ? "rounded-full px-2 py-0.5 text-[11px] font-extrabold bg-white/20 text-white"
                : "rounded-full px-2 py-0.5 text-[11px] font-extrabold bg-slate-100 text-slate-600";

              return (
                <button
                  key={lv.code}
                  type="button"
                  onClick={() => {
                    setActiveCode(lv.code);
                    setSearch("");
                  }}
                  className={tabBtnClass}
                  style={active ? { backgroundColor: lv.color } : undefined}
                >
                  <span>{lv.vi_name}</span>
                  <span className={tabBadgeClass}>{lv.cefr}</span>
                </button>
              );
            })}
          </div>

          <div className="surface-elevated p-6 sm:p-8">
            <div className="grid gap-6 border-b border-slate-200/80 pb-7 mb-7 lg:grid-cols-12 items-start">
              <div className="lg:col-span-7">
                <span className="inline-block rounded-full px-3.5 py-1 text-xs font-extrabold mb-3" style={{ backgroundColor: activeLevel.badge_bg, color: activeLevel.color }}>
                  {activeLevel.vi_name} ({activeLevel.cefr}) • Ngày {String(activeLevel.start_day).padStart(3, "0")} – {String(activeLevel.end_day).padStart(3, "0")}
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 mb-2">{activeLevel.book_title}</h3>
                <p className="text-sm text-slate-600 mb-5 leading-relaxed">
                  <strong className="text-slate-900">Quà tặng kèm cấp độ:</strong> {activeLevel.gift_desc}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/ level / ${ activeLevel.slug }`}
                    className="rounded-xl px-5 py-3 text-sm font-bold text-white shadow-md hover:opacity-95 transition"
                    style={{ backgroundColor: activeLevel.color }}
                  >
                    🚀 Mở Trang Chi Tiết {activeLevel.vi_name} →
                  </Link>
                  <a
                    href="/materials/L1-1A.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-white hover:border-slate-300 transition"
                  >
                    📄 Xem PDF Mẫu (L1-1A)
                  </a>
                </div>
              </div>
              <div className="lg:col-span-5 grid gap-3">
                <div className="rounded-2xl border border-slate-200/90 bg-slate-50/80 p-4 text-xs sm:text-sm leading-relaxed">
                  <div className="font-extrabold uppercase tracking-wide text-slate-400 text-[11px] mb-1">🎯 Bạn đang ở đây nếu...</div>
                  {activeLevel.entry_desc}
                </div>
                <div className="rounded-2xl border p-4 text-xs sm:text-sm leading-relaxed" style={{ borderColor: activeLevel.color_border, backgroundColor: activeLevel.color_soft }}>
                  <div className="font-extrabold uppercase tracking-wide text-[11px] mb-1" style={{ color: activeLevel.color }}>
                    🏆 Kết quả sau {activeLevel.lessons?.length || activeLevel.lesson_count} bài:
                  </div>
                  {activeLevel.outcome_desc}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <strong className="font-display text-base text-slate-900">
                📚 Hiển thị {filteredLessons.length}/{activeLevel.lessons?.length || 0} bài học
              </strong>
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm nhanh ngữ pháp, từ vựng, số bài (VD: past simple, 1A)..."
                className="w-full sm:w-96 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-brand-primary focus:bg-white focus:outline-none transition"
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 max-h-[600px] overflow-y-auto pr-2">
              {filteredLessons.map((les) => (
                <LessonCard key={les.lead_code} lesson={les} level={activeLevel} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* S04: PLACEMENT QUIZ */}
      <section className="bg-brand-hero py-16 text-white" id="test-trinh-do">
        <div className="w-full px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center mb-10">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-teal-200 mb-3">
              🎯 Chẩn đoán trình độ tức thì
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold mb-2">
              Test Nhanh 6 Câu (A0 → C1) Chọn Đúng Cấp Độ Bắt Đầu
            </h2>
            <p className="text-white/80 text-sm sm:text-base">Hệ thống tự chấm điểm, giải thích đáp án và dẫn thẳng vào đúng trang Level của bạn.</p>
          </div>
          <QuizEngine questions={placementQuiz} mode="placement" levels={levels} />
        </div>
      </section>

      {/* S05: FAQ */}
      <section className="py-16 bg-white border-b border-slate-200" id="faq">
        <div className="mx-auto max-w-4xl px-5 sm:px-8">
          <div className="text-center mb-10">
            <span className="inline-block rounded-full border border-brand-soft bg-brand-soft px-4 py-1.5 text-xs font-bold text-brand-primary mb-3">❓ Hỏi đáp</span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">Những Câu Hỏi Thường Gặp</h2>
          </div>
          <div className="grid gap-3.5">
            {HOME_FAQS.map((f, i) => (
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
      </section>

      {/* S06: LEAD CAPTURE FORM */}
      <section className="bg-brand-hero py-16 text-white" id="dang-ky">
        <div className="w-full px-5 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-2xl text-center mb-10">
            <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-bold text-teal-200 mb-3">
              🚀 Bắt đầu Ngày 01 ngay hôm nay
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold mb-2">
              Nhận Trọn Bộ Lộ Trình 6 Cấp Độ &amp; PDF Starter Kit Miễn Phí
            </h2>
            <p className="text-white/80 text-sm sm:text-base">Điền thông tin để mở khóa tài liệu và lưu đăng ký trực tiếp trên hệ thống.</p>
          </div>
          <LeadCaptureForm defaultLevelCode="L1" sourceRoute="/" levels={levels} />
        </div>
      </section>
    </div>
  );
}
