export type LevelCode = "L1" | "L2" | "L3" | "L4" | "L5" | "L6";

export type LevelSlug =
  | "beginner"
  | "elementary"
  | "pre-intermediate"
  | "intermediate"
  | "upper-intermediate"
  | "advanced";

export interface PainPoint {
  title: string;
  desc: string;
}

export interface MasteryPillar {
  icon: string;
  title: string;
  desc: string;
}

export interface OfferItem {
  name: string;
  price: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface LessonDTO {
  id: number;
  day_number: number;
  level_code: LevelCode;
  file_unit: string;
  lesson_code: string;
  lead_code: string;
  page_ref: string;
  title: string;
  grammar: string;
  vocab: string;
  pronunciation: string;
  youtube_url: string | null;
  tiktok_url: string | null;
  fb_reels_url: string | null;
  pdf_url: string | null;
  is_published: boolean;
}

export interface QuizQuestionDTO {
  id: number;
  scope: "placement" | "level";
  level_code: LevelCode | null;
  sort_order: number;
  level_label: string | null;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface LevelDTO {
  code: LevelCode;
  level_num: number;
  slug: LevelSlug;
  vi_name: string;
  vi_tag: string;
  cefr: string;
  book_title: string;
  color: string;
  color_dark: string;
  color_soft: string;
  color_border: string;
  badge_bg: string;
  hero_grad: string;
  start_day: number;
  end_day: number;
  lesson_count: number;
  entry_desc: string;
  outcome_desc: string;
  gift_desc: string;
  badge_text: string;
  headline: string;
  subheadline: string;
  bullets: string[];
  pains_title: string;
  pains: PainPoint[];
  pillars: MasteryPillar[];
  offer_items: OfferItem[];
  faqs: FaqItem[];
  seo_title: string;
  seo_description: string;
}

export interface LevelSummaryDTO extends LevelDTO {
  lessons?: LessonDTO[];
}

export interface LevelDetailResponseDTO {
  level: LevelDTO;
  lessons: LessonDTO[];
  quiz: QuizQuestionDTO[];
  prevLevel: { code: LevelCode; slug: LevelSlug; vi_name: string; cefr: string } | null;
  nextLevel: { code: LevelCode; slug: LevelSlug; vi_name: string; cefr: string } | null;
}

export interface LessonDetailResponseDTO {
  lesson: LessonDTO;
  level: LevelDTO;
  prevLesson: Pick<LessonDTO, "lead_code" | "lesson_code" | "title" | "day_number"> | null;
  nextLesson: Pick<LessonDTO, "lead_code" | "lesson_code" | "title" | "day_number"> | null;
}

export interface LeadRecordDTO {
  id: number;
  full_name: string;
  contact: string;
  level_code: LevelCode;
  source_route: string;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_content: string | null;
  created_at: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: Record<string, unknown>;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

