# 00 — BASE CONTEXT & BRAND GUIDELINES (DÙNG CHUNG CHO TOÀN BỘ 198 BÀI HỌC)

> **Mục đích file này:** Đây là tệp gốc (*Single Source of Truth*) định nghĩa bối cảnh, giọng điệu, đối tượng, hệ màu, quy tắc sư phạm và hệ thống phễu chuyển đổi. **Mọi kịch bản bài học từ Bài 001 (`L1-1A`) đến Bài 198 (`L6-7-PE`) bắt buộc kế thừa (`extend`) file này** để giữ sự đồng nhất 100% xuyên suốt cả 6 cấp độ.

---

## 1. THÔNG TIN DỰ ÁN & BIẾN TOÀN CỤC (GLOBAL VARIABLES)

*Chỉnh sửa 1 lần duy nhất tại đây — mọi kịch bản kế thừa sẽ tự áp dụng:*

| Biến (Placeholder) | Giá trị mặc định (Sửa theo thương hiệu thật của bạn) |
| :--- | :--- |
| `{{BRAND_NAME}}` | English Roadmap 198 |
| `{{HOST_NAME}}` | `[Tên MC / Giáo viên]` |
| `{{SERIES_NAME}}` | Lộ Trình 198 Ngày Tự Học Tiếng Anh Từ Mất Gốc (A0 → C1) |
| `{{CURRICULUM_NAME}}` | Oxford *New English File* (6 Cấp độ — Student's Book + Workbook + Audio CD) |
| `{{LANDING_URL}}` | `https://[tenmien].vn/lo-trinh-mat-goc` |
| `{{YT_PLAYLIST_URL}}` | `[Link Playlist YouTube theo từng Level]` |
| `{{TIKTOK_URL}}` | `[Link kênh TikTok]` |
| `{{FB_PAGE_URL}}` | `[Link Fanpage Facebook]` |
| `{{COMMUNITY_URL}}` | `[Link Nhóm Zalo / Facebook tự học]` |
| `{{YT_POST_TIME}}` | 20:00 (Thứ 2 – Chủ Nhật hoặc T2-T4-T6-CN) |
| `{{TIKTOK_POST_TIME}}` | 19:30 hàng ngày |
| `{{FB_POST_TIME}}` | 20:00 hàng ngày |

---

## 2. CHÂN DUNG NGƯỜI XEM & GIỌNG ĐIỆU THEO 6 CẤP ĐỘ

### Nguyên tắc xưng hô & Persona MC
- **Vai trò MC:** Người đồng hành thực chiến (*"người bạn giỏi tiếng Anh chỉ tận tay"*), không lên lớp kiểu giáo điều, không chê bai người mất gốc.
- **Xưng hô chuẩn:** **Mình – Bạn** (gần gũi, đồng cảm, hiện đại — phù hợp cả sinh viên lẫn người đi làm 22–40 tuổi).
- **Phong cách giảng dạy cốt lõi:**
  1. **Trực diện vào lỗi sai của người Việt:** Luôn mở bài bằng 1 lỗi sai dịch word-by-word hoặc lỗi phát âm Việt hóa (`❌ Sai` vs `✅ Đúng`).
  2. **Hạn chế thuật ngữ ngữ pháp hàn lâm** (đặc biệt ở Level 1–2): ví dụ gọi động từ `be` là *"chất keo dính"* thay vì giải thích dài dòng lý thuyết.
  3. **Bám sát 100% trang Student's Book gốc:** Dùng chính tên nhân vật, đoạn hội thoại, bảng từ vựng và track Audio CD của sách, kèm ví dụ Việt hóa gần gũi đời sống.
  4. **Luôn kích hoạt mở miệng nói (Active Output):** Bắt buộc có nhịp chừa **3 giây** để người xem đọc to theo (*Shadowing*) và bài tập tương tác comment ở cuối video.

### Bản đồ Màu Nhận Diện & Giọng Điệu 6 Cấp Độ (Thumbnail / Slide / PDF / Cover)

| Level | Mã (`{{LEVEL_CODE}}`) | CEFR | Số bài & Ngày | Màu chủ đạo (Hex) | Màu nền nhạt | Giọng điệu & Trọng tâm đặc thù |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- |
| **Level 1: Beginner** | `L1` | A0 → A1 | 28 bài (Ngày 001–028) | `#0f766e` (Xanh ngọc) | `#f0fdfa` | Siêu chậm, động viên tối đa; xóa sợ tiếng Anh, phát âm IPA nền tảng & câu sống còn. |
| **Level 2: Elementary** | `L2` | A1 → A2 | 43 bài (Ngày 029–071) | `#1d4ed8` (Xanh dương) | `#eff6ff` | Rõ ràng, thực tế; ghép câu tự nhiên, phân biệt các cặp thì hay nhầm & giao tiếp du lịch/đời sống. |
| **Level 3: Pre-Intermediate** | `L3` | A2 → B1 | 43 bài (Ngày 072–114) | `#6d28d9` (Tím) | `#f5f3ff` | Năng lượng, tư duy hệ thống; phá nút thắt nói câu dài, liên từ, câu điều kiện, bị động & Phrasal Verbs. |
| **Level 4: Intermediate** | `L4` | B1 → B2 | 28 bài (Ngày 115–142) | `#b45309` (Hổ phách) | `#fffbeb` | Chuyên nghiệp, sắc sảo; nâng cấp sang tiếng Anh công sở, họp hành, phỏng vấn & nền IELTS 6.0–6.5. |
| **Level 5: Upper-Intermediate** | `L5` | B2 | 28 bài (Ngày 143–170) | `#be123c` (Đỏ hồng) | `#fff1f2` | Sâu sắc, phân tích tinh tế; giải mã bẫy ngữ pháp B2+, Colloquial English & sắc thái bản xứ. |
| **Level 6: Advanced** | `L6` | C1 | 28 bài (Ngày 171–198) | `#7e22ce` (Tím đậm) | `#faf5ff` | Đẳng cấp, truyền cảm hứng; làm chủ cấu trúc C1 (đảo ngữ, câu chẻ, distancing) & lập luận IELTS 8.0+. |

---

## 3. QUY ƯỚC MÃ BÀI HỌC, THƯ MỤC & LINK PHỄU UTM

### Quy ước Mã bài (`{{LEAD_CODE}}`)
- Cấu trúc cố định: **`{{LEVEL_CODE}}-{{LESSON_CODE}}`**  
  - Ví dụ: `L1-1A`, `L1-1B`, `L1-1-PE`, `L2-5C`, `L6-7-PE`.
- Dùng đồng nhất làm:
  1. **Từ khóa bình luận** kích hoạt Chatbot trên Facebook Reels.
  2. **Tên file PDF Cheat-Sheet** (VD: `L1-1B_CheatSheet.pdf`).
  3. **Tham số `utm_content`** để đo lường chính xác bài học nào kéo nhiều học viên nhất về Landing Page.

### Cấu trúc Thư mục Lưu Trữ Từng Bài Học
```text
E:\Download\English\Content_Samples\
└── Level{{LEVEL_NUM}}_{{LESSON_CODE}}_{{SLUG}}\
    ├── 01_YouTube_Script_{{LEAD_CODE}}.md
    ├── 02_TikTok_Script_{{LEAD_CODE}}.md
    ├── 03_Facebook_Reels_Script_{{LEAD_CODE}}.md
    └── 04_LeadMagnet_CheatSheet_{{LEAD_CODE}}.html
```

### Mẫu Link UTM Chuẩn (Thay `{{LEAD_CODE}}` theo từng bài)
- **YouTube Description:** `{{LANDING_URL}}?utm_source=youtube&utm_medium=video_desc&utm_campaign=lo_trinh_mat_goc_6lv&utm_content={{LEAD_CODE}}`
- **YouTube Pinned Comment:** `{{LANDING_URL}}?utm_source=youtube&utm_medium=pinned_comment&utm_campaign=lo_trinh_mat_goc_6lv&utm_content={{LEAD_CODE}}`
- **TikTok Bio:** `{{LANDING_URL}}?utm_source=tiktok&utm_medium=bio_link&utm_campaign=lo_trinh_mat_goc_6lv&utm_content=tiktok_bio`
- **Facebook Reels Bot (Inbox):** `{{LANDING_URL}}?utm_source=facebook&utm_medium=reels_bot&utm_campaign=lo_trinh_mat_goc_6lv&utm_content={{LEAD_CODE}}`
- **Facebook Reels Pinned Comment:** `{{LANDING_URL}}?utm_source=facebook&utm_medium=reels_pinned&utm_campaign=lo_trinh_mat_goc_6lv&utm_content={{LEAD_CODE}}`

---

## 4. BIẾN ĐẦU VÀO RIÊNG CỦA TỪNG BÀI HỌC (LESSON INPUT SCHEMA)

Mỗi khi tạo một bài học mới, chỉ cần lấy đúng 1 dòng trong Google Sheet (`07_Muc_Luc_6_Cap_Do_Goc`) + mở 2 trang PDF Student's Book tương ứng để điền các biến sau:

```yaml
stt: "002"                          # 001 -> 198
level_num: 1                        # 1 -> 6
level_code: "L1"                    # L1 -> L6
level_name: "Level 1: Beginner (A0 → A1)"
book_title: "New English File Beginner Student's Book"
file_unit: "File 1"
lesson_code: "1B"                   # 1A, 1B, 1C, 1D, 1-PE, 9-RC
lead_code: "L1-1B"
pages: "Trang 6–7 & Grammar Bank p.88"
audio_tracks: "NEF Beginner SB CD1 (Track 1.12 – 1.16)"
lesson_title: "Where are you from?"
grammar: "verb be: he, she, it"
vocab: "countries"
pronunciation: "sentence stress; /ɪ/ and /aɪ/"
next_lesson: "1C — We're from the USA. We're American."
```

