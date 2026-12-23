---
base_template: lead_magnet_cheatsheet_a4
extends:
  - ./00_BASE_CONTEXT_AND_BRAND.md
format: "1 Trang A4 duy nhất (In PDF từ HTML) — Gọn, sạch, in đen trắng vẫn rõ"
---

# 04 — BASE TEMPLATE: TỜ PDF TÓM TẮT 1 TRANG A4 (LEAD MAGNET CHEAT-SHEET)

> **Mục tiêu:** Mỗi bài học trong 198 ngày đều có đúng **1 tờ tóm tắt A4** đồng bộ thiết kế với bài mẫu `04_LeadMagnet_CheatSheet_L1_1A.html`, chỉ đổi màu Header theo màu cấp độ (`--primary` lấy từ bảng màu trong `00_BASE_CONTEXT_AND_BRAND.md`) và điền 5 khối nội dung bên dưới.

---

## CẤU TRÚC 5 KHỐI BẮT BUỘC TRÊN 1 TRANG A4

### HEADER (Nền gradient `#0f172a` → `{{LEVEL_COLOR}}`)
- **Badge:** `{{LEVEL_NAME_UPPER}} • NGÀY {{STT}} / 198`
- **Tiêu đề chính (H1):** `BÀI {{LESSON_CODE}}: {{LESSON_TITLE_UPPER}} — {{TÓM_TẮT_TIẾNG_VIỆT}}`
- **Dòng phụ:** `Giáo trình gốc: Oxford {{BOOK_TITLE}} ({{PAGES}})`
- **Hộp Mã Tài Liệu (Góc phải):** `MÃ TÀI LIỆU` → **`{{LEAD_CODE}}`**

### KHỐI 1 — NGỮ PHÁP CỐT LÕI (`⏱️ Học trong 5 phút`)
- **Bảng 4 cột:** `Dạng câu / Cách dùng | Dạng đầy đủ | Dạng nói tắt / Lưu ý | Ví dụ thực tế trong sách`
- **Hộp Cảnh báo Đỏ (`⚠️ BẪY NGƯỜI VIỆT CỰC HAY SAI`):** Ghi tối đa 2 lỗi kinh điển nhất kèm đối chiếu `❌ Sai` → `✅ Đúng`.

### KHỐI 2 & 3 — CHIA 2 CỘT SONG SONG (`1.15fr : 0.85fr`)
- **Cột trái — TỪ VỰNG CỐT LÕI (`{{VOCAB}}`):** Bảng 7–10 từ/cụm đắt giá nhất gồm `[Từ vựng | Phiên âm IPA | Nghĩa / Mẹo nhớ]`.
- **Cột phải — CỤM GIAO TIẾP SỐNG CÒN & MẸO BẢN XỨ:** 5–6 mẫu câu thực chiến từ hội thoại trong sách + 1 Hộp Mẹo Vàng (`💡 BÍ KÍP BẢN XỨ`).

### KHỐI 4 — PHÁT ÂM CHUẨN OXFORD (`{{AUDIO_TRACKS}}`)
- **Dòng nổi bật:** Quy tắc Trọng âm / Nối âm / Ngữ điệu (`⭐ Trọng âm...`).
- **3 Thẻ IPA song song (Grid 3 cột):** Mỗi thẻ gồm `[Ký hiệu IPA lớn | Mẹo khẩu hình 1 dòng | 3–4 từ ví dụ trong sách]`.
- **Dòng cuối:** `🗣️ 3 Câu luyện Shadowing mỗi tối (đọc to 3 lần): (1) ... | (2) ... | (3) ...`

### KHỐI 5 — MINI WORKBOOK (5 CÂU TỰ KIỂM TRA NHANH)
1. **Câu 1 (Điền từ / Chia dạng ngữ pháp cơ bản):** ...
2. **Câu 2 (Trắc nghiệm A/B đánh vào bẫy người Việt hay sai):** ...
3. **Câu 3 (Viết lại câu / Chuyển thể phủ định hoặc câu hỏi):** ...
4. **Câu 4 (Dịch nhanh Việt → Anh ứng dụng giao tiếp):** ...
5. **Câu 5 (Kiểm tra phát âm / trọng âm của bài):** ...
- **Khung Đáp án Xanh lá (Cuối khối 5):** `✅ ĐÁP ÁN: (1) ... | (2) ... | (3) ... | (4) ... | (5) ...`

### FOOTER
- Trái: `LỘ TRÌNH TỰ HỌC TIẾNG ANH 6 CẤP ĐỘ (198 NGÀY) • Chuẩn Oxford New English File`
- Phải: `🎥 Xem bài giảng full trên YouTube | ⏭️ Bài tiếp theo: {{NEXT_LESSON}}`

---

## MÀU CSS CẦN ĐỔI KHI TẠO FILE HTML MỚI TỪ BÀI MẪU `04_LeadMagnet_CheatSheet_L1_1A.html`

Chỉ cần copy file `Content_Samples/Level1_1A_Hello/04_LeadMagnet_CheatSheet_L1_1A.html`, đổi 2 biến CSS trong `:root` theo cấp độ rồi thay nội dung 5 khối là xong:

| Cấp độ | `--primary` | `--primary-light` | Viền `.section-head` |
| :--- | :---: | :---: | :---: |
| **Level 1 (Beginner)** | `#0f766e` | `#f0fdfa` | `#99f6e4` |
| **Level 2 (Elementary)** | `#1d4ed8` | `#eff6ff` | `#bfdbfe` |
| **Level 3 (Pre-Intermediate)** | `#6d28d9` | `#f5f3ff` | `#ddd6fe` |
| **Level 4 (Intermediate)** | `#b45309` | `#fffbeb` | `#fde68a` |
| **Level 5 (Upper-Intermediate)** | `#be123c` | `#fff1f2` | `#fecdd3` |
| **Level 6 (Advanced)** | `#7e22ce` | `#faf5ff` | `#e9d5ff` |

