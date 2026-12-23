import type { LeadRecordDTO, LessonDTO, LessonMediaUpdateInput } from "@english/shared";
import { getSupabaseAdmin } from "../config/supabase.js";
import { createHttpError } from "../middlewares/index.js";
import { clearCurriculumCache } from "./curriculum.service.js";

export async function updateLessonMedia(leadCode: string, patch: LessonMediaUpdateInput): Promise<LessonDTO> {
  const admin = getSupabaseAdmin();
  const normalized = leadCode.trim().toUpperCase();

  const { data, error } = await admin
    .from("lessons")
    .update(patch)
    .eq("lead_code", normalized)
    .select("*")
    .single();

  if (error) {
    throw createHttpError(400, "LESSON_UPDATE_FAILED", error.message);
  }
  if (!data) {
    throw createHttpError(404, "LESSON_NOT_FOUND", `Không tìm thấy bài học "${leadCode}".`);
  }

  clearCurriculumCache();
  return data as LessonDTO;
}

export async function listLeads(filters: { level_code?: string; limit?: number }): Promise<LeadRecordDTO[]> {
  const admin = getSupabaseAdmin();
  let query = admin
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(Math.min(filters.limit || 200, 1000));

  if (filters.level_code) {
    query = query.eq("level_code", filters.level_code.toUpperCase());
  }

  const { data, error } = await query;
  if (error) {
    throw createHttpError(502, "LEADS_FETCH_FAILED", error.message);
  }
  return (data ?? []) as LeadRecordDTO[];
}

