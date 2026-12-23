# 05 — HƯỚNG DẪN EXTEND & PROMPT SINH BÀI HỌC MỚI HÀNG LOẠT (1B → 7-PE)

> **Quy trình chuẩn:** Để sản xuất bất kỳ bài học nào tiếp theo (từ Ngày 002 `L1-1B` đến Ngày 198 `L6-7-PE`) mà **giữ nguyên 100% khung, bối cảnh, giọng điệu, định dạng bảng và cấu trúc phễu giống hệt Bài 1A**, bạn chỉ cần dùng đúng 1 lệnh bên dưới!

---

## 1. SƠ ĐỒ KẾ THỪA (INHERITANCE ARCHITECTURE)

```text
Content_Templates/
├── 00_BASE_CONTEXT_AND_BRAND.md          <-- Bối cảnh chung, 6 màu Level, UTM, Persona MC
├── 01_BASE_YOUTUBE_SCRIPT.md             <-- Khung chuẩn YouTube 15p (extends 00)
├── 02_BASE_TIKTOK_SCRIPT.md              <-- Khung chuẩn TikTok 55s (extends 00)
├── 03_BASE_FACEBOOK_REELS_SCRIPT.md      <-- Khung chuẩn FB Reels 72s + ManyChat (extends 00)
└── 04_BASE_LEADMAGNET_CHEATSHEET.md      <-- Khung chuẩn PDF A4 5 khối (extends 00)
            │
            ▼  (Extend cho từng bài học mới)
Content_Samples/
├── Level1_1A_Hello/                      <-- Bài mẫu chuẩn #001 (Đã hoàn thành)
├── Level1_1B_WhereAreYouFrom/            <-- Bài #002 (Extend từ 00 → 04)
├── Level1_1C_WeAreFromTheUSA/            <-- Bài #003 (Extend từ 00 → 04)
└── ... (tiếp tục đến Level6_7PE #198)
```

---

## 2. PROMPT 1-CLICK ĐỂ TẠO BÀI HỌC MỚI (COPY & DÁN NGAY CHO AI / ANTIGRAVITY)

Chỉ cần thay thông tin trong ngoặc `[...]` (lấy trực tiếp từ Google Sheet tab `07_Muc_Luc_6_Cap_Do_Goc`) và gửi lệnh này:

```text
Hãy triển khai trọn bộ 4 tài sản cho bài học tiếp theo:
- Bài số: [STT, ví dụ: 002] | Mã bài: [LEAD_CODE, ví dụ: L1-1B]
- Cấp độ: [LEVEL, ví dụ: Level 1 - Beginner]
- Unit / Bài học: [LESSON_CODE & TITLE, ví dụ: 1B - Where are you from?]
- Sách gốc: [Đường dẫn PDF Student's Book, ví dụ: 1.BEGINNER\1.BEGINNER\New English File Beginner Student’s Book.pdf] — đọc trực tiếp trang [PAGES, ví dụ: trang 6–7].

YÊU CẦU BẮT BUỘC (EXTEND BASE FILES):
1. Đọc và kế thừa nghiêm ngặt toàn bộ bối cảnh, xưng hô, màu cấp độ, quy tắc sư phạm và định dạng bảng từ các file gốc trong thư mục `E:\Download\English\Content_Templates\`:
   - `00_BASE_CONTEXT_AND_BRAND.md`
   - `01_BASE_YOUTUBE_SCRIPT.md`
   - `02_BASE_TIKTOK_SCRIPT.md`
   - `03_BASE_FACEBOOK_REELS_SCRIPT.md`
   - `04_BASE_LEADMAGNET_CHEATSHEET.md`
2. Tham chiếu phong cách viết thực tế từ bài chuẩn `Content_Samples\Level1_1A_Hello\`.
3. Trích xuất 100% hội thoại, ví dụ, từ vựng, số track Audio CD và âm IPA thật từ 2 trang Student's Book của bài học này (không bịa ví dụ lệch sách).
4. Lưu trọn bộ 4 file đầu ra vào thư mục mới `E:\Download\English\Content_Samples\Level[N]_[CODE]_[Slug]\`:
   - `01_YouTube_Script_[LEAD_CODE].md`
   - `02_TikTok_Script_[LEAD_CODE].md`
   - `03_Facebook_Reels_Script_[LEAD_CODE].md`
   - `04_LeadMagnet_CheatSheet_[LEAD_CODE].html` (đổi đúng bảng màu CSS của Level tương ứng, in vừa khít 1 trang A4).
```

---

## 3. CHECKLIST 8 ĐIỂM NGHIỆM THU TRƯỚC KHI QUAY BẤT KỲ BÀI NÀO

- [ ] **Đồng nhất mã bài (`{{LEAD_CODE}}`):** Tên file, từ khóa comment Facebook Reels, hộp mã trên PDF và tham số `utm_content` khớp nhau 100%.
- [ ] **Đúng trang & Audio Student's Book:** Đã kiểm tra chính xác số trang sách và tên file `.mp3` trong thư mục Audio CD tương ứng.
- [ ] **Hook 3 giây không vòng vo:** Video YouTube/TikTok/FB Reels mở thẳng vào lỗi sai hoặc tình huống thực tế, KHÔNG mở đầu bằng *"Xin chào các bạn đã quay trở lại..."*.
- [ ] **Khác biệt rõ TikTok vs Facebook Reels:** TikTok ngắn 50–55s có Mini-Quiz không lộ đáp án kéo comment; Facebook Reels 65–75s dạng bảng ghi chú có đoạn đọc chậm 2 lần & CTA comment từ khóa nhận PDF.
- [ ] **Chuẩn phiên âm IPA:** Kiểm tra kỹ các âm khó của người Việt (`/θ/`, `/ð/`, `/əʊ/`, âm đuôi `/s/, /z/, /t/, /d/, /v/`).
- [ ] **Có nhịp tương tác Shadowing:** Kịch bản YouTube có đánh dấu `[NGỪNG 3 GIÂY]` để học viên đọc to theo.
- [ ] **PDF vừa khít đúng 1 trang A4:** Mở file `.html` bấm `Ctrl+P` kiểm tra không bị tràn sang trang 2.
- [ ] **Cập nhật Google Sheet:** Đổi cột `Trạng thái` của bài đó trên các tab `04_YouTube_Plan`, `05_TikTok_Plan`, `06_Facebook_Reels_Plan` để Dashboard `01_Tong_Quan_Lo_Trinh` tự động cập nhật phần trăm tiến độ!

