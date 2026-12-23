import { z } from "zod";

function isHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function isRelativeAssetPath(value: string): boolean {
  return (
    (value.startsWith("/") || value.startsWith("./") || value.startsWith("../")) &&
    !value.startsWith("//") &&
    !/\s/.test(value)
  );
}

const optionalUrl = z
  .string()
  .trim()
  .nullable()
  .optional()
  .refine(
    (val) => !val || isHttpUrl(val),
    "Đường dẫn phải là URL hợp lệ (http:// hoặc https://...)"
  )
  .transform((val) => (val === undefined ? undefined : val === "" ? null : val));

const optionalResourcePath = z
  .string()
  .trim()
  .nullable()
  .optional()
  .refine(
    (val) => !val || isHttpUrl(val) || isRelativeAssetPath(val),
    "Đường dẫn PDF phải là URL hợp lệ (https://...) hoặc đường dẫn nội bộ (/..., ./..., ../...)"
  )
  .transform((val) => (val === undefined ? undefined : val === "" ? null : val));

export const lessonMediaUpdateSchema = z.object({
  youtube_url: optionalUrl,
  tiktok_url: optionalUrl,
  fb_reels_url: optionalUrl,
  pdf_url: optionalResourcePath,
  is_published: z.boolean().optional(),
});

export type LessonMediaUpdateInput = z.infer<typeof lessonMediaUpdateSchema>;

