# English Roadmap 198 — Full-Stack ReactJS + Node.js + Supabase

Monorepo hệ sinh thái tự học Tiếng Anh 6 cấp độ (**198 bài học** chuẩn Oxford *New English File*, từ A0 Beginner → C1 Advanced).

## Cấu trúc Monorepo (`npm workspaces`)
- `packages/shared` — TypeScript DTOs, hằng số 6 cấp độ & Zod validation schemas dùng chung.
- `apps/api` — Backend **Node.js 20 + Express + TypeScript + Supabase + Helmet + Rate Limit** (`http://localhost:4000/api/v1`).
- `apps/web` — Frontend **React 19 + Vite 6 + TypeScript + TailwindCSS v4 + React Router v7 + TanStack Query v5** (`http://localhost:5173`).

## Danh sách Routes chính
- `/` — Trang chủ tổng quan 6 cấp độ, Interactive Roadmap, Placement Test & Lead Form
- `/level/beginner` → `/level/advanced` — 6 trang cấp độ độc lập kèm Progress Tracker & Mini-Test 5 câu
- `/lesson/:leadCode` — Trang học chi tiết từng bài (VD: `/lesson/L1-1A`) nhúng YouTube player, Ngữ pháp/Từ vựng/IPA & nút PDF
- `/test` — Trang Mini Placement Test độc lập (6 câu A0 → C1)
- `/admin` — Admin CMS dán link YouTube/TikTok/FB Reels/PDF & xuất CSV Leads

## Khởi chạy môi trường phát triển (Local Dev)

```bash
cd E:\Download\English\web-app
npm install
npm run dev
```

- Frontend React: `http://localhost:5173` (tự proxy `/api/*` → `http://localhost:4000`)
- Backend Node API: `http://localhost:4000/api/v1/health`

## Lệnh kiểm thử & build

```bash
npm run typecheck   # Kiểm tra TypeScript toàn bộ monorepo
npm test            # Chạy unit test & Supertest API test
npm run build       # Build production cho shared, api và web
```

## Kích hoạt Admin CMS ghi vào Supabase
1. Vào **Supabase Dashboard** → Project `english-roadmap-198` → **Project Settings** → **API Keys**.
2. Copy **Secret Key** (`sb_secret_...`) dán vào biến `SUPABASE_SECRET_KEY` trong `apps/api/.env`.
3. Đổi `ADMIN_API_KEY` trong `apps/api/.env` thành chuỗi bảo mật riêng của bạn, sau đó nhập key đó tại trang `/admin`.

## Deploy Production
- **Frontend (`apps/web`):** Kết nối Git lên **Vercel** (Root Directory: `apps/web`, cấu hình `vercel.json` đã sẵn sàng; đặt biến `VITE_API_BASE_URL` trỏ về domain backend).
- **Backend (`apps/api`):** Deploy bằng `apps/api/Dockerfile` lên **Render / Railway / Fly.io** và khai báo các biến môi trường trong `apps/api/.env.example`.
