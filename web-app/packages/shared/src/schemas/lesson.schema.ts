import { z } from "zod";

const optionalUrl = z
  .union([
    z.string().trim().url("Đường dẫn phải là URL hợp lệ (https://...)"),
    z.string().trim().startsWith("/", "Đường dẫn nội bộ phải bắt đầu bằng /"),
    z.literal(""),
    z.null(),
  ])
  .optional()
  .transform((val) => (val === "" ? null : val));

export const lessonMediaUpdateSchema = z.object({
  youtube_url: optionalUrl,
  tiktok_url: optionalUrl,
  fb_reels_url: optionalUrl,
  pdf_url: optionalUrl,
  is_published: z.boolean().optional(),
});

export type LessonMediaUpdateInput = z.infer<typeof lessonMediaUpdateSchema>;

