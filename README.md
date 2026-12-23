# English Roadmap 198 — Hệ Sinh Thái Học Tiếng Anh Cho Người Mất Gốc (6 Cấp Độ)

Hệ sinh thái nội dung & nền tảng tự học Tiếng Anh 6 cấp độ (**198 bài học** chuẩn Oxford *New English File*, từ A0 Beginner → C1 Advanced), tích hợp **ReactJS + Node.js + Supabase** cùng bộ khung sản xuất nội dung đa kênh (**YouTube, TikTok, Facebook Reels & Lead Magnet PDF**).

## Cấu trúc dự án

- **`web-app/`** — Ứng dụng Full-Stack **React 19 + Vite + TypeScript + TailwindCSS v4 + Node.js Express + Supabase (`english-roadmap-198`)**:
  - `packages/shared` — TypeScript DTOs & Zod schemas dùng chung.
  - `apps/api` — Backend Node.js API (`/levels`, `/lessons`, `/quizzes/placement`, `/leads`, `/admin/*`), Helmet, CORS, Rate Limit & Dockerfile.
  - `apps/web` — Frontend ReactJS (`/`, `/level/:slug`, `/lesson/:leadCode`, `/test`, `/admin`).
- **`Content_Templates/`** — 6 Base Markdown templates chuẩn kế thừa (`00_BASE` → `05_HOW_TO_EXTEND_GUIDE`) để sản xuất hàng loạt 198 bài học đồng nhất thương hiệu.
- **`Content_Samples/`** — Bộ kịch bản mẫu hoàn chỉnh (YouTube 15p, TikTok 55s, Facebook Reels 72s + ManyChat, PDF Cheat-Sheet A4) cho Bài `L1-1A: Hello!`.
- **`Landing_Page/`** — Phiên bản Static HTML/JS nhẹ chạy trực tiếp không cần build server (kết nối Supabase REST + Hybrid Router).

## Khởi chạy nhanh Full-Stack App (`web-app/`)

```bash
cd web-app
npm install
# Sao chép .env.example -> .env trong apps/api và apps/web rồi điền cấu hình Supabase
npm run dev
```

- Frontend React: `http://localhost:5173`
- Backend Node API: `http://localhost:4000/api/v1/health`

> **Lưu ý:** 6 thư mục sách giáo khoa & Audio CD gốc (`1.BEGINNER/` → `6.ADVANCED/`) được loại trừ qua `.gitignore` để tuân thủ bản quyền và giới hạn dung lượng Git.

