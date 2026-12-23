import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { captureUtmFromUrl } from "../../lib/analytics";

const NAV_LEVELS = [
  { label: "Trang chủ", to: "/" },
  { label: "L1 Beginner", to: "/level/beginner" },
  { label: "L2 Elementary", to: "/level/elementary" },
  { label: "L3 Pre-Int", to: "/level/pre-intermediate" },
  { label: "L4 Inter", to: "/level/intermediate" },
  { label: "L5 Upper", to: "/level/upper-intermediate" },
  { label: "L6 Advanced", to: "/level/advanced" },
  { label: "Test nhanh", to: "/test" },
];

export function MainLayout() {
  const location = useLocation();

  useEffect(() => {
    captureUtmFromUrl();
  }, [location.search]);

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [location.pathname, location.hash]);

  return (
              <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
                <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl shadow-[0_1px_12px_rgba(15,23,42,0.04)]">
                  <div className="w-full flex h-[68px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
                    <Link to="/" className="flex shrink-0 items-center gap-3 font-display font-bold text-slate-900 whitespace-nowrap group">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-primary text-sm font-extrabold text-white shadow-md transition group-hover:scale-105">
                        EN
                      </span>
                      <div className="leading-tight">
                        <span className="block text-[16px] sm:text-[17px] font-extrabold tracking-tight text-slate-900">
                          English Roadmap <span className="text-brand-primary">198</span>
                        </span>
                        <span className="hidden sm:block text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
                          Oxford 6 Levels • A0 → C1
                        </span>
                      </div>
                    </Link>

                      <nav className="hidden xl:flex items-center gap-1 rounded-2xl border border-slate-200/80 bg-slate-100/70 p-1 text-[13.5px] font-semibold text-slate-600 whitespace-nowrap">
                        {NAV_LEVELS.map((item) => (
                          <NavLink
                            key={item.to}
                            to={item.to}
                            end={item.to === "/"}
                            className={({ isActive }) =>
                              isActive
                                  ? "rounded-xl bg-white px-3.5 py-1.5 text-brand-primary font-bold shadow-sm whitespace-nowrap transition"
                                  : "rounded-xl px-3 py-1.5 hover:bg-white/70 hover:text-slate-900 whitespace-nowrap transition"
                            }
                          >
                            {item.label}
                          </NavLink>
                        ))}
                      </nav>

                      <div className="flex shrink-0 items-center gap-2.5 whitespace-nowrap">
                        <Link
                          to="/admin"
                          className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 shadow-xs hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap transition"
                        >
                          <span>⚙️</span>
                          <span>CMS Admin</span>
                        </Link>
                        <a
                          href="#dang-ky"
                          className="btn-brand inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold whitespace-nowrap"
                        >
                          <span>Nhận Tài Liệu</span>
                          <span>→</span>
                        </a>
                      </div>
                  </div>
                </header>

                <main className="flex-1">
                  <Outlet />
                </main>

                  <footer className="border-t border-slate-800 bg-slate-950 text-slate-300 py-12">
                    <div className="w-full flex flex-wrap items-center justify-between gap-6 px-5 sm:px-8 lg:px-12">
                      <div>
                          <div className="flex items-center gap-2.5 font-display font-bold text-white mb-2">
                            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-primary text-xs font-extrabold">
                              EN
                            </span>
                            <span className="text-base">English Roadmap 198</span>
                          </div>
                          <p className="text-sm text-slate-400">
                            ReactJS + Node.js + Supabase • Hệ sinh thái 6 cấp độ chuẩn Oxford New English File (198 bài học).
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs font-semibold">
                          {NAV_LEVELS.map((item) => (
                            <Link
                              key={item.to}
                              to={item.to}
                              className="rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 hover:border-transparent hover:bg-brand-primary hover:text-white transition"
                            >
                              {item.label}
                            </Link>
                          ))}
                            <Link
                              to="/admin"
                              className="rounded-xl border border-amber-400/20 bg-amber-400/10 px-3.5 py-2 text-amber-300 hover:bg-amber-400 hover:text-slate-950 transition"
                            >
                              ⚙️ Admin CMS
                            </Link>
                        </div>
                      </div>
                  </footer>
              </div>
              );
}
