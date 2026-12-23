import type { LeadSubmitInput } from "@english/shared";
import { env } from "../config/env.js";
import { supabasePublic } from "../config/supabase.js";
import { createHttpError } from "../middlewares/index.js";

export async function submitLead(input: LeadSubmitInput) {
  // Uses publishable key + insert without .select() so anon RLS (INSERT-only) is respected
  const { error } = await supabasePublic.from("leads").insert({
    full_name: input.full_name,
    contact: input.contact,
    level_code: input.level_code,
    source_route: input.source_route || "/",
    utm_source: input.utm_source || "direct",
    utm_medium: input.utm_medium || null,
    utm_campaign: input.utm_campaign || null,
    utm_content: input.utm_content || input.level_code,
  });

  if (error) {
    throw createHttpError(502, "LEAD_INSERT_ERROR", `Không thể lưu đăng ký: ${error.message}`);
  }

  // Fire-and-forget optional automation webhook (n8n / Make / Google Sheet / Zalo OA)
  if (env.LEAD_WEBHOOK_URL) {
    fetch(env.LEAD_WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, submitted_at: new Date().toISOString() }),
    }).catch((err) => console.warn("[Lead Webhook Warning]", err?.message || err));
  }

  return {
    accepted: true,
    level_code: input.level_code,
    submitted_at: new Date().toISOString(),
  };
}

