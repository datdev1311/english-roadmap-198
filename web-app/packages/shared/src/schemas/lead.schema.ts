import { z } from "zod";

export const levelCodeSchema = z.enum(["L1", "L2", "L3", "L4", "L5", "L6"]);

export const leadSubmitSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập họ và tên")
    .max(150, "Họ tên tối đa 150 ký tự"),
  contact: z
    .string()
    .trim()
    .min(3, "Vui lòng nhập Email hoặc Số Zalo hợp lệ")
    .max(200, "Thông tin liên hệ quá dài"),
  level_code: levelCodeSchema,
  source_route: z.string().trim().max(120).optional().default("/"),
  utm_source: z.string().trim().max(100).nullable().optional(),
  utm_medium: z.string().trim().max(100).nullable().optional(),
  utm_campaign: z.string().trim().max(120).nullable().optional(),
  utm_content: z.string().trim().max(120).nullable().optional(),
});

export type LeadSubmitInput = z.infer<typeof leadSubmitSchema>;

