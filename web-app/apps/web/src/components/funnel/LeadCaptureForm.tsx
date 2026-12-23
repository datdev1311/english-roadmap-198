import { useState, type FormEvent } from "react";
import { leadSubmitSchema, type LevelCode, type LevelDTO } from "@english/shared";
import { useSubmitLead } from "../../hooks/useCurriculum";
import { captureUtmFromUrl, trackLeadConversion } from "../../lib/analytics";

interface LeadCaptureFormProps {
  defaultLevelCode: LevelCode;
  sourceRoute: string;
  levels?: LevelDTO[];
  lockLevel?: boolean;
  ctaLabel?: string;
}

export function LeadCaptureForm({
  defaultLevelCode,
  sourceRoute,
  levels = [],
  lockLevel = false,
  ctaLabel,
}: LeadCaptureFormProps) {
  const [fullName, setFullName] = useState("");
  const [contact, setContact] = useState("");
  const [levelCode, setLevelCode] = useState<LevelCode>(defaultLevelCode);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedInfo, setSubmittedInfo] = useState<{ name: string; level: LevelCode; via: string } | null>(null);

  const mutation = useSubmitLead();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    const utm = captureUtmFromUrl();
    const targetLevel = lockLevel ? defaultLevelCode : levelCode;

    const parsed = leadSubmitSchema.safeParse({
      full_name: fullName,
      contact,
      level_code: targetLevel,
      source_route: sourceRoute,
      utm_source: utm.utm_source,
      utm_medium: utm.utm_medium || null,
      utm_campaign: utm.utm_campaign || null,
      utm_content: utm.utm_content || targetLevel,
    });

    if (!parsed.success) {
      const firstErr = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      setFormError(firstErr || "Vui lòng kiểm tra lại thông tin.");
      return;
    }

    try {
      const res = await mutation.mutateAsync(parsed.data);
      trackLeadConversion(targetLevel, utm.utm_source);
      setSubmittedInfo({ name: parsed.data.full_name, level: targetLevel, via: res.via });
      setFullName("");
      setContact("");
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Gửi đăng ký thất bại.");
    }
  }

  return (
    <>
        <div className="mx-auto max-w-xl surface-elevated p-7 sm:p-10 text-slate-900">
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">Họ và tên của bạn *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ví dụ: Nguyễn Minh Anh"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm transition focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-800 mb-1.5">Email nhận tài liệu (hoặc Số Zalo) *</label>
              <input
                type="text"
                required
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="VD: minhanh@gmail.com hoặc 09xx.xxx.xxx"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm transition focus:border-brand-primary focus:bg-white focus:ring-4 focus:ring-slate-900/5 focus:outline-none"
              />
            </div>

            {!lockLevel && levels.length > 0 && (
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">Cấp độ bạn muốn bắt đầu *</label>
                <select
                  value={levelCode}
                  onChange={(e) => setLevelCode(e.target.value as LevelCode)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-sm transition focus:border-brand-primary focus:bg-white focus:outline-none"
                >
                  {levels.map((lv) => (
                    <option key={lv.code} value={lv.code}>
                      {lv.vi_name} ({lv.cefr} • {lv.lesson_count} bài)
                    </option>
                  ))}
                </select>
              </div>
            )}

            {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">
                  ⚠️ {formError}
                </div>
          )}

                <button
                  type="submit"
                  disabled={mutation.isPending}
                  className="btn-brand w-full rounded-xl py-4 text-base font-extrabold disabled:opacity-60 cursor-pointer mt-1"
                >
                  {mutation.isPending
                    ? "⏳ Đang lưu đăng ký lên Supabase..."
                    : ctaLabel || `🎁 GỬI BỘ TÀI LIỆU ${lockLevel ? defaultLevelCode : "198 NGÀY"} CHO TÔI NGAY!`}
                </button>

                <p className="text-center text-xs text-slate-500">
                  🔒 Xác thực Zod + lưu bảo mật trên Supabase Postgres (RLS bảo vệ).
                </p>
              </form>
      </div>

        {submittedInfo && (
          <div
            className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 backdrop-blur-xs p-5"
            onClick={() => setSubmittedInfo(null)}
          >
            <div
              className="w-full max-w-md surface-elevated p-8 text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-5xl mb-3">🎉</div>
                <h3 className="font-display text-2xl font-bold text-slate-900 mb-2">
                  Đăng Ký Thành Công ({submittedInfo.level})!
                </h3>
                  <p className="text-sm text-slate-600 mb-5 leading-relaxed">
                    Cảm ơn <strong>{submittedInfo.name}</strong>! Bộ tài liệu khởi đầu cho cấp độ{" "}
                    <strong>{submittedInfo.level}</strong> đã sẵn sàng cho bạn.
                  </p>
                  <div className="grid gap-2.5">
                    <a
                      href="/materials/L1-1A.html"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-brand rounded-xl px-4 py-3.5 text-sm font-bold"
                    >
                      📄 1. Mở &amp; In Tờ PDF Mẫu Bài 1A (L1-1A)
                    </a>
                    <button
                      type="button"
                      onClick={() => setSubmittedInfo(null)}
                      className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:border-brand-primary cursor-pointer"
                    >
                      🗺️ 2. Tiếp Tục Khám Phá Lộ Trình
                    </button>
                  </div>
                    <p className="text-xs text-emerald-700 mt-4 font-semibold">
                      ✅ Đã đồng bộ an toàn lên Supabase ({submittedInfo.via === "api" ? "Node.js API" : "Direct REST"}).
                    </p>
                  </div>
                </div>
      )}
              </>
              );
}
