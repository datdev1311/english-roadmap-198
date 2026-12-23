import { useLevels, useLevelThemeAndSeo, usePlacementQuiz } from "../hooks/useCurriculum";
import { QuizEngine } from "../components/quiz/QuizEngine";

export function PlacementTestPage() {
  useLevelThemeAndSeo(null, {
    title: "Test Trình Độ Tiếng Anh Nhanh (A0 → C1) — English Roadmap 198",
    desc: "6 câu hỏi trắc nghiệm chuẩn Oxford giúp bạn biết chính xác mình nên bắt đầu từ Level mấy trong lộ trình 6 cấp độ.",
  });

  const { data: levels = [] } = useLevels(false);
  const { data: questions = [] } = usePlacementQuiz();

  return (
    <section className="min-h-[75vh] bg-brand-hero py-16 text-white">
      <div className="w-full px-5 sm:px-8 lg:px-12">
        <div className="mx-auto max-w-2xl text-center mb-10">
          <span className="inline-block rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-extrabold text-teal-200 mb-3">
            🎯 Mini Placement Test Chuẩn Oxford (2 Phút)
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mb-3">
            Xác Định Đúng Cấp Độ Tiếng Anh Của Bạn (A0 → C1)
          </h1>
          <p className="text-sm sm:text-base text-white/80">
            Hoàn thành 6 câu hỏi đại diện cho 6 cuốn New English File — hệ thống sẽ chỉ ra điểm yếu ngữ pháp và gợi ý ngay trang cấp độ phù hợp nhất.
          </p>
        </div>
        <QuizEngine questions={questions} mode="placement" levels={levels} />
      </div>
    </section>
  );
}

