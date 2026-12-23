import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { LeadRecordDTO, LessonDTO, LevelCode } from "@english/shared";
import { useLevels, useLevelThemeAndSeo } from "../hooks/useCurriculum";
import { apiClient } from "../lib/apiClient";

export function AdminDashboardPage() {
  useLevelThemeAndSeo(null, {
    title: "Admin CMS — Quản Lý 198 Bài Học & Leads | English Roadmap 198",
    desc: "Cập nhật link YouTube, TikTok, Facebook Reels, PDF và xuất danh sách học viên đăng ký.",
  });

  const queryClient = useQueryClient();
  const { data: levels = [] } = useLevels(true);
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem("english_admin_key") || "");
  const [tab, setTab] = useState<"lessons" | "leads">("lessons");
  const [filterLevel, setFilterLevel] = useState<LevelCode | "ALL">("L1");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Record<string, { youtube_url: string; tiktok_url: string; fb_reels_url: string; pdf_url: string }>>({});
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [leads, setLeads] = useState<LeadRecordDTO[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);

  const allLessons: LessonDTO[] = levels.flatMap((lv) => lv.lessons || []);
  const q = search.trim().toLowerCase();
  const visibleLessons = allLessons.filter((l) => {
    const lvMatch = filterLevel === "ALL" || l.level_code === filterLevel;
    const qMatch = !q || l.lead_code.toLowerCase().includes(q) || l.title.toLowerCase().includes(q);
    return lvMatch && qMatch;
  });

  function saveKey(val: string) {
    setAdminKey(val);
    sessionStorage.setItem("english_admin_key", val);
  }

  function getDraft(les: LessonDTO) {
    return (
      editing[les.lead_code] || {
        youtube_url: les.youtube_url || "",
        tiktok_url: les.tiktok_url || "",
        fb_reels_url: les.fb_reels_url || "",
        pdf_url: les.pdf_url || "",
      }
    );
  }

  function updateDraft(les: LessonDTO, field: "youtube_url" | "tiktok_url" | "fb_reels_url" | "pdf_url", val: string) {
    const cur = getDraft(les);
    setEditing((prev) => ({ ...prev, [les.lead_code]: { ...cur, [field]: val } }));
  }

  async function handleSaveLesson(les: LessonDTO) {
    setStatusMsg(null);
    if (!adminKey) {
      setStatusMsg({ type: "err", text: "Vui lòng nhập Admin API Key (x-admin-key) trước khi lưu." });
      return;
    }
    try {
      const draft = getDraft(les);
      await apiClient.adminUpdateLesson(les.lead_code, draft, adminKey);
      await queryClient.invalidateQueries({ queryKey: ["levels"] });
      await queryClient.invalidateQueries({ queryKey: ["level"] });
      await queryClient.invalidateQueries({ queryKey: ["lesson", les.lead_code] });
      setStatusMsg({ type: "ok", text: `✅ Đã cập nhật thành công bài ${les.lead_code} trên Supabase!` });
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Lỗi cập nhật bài học." });
    }
  }

  async function handleLoadLeads() {
    setStatusMsg(null);
    if (!adminKey) {
      setStatusMsg({ type: "err", text: "Vui lòng nhập Admin API Key để tải danh sách Leads." });
      return;
    }
    setLoadingLeads(true);
    try {
      const rows = await apiClient.adminListLeads(adminKey, filterLevel === "ALL" ? undefined : filterLevel);
      setLeads(rows);
      setStatusMsg({ type: "ok", text: `✅ Đã tải ${rows.length} học viên đăng ký từ Supabase.` });
    } catch (err) {
      setStatusMsg({ type: "err", text: err instanceof Error ? err.message : "Không thể tải Leads." });
    } finally {
      setLoadingLeads(false);
    }
  }

  function exportLeadsCsv() {
    if (!leads.length) return;
    const headers = ["id", "full_name", "contact", "level_code", "source_route", "utm_source", "utm_medium", "utm_campaign", "utm_content", "created_at"];
    const lines = [
      headers.join(","),
      ...leads.map((r) =>
        headers.map((h) => `"${String((r as unknown as Record<string, unknown>)[h] ?? "").replace(/"/g, '""')}"`).join(",")
      ),
    ];
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `english-roadmap-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="py-10">
      <div className="w-full px-5 sm:px-8 lg:px-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm mb-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-extrabold text-amber-800 mb-2">
                ⚙️ ADMIN CMS — NODE.JS API + SUPABASE
              </span>
              <h1 className="text-2xl font-extrabold text-slate-900">Quản Lý 198 Bài Học &amp; Học Viên Đăng Ký</h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Dán link YouTube, TikTok, Facebook Reels và PDF cho từng bài — cập nhật tức thì ra cả 6 trang Landing Page.
              </p>
            </div>
            <div className="w-full sm:w-80">
              <label className="block text-xs font-bold text-slate-600 mb-1">Admin API Key (x-admin-key)</label>
              <input
                type="password"
                value={adminKey}
                onChange={(e) => saveKey(e.target.value)}
                placeholder="Mặc định dev: english-roadmap-admin-2026"
                className="w-full rounded-xl border border-slate-300 bg-stone-50 px-3.5 py-2 text-sm focus:border-brand-primary focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {statusMsg && (
            <div
              className={`mt-4 rounded-xl border px-4 py-3 text-sm font-semibold ${
                statusMsg.type === "ok"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTab("lessons")}
                className={`rounded-xl px-4 py-2 text-sm font-bold cursor-pointer ${
                  tab === "lessons" ? "bg-slate-900 text-white" : "bg-stone-100 text-slate-700"
                }`}
              >
                📚 Link Video &amp; PDF ({allLessons.length} bài)
              </button>
              <button
                type="button"
                onClick={() => setTab("leads")}
                className={`rounded-xl px-4 py-2 text-sm font-bold cursor-pointer ${
                  tab === "leads" ? "bg-slate-900 text-white" : "bg-stone-100 text-slate-700"
                }`}
              >
                👥 Danh Sách Leads ({leads.length})
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value as LevelCode | "ALL")}
                className="rounded-xl border border-slate-200 bg-stone-50 px-3 py-2 text-xs font-bold"
              >
                <option value="ALL">Tất cả 6 cấp độ</option>
                <option value="L1">L1 Beginner</option>
                <option value="L2">L2 Elementary</option>
                <option value="L3">L3 Pre-Intermediate</option>
                <option value="L4">L4 Intermediate</option>
                <option value="L5">L5 Upper-Intermediate</option>
                <option value="L6">L6 Advanced</option>
              </select>
              {tab === "lessons" && (
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm mã bài (L1-1A) hoặc tên bài..."
                  className="rounded-xl border border-slate-200 bg-stone-50 px-3 py-2 text-xs"
                />
              )}
              {tab === "leads" && (
                <>
                  <button
                    type="button"
                    onClick={handleLoadLeads}
                    disabled={loadingLeads}
                    className="rounded-xl bg-brand-primary px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    {loadingLeads ? "Đang tải..." : "🔄 Tải Leads từ Supabase"}
                  </button>
                  <button
                    type="button"
                    onClick={exportLeadsCsv}
                    disabled={!leads.length}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 disabled:opacity-40 cursor-pointer"
                  >
                    ⬇️ Xuất CSV
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {tab === "lessons" ? (
          <div className="grid gap-3">
            {visibleLessons.slice(0, 50).map((les) => {
              const draft = getDraft(les);
              return (
                <div key={les.lead_code} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div>
                      <span className="rounded-md bg-slate-900 px-2 py-0.5 text-xs font-extrabold text-white mr-2">{les.lead_code}</span>
                      <strong className="text-sm text-slate-900">Ngày {String(les.day_number).padStart(3, "0")} — {les.title}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSaveLesson(les)}
                      className="rounded-lg bg-brand-primary px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-95 cursor-pointer"
                    >
                      💾 Lưu lên Supabase
                    </button>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      type="url"
                      value={draft.youtube_url}
                      onChange={(e) => updateDraft(les, "youtube_url", e.target.value)}
                      placeholder="YouTube URL (https://youtu.be/...)"
                      className="rounded-lg border border-slate-200 bg-stone-50 px-3 py-2 text-xs"
                    />
                    <input
                      type="url"
                      value={draft.tiktok_url}
                      onChange={(e) => updateDraft(les, "tiktok_url", e.target.value)}
                      placeholder="TikTok URL"
                      className="rounded-lg border border-slate-200 bg-stone-50 px-3 py-2 text-xs"
                    />
                    <input
                      type="url"
                      value={draft.fb_reels_url}
                      onChange={(e) => updateDraft(les, "fb_reels_url", e.target.value)}
                      placeholder="Facebook Reels URL"
                      className="rounded-lg border border-slate-200 bg-stone-50 px-3 py-2 text-xs"
                    />
                    <input
                      type="text"
                      value={draft.pdf_url}
                      onChange={(e) => updateDraft(les, "pdf_url", e.target.value)}
                      placeholder="PDF URL (/materials/L1-1A.html)"
                      className="rounded-lg border border-slate-200 bg-stone-50 px-3 py-2 text-xs"
                    />
                  </div>
                </div>
              );
            })}
            {visibleLessons.length > 50 && (
              <p className="text-center text-xs text-slate-500 py-2">
                Đang hiển thị 50/{visibleLessons.length} bài — hãy chọn lọc theo từng cấp độ hoặc tìm mã bài để chỉnh sửa nhanh hơn.
              </p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-900 text-white">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Họ tên</th>
                  <th className="px-4 py-3">Email / Zalo</th>
                  <th className="px-4 py-3">Cấp độ</th>
                  <th className="px-4 py-3">Nguồn UTM</th>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">Thời gian</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {leads.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                      Bấm nút <strong>"🔄 Tải Leads từ Supabase"</strong> phía trên để xem danh sách học viên đăng ký (yêu cầu đã cấu hình <code>SUPABASE_SECRET_KEY</code> trong <code>apps/api/.env</code>).
                    </td>
                  </tr>
                ) : (
                  leads.map((r) => (
                    <tr key={r.id} className="hover:bg-stone-50">
                      <td className="px-4 py-3 font-bold">#{r.id}</td>
                      <td className="px-4 py-3 font-bold text-slate-900">{r.full_name}</td>
                      <td className="px-4 py-3">{r.contact}</td>
                      <td className="px-4 py-3 font-extrabold text-brand-primary">{r.level_code}</td>
                      <td className="px-4 py-3">{r.utm_source || "direct"} {r.utm_content ? `(${r.utm_content})` : ""}</td>
                      <td className="px-4 py-3 text-slate-500">{r.source_route}</td>
                      <td className="px-4 py-3 text-slate-500">{new Date(r.created_at).toLocaleString("vi-VN")}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

