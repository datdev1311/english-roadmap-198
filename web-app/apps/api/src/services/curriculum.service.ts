import {
  SLUG_TO_LEVEL_CODE,
  type LessonDTO,
  type LessonDetailResponseDTO,
  type LevelCode,
  type LevelDTO,
  type LevelDetailResponseDTO,
  type LevelSummaryDTO,
  type QuizQuestionDTO,
} from "@english/shared";
import { supabasePublic } from "../config/supabase.js";
import { createHttpError } from "../middlewares/index.js";

const CACHE_TTL_MS = 5 * 60 * 1000;

interface CacheBundle {
  loadedAt: number;
  levels: LevelDTO[];
  lessons: LessonDTO[];
  quizzes: QuizQuestionDTO[];
}

let cache: CacheBundle | null = null;

export function clearCurriculumCache() {
  cache = null;
}

async function loadBundle(): Promise<CacheBundle> {
  if (cache && Date.now() - cache.loadedAt < CACHE_TTL_MS) {
    return cache;
  }

  const [levelsRes, lessonsRes, quizzesRes] = await Promise.all([
    supabasePublic.from("levels").select("*").order("level_num", { ascending: true }),
    supabasePublic.from("lessons").select("*").order("day_number", { ascending: true }),
    supabasePublic.from("quiz_questions").select("*").order("sort_order", { ascending: true }),
  ]);

  if (levelsRes.error) throw createHttpError(502, "SUPABASE_READ_ERROR", levelsRes.error.message);
  if (lessonsRes.error) throw createHttpError(502, "SUPABASE_READ_ERROR", lessonsRes.error.message);
  if (quizzesRes.error) throw createHttpError(502, "SUPABASE_READ_ERROR", quizzesRes.error.message);

  cache = {
    loadedAt: Date.now(),
    levels: (levelsRes.data ?? []) as LevelDTO[],
    lessons: (lessonsRes.data ?? []) as LessonDTO[],
    quizzes: (quizzesRes.data ?? []) as QuizQuestionDTO[],
  };
  return cache;
}

export async function getAllLevels(includeLessons = false): Promise<LevelSummaryDTO[]> {
  const bundle = await loadBundle();
  if (!includeLessons) return bundle.levels;

  const byLevel = new Map<LevelCode, LessonDTO[]>();
  for (const les of bundle.lessons) {
    const arr = byLevel.get(les.level_code) ?? [];
    arr.push(les);
    byLevel.set(les.level_code, arr);
  }

  return bundle.levels.map((lv) => ({
    ...lv,
    lessons: byLevel.get(lv.code) ?? [],
  }));
}

export async function getLevelDetail(slugOrCode: string): Promise<LevelDetailResponseDTO> {
  const code = SLUG_TO_LEVEL_CODE[slugOrCode.toLowerCase()];
  if (!code) {
    throw createHttpError(404, "LEVEL_NOT_FOUND", `Không tìm thấy cấp độ "${slugOrCode}".`);
  }

  const bundle = await loadBundle();
  const idx = bundle.levels.findIndex((x) => x.code === code);
  if (idx === -1) {
    throw createHttpError(404, "LEVEL_NOT_FOUND", `Không tìm thấy dữ liệu cấp độ "${code}".`);
  }

  const level = bundle.levels[idx];
  const prev = idx > 0 ? bundle.levels[idx - 1] : null;
  const next = idx < bundle.levels.length - 1 ? bundle.levels[idx + 1] : null;

  return {
    level,
    lessons: bundle.lessons.filter((l) => l.level_code === code),
    quiz: bundle.quizzes.filter((q) => q.scope === "level" && q.level_code === code),
    prevLevel: prev ? { code: prev.code, slug: prev.slug, vi_name: prev.vi_name, cefr: prev.cefr } : null,
    nextLevel: next ? { code: next.code, slug: next.slug, vi_name: next.vi_name, cefr: next.cefr } : null,
  };
}

export async function getLessonDetail(leadCode: string): Promise<LessonDetailResponseDTO> {
  const normalized = leadCode.trim().toUpperCase();
  const bundle = await loadBundle();
  const idx = bundle.lessons.findIndex((l) => l.lead_code.toUpperCase() === normalized);
  if (idx === -1) {
    throw createHttpError(404, "LESSON_NOT_FOUND", `Không tìm thấy bài học mã "${leadCode}".`);
  }

  const lesson = bundle.lessons[idx];
  const level = bundle.levels.find((lv) => lv.code === lesson.level_code);
  if (!level) {
    throw createHttpError(404, "LEVEL_NOT_FOUND", `Không tìm thấy cấp độ "${lesson.level_code}".`);
  }

  const prev = idx > 0 ? bundle.lessons[idx - 1] : null;
  const next = idx < bundle.lessons.length - 1 ? bundle.lessons[idx + 1] : null;

  return {
    lesson,
    level,
    prevLesson: prev
      ? { lead_code: prev.lead_code, lesson_code: prev.lesson_code, title: prev.title, day_number: prev.day_number }
      : null,
    nextLesson: next
      ? { lead_code: next.lead_code, lesson_code: next.lesson_code, title: next.title, day_number: next.day_number }
      : null,
  };
}

export async function getPlacementQuiz(): Promise<QuizQuestionDTO[]> {
  const bundle = await loadBundle();
  return bundle.quizzes.filter((q) => q.scope === "placement");
}

