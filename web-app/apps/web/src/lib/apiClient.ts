import {
  SLUG_TO_LEVEL_CODE,
  type ApiError,
  type ApiSuccess,
  type LeadRecordDTO,
  type LeadSubmitInput,
  type LessonDTO,
  type LessonDetailResponseDTO,
  type LessonMediaUpdateInput,
  type LevelDTO,
  type LevelDetailResponseDTO,
  type LevelSummaryDTO,
  type QuizQuestionDTO,
} from "@english/shared";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "/api/v1";
const SB_URL = import.meta.env.VITE_SUPABASE_URL || "";
const SB_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "";

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  const json = (await res.json()) as ApiSuccess<T> | ApiError;
  if (!res.ok || !json.success) {
    const msg = !json.success ? json.error.message : `HTTP ${res.status}`;
    throw new Error(msg);
  }
  return json.data;
}

// Standalone Supabase REST fallback (when deploying apps/web without Node API)
async function sbGet<T>(path: string): Promise<T> {
  const res = await fetch(`${SB_URL}/rest/v1/${path}`, {
    headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` },
  });
  if (!res.ok) throw new Error(`Supabase GET ${path} failed (${res.status})`);
  return res.json();
}

export const apiClient = {
  async getLevels(includeLessons = false): Promise<LevelSummaryDTO[]> {
    try {
      return await apiFetch<LevelSummaryDTO[]>(`/levels${includeLessons ? "?include=lessons" : ""}`);
    } catch {
      const levels = await sbGet<LevelDTO[]>("levels?select=*&order=level_num.asc");
      if (!includeLessons) return levels;
      const lessons = await sbGet<LessonDTO[]>("lessons?select=*&order=day_number.asc");
      return levels.map((lv) => ({
        ...lv,
        lessons: lessons.filter((l) => l.level_code === lv.code),
      }));
    }
  },

  async getLevelDetail(slug: string): Promise<LevelDetailResponseDTO> {
    try {
      return await apiFetch<LevelDetailResponseDTO>(`/levels/${encodeURIComponent(slug)}`);
    } catch {
      const code = SLUG_TO_LEVEL_CODE[slug.toLowerCase()];
      const [levels, lessons, quiz] = await Promise.all([
        sbGet<LevelDTO[]>("levels?select=*&order=level_num.asc"),
        sbGet<LessonDTO[]>(`lessons?select=*&level_code=eq.${code}&order=day_number.asc`),
        sbGet<QuizQuestionDTO[]>(`quiz_questions?select=*&scope=eq.level&level_code=eq.${code}&order=sort_order.asc`),
      ]);
      const idx = levels.findIndex((x) => x.code === code);
      const level = levels[idx];
      if (!level) throw new Error(`Không tìm thấy cấp độ ${slug}`);
      const prev = idx > 0 ? levels[idx - 1] : null;
      const next = idx < levels.length - 1 ? levels[idx + 1] : null;
      return {
        level,
        lessons,
        quiz,
        prevLevel: prev ? { code: prev.code, slug: prev.slug, vi_name: prev.vi_name, cefr: prev.cefr } : null,
        nextLevel: next ? { code: next.code, slug: next.slug, vi_name: next.vi_name, cefr: next.cefr } : null,
      };
    }
  },

  async getLessonDetail(leadCode: string): Promise<LessonDetailResponseDTO> {
    try {
      return await apiFetch<LessonDetailResponseDTO>(`/lessons/${encodeURIComponent(leadCode)}`);
    } catch {
      const [levels, lessons] = await Promise.all([
        sbGet<LevelDTO[]>("levels?select=*&order=level_num.asc"),
        sbGet<LessonDTO[]>("lessons?select=*&order=day_number.asc"),
      ]);
      const norm = leadCode.toUpperCase();
      const idx = lessons.findIndex((l) => l.lead_code.toUpperCase() === norm);
      if (idx === -1) throw new Error(`Không tìm thấy bài học ${leadCode}`);
      const lesson = lessons[idx];
      const level = levels.find((lv) => lv.code === lesson.level_code)!;
      const prev = idx > 0 ? lessons[idx - 1] : null;
      const next = idx < lessons.length - 1 ? lessons[idx + 1] : null;
      return {
        lesson,
        level,
        prevLesson: prev ? { lead_code: prev.lead_code, lesson_code: prev.lesson_code, title: prev.title, day_number: prev.day_number } : null,
        nextLesson: next ? { lead_code: next.lead_code, lesson_code: next.lesson_code, title: next.title, day_number: next.day_number } : null,
      };
    }
  },

  async getPlacementQuiz(): Promise<QuizQuestionDTO[]> {
    try {
      return await apiFetch<QuizQuestionDTO[]>("/quizzes/placement");
    } catch {
      return sbGet<QuizQuestionDTO[]>("quiz_questions?select=*&scope=eq.placement&order=sort_order.asc");
    }
  },

  async submitLead(payload: LeadSubmitInput): Promise<{ accepted: boolean; via: "api" | "supabase" }> {
    try {
      await apiFetch("/leads", { method: "POST", body: JSON.stringify(payload) });
      return { accepted: true, via: "api" };
    } catch {
      const res = await fetch(`${SB_URL}/rest/v1/leads`, {
        method: "POST",
        headers: {
          apikey: SB_KEY,
          Authorization: `Bearer ${SB_KEY}`,
          "Content-Type": "application/json",
          Prefer: "return=minimal",
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Không thể gửi đăng ký. Vui lòng thử lại.");
      return { accepted: true, via: "supabase" };
    }
  },

  async adminUpdateLesson(leadCode: string, patch: LessonMediaUpdateInput, adminKey: string): Promise<LessonDTO> {
    return apiFetch<LessonDTO>(`/admin/lessons/${encodeURIComponent(leadCode)}`, {
      method: "PATCH",
      headers: { "x-admin-key": adminKey },
      body: JSON.stringify(patch),
    });
  },

  async adminListLeads(adminKey: string, levelCode?: string): Promise<LeadRecordDTO[]> {
    const qs = levelCode ? `?level=${encodeURIComponent(levelCode)}` : "";
    return apiFetch<LeadRecordDTO[]>(`/admin/leads${qs}`, {
      headers: { "x-admin-key": adminKey },
    });
  },
};

