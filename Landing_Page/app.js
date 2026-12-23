// Unified Supabase-powered SPA for Home (/) and all 6 Level Routes (/level/:slug)
(function () {
  const DEFAULT_THEME = {
    primary: "#0f766e",
    dark: "#115e59",
    soft: "#f0fdfa",
    border: "#99f6e4",
    heroGrad: "linear-gradient(135deg, #0f172a 0%, #134e4a 100%)",
  };

  const HOME_SEO = {
    title: "Lộ Trình Tự Học Tiếng Anh Cho Người Mất Gốc (6 Cấp Độ - 198 Ngày Chuẩn Oxford)",
    desc: "Lộ trình tự học Tiếng Anh bài bản từ con số 0 (A0) đến thành thạo (C1) trong 198 ngày bám sát trọn bộ 6 cuốn Oxford New English File.",
  };

  const HOME_FAQS = [
    { q: "Mất gốc hoàn toàn, gần như không biết gì có học theo được không?", a: "Hoàn toàn được! Level 1 (Beginner — Ngày 001 đến 028) bắt đầu từ câu chào 'Hello, I'm...', bảng chữ cái, số đếm 0–10 và từng âm IPA cực chậm rãi." },
    { q: "Mỗi ngày mình đi làm bận rộn, chỉ rảnh 15–20 phút thì học thế nào?", a: "Mỗi bài giảng YouTube tinh gọn trong 12–20 phút. Nếu bận, bạn có thể học 3 bài/tuần và dành 1 phút mỗi tối xem TikTok/FB Reels ôn lại bài cũ." },
    { q: "Mình đã có nền tảng cơ bản rồi, có cần học lại từ Level 1 không?", a: "Không cần! Hãy làm Mini Placement Test 6 câu ngay trên trang — hệ thống sẽ gợi ý bạn nhảy thẳng vào đúng cấp độ phù hợp (L2–L6)." },
    { q: "Lộ trình, video bài giảng và bộ PDF có thực sự miễn phí không?", a: "Có! Toàn bộ chuỗi bài giảng 6 cấp độ trên YouTube, chuỗi ôn nhanh TikTok/FB Reels và bộ Starter Kit PDF tóm tắt đều miễn phí 100%." },
    { q: "Học trọn bộ 6 cấp độ sẽ đạt trình độ tương đương bao nhiêu?", a: "Chuẩn khung CEFR Oxford: hết Level 3 đạt B1 giao tiếp độc lập, hết Level 4–5 đạt B2 (IELTS 6.0–7.0), hết Level 6 đạt C1 (IELTS 7.5–8.5+)." },
    { q: "Nên kết hợp YouTube, TikTok và Facebook Reels như thế nào hiệu quả nhất?", a: "Dùng YouTube làm lớp học chính (học sâu + Shadowing), TikTok nạp mẹo sửa lỗi mỗi tối, Facebook Reels lưu bảng tóm tắt & bình luận mã bài nhận PDF." },
  ];

  let appState = null;
  let currentRoute = null;

  const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  function captureUtm() {
    const params = new URLSearchParams(window.location.search);
    UTM_KEYS.forEach((k) => {
      const val = params.get(k);
      if (val) sessionStorage.setItem(k, val);
    });
  }
  function getUtm(key, fallback = "") {
    return sessionStorage.getItem(key) || fallback;
  }
  captureUtm();

  function applyTheme(t) {
    const r = document.documentElement;
    r.style.setProperty("--primary", t.primary);
    r.style.setProperty("--primary-dark", t.dark);
    r.style.setProperty("--primary-soft", t.soft);
    r.style.setProperty("--level-border", t.border);
    r.style.setProperty("--level-hero-grad", t.heroGrad);
  }

  function updateSeo(title, desc) {
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", desc);
  }

  function syncAllRouteHrefs() {
    document.querySelectorAll("a[data-route]").forEach((a) => {
      const route = a.getAttribute("data-route");
      a.setAttribute("href", window.RoadmapRouter.buildHref(route));
      const active = currentRoute && currentRoute.path === route;
      a.classList.toggle("nav-active", Boolean(active));
    });
  }

  function renderLessonLinks(les) {
    const links = [];
    if (les.youtube_url) links.push(`<a class="media-chip yt" href="${les.youtube_url}" target="_blank" rel="noopener">▶ YouTube</a>`);
    if (les.tiktok_url) links.push(`<a class="media-chip tt" href="${les.tiktok_url}" target="_blank" rel="noopener">🎵 TikTok</a>`);
    if (les.fb_reels_url) links.push(`<a class="media-chip fb" href="${les.fb_reels_url}" target="_blank" rel="noopener">📘 Reels</a>`);
    if (les.pdf_url) links.push(`<a class="media-chip pdf" href="${les.pdf_url}" target="_blank" rel="noopener">📄 PDF ${les.lead_code}</a>`);
    if (!links.length) return "";
    return `<div class="lesson-media-row">${links.join("")}</div>`;
  }

  function bindFaqAccordions(container) {
    container.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.parentElement;
        const wasOpen = item.classList.contains("open");
        container.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
    });
  }

  function bindLeadForm(defaultLevelCode, routePath) {
    const form = document.getElementById("leadForm");
    if (!form) return;

    const modal = document.getElementById("thankYouModal");
    const closeBtn = document.getElementById("closeModalBtn");
    if (closeBtn && modal) {
      closeBtn.onclick = () => modal.classList.remove("show");
      modal.onclick = (e) => { if (e.target === modal) modal.classList.remove("show"); };
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector('button[type="submit"]');
      const name = document.getElementById("leadName").value.trim();
      const contact = document.getElementById("leadContact").value.trim();
      const levelEl = document.getElementById("leadLevel");
      const levelCode = levelEl ? levelEl.value : defaultLevelCode;
      if (!name || !contact) return;

      const origText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "⏳ Đang gửi thông tin...";

      const res = await window.RoadmapAPI.submitLead({
        full_name: name,
        contact,
        level_code: levelCode,
        source_route: routePath,
        utm_source: getUtm("utm_source", "direct"),
        utm_medium: getUtm("utm_medium", ""),
        utm_campaign: getUtm("utm_campaign", ""),
        utm_content: getUtm("utm_content", levelCode),
      });

      submitBtn.disabled = false;
      submitBtn.textContent = origText;

      if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { level: levelCode });
      if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_name: levelCode });
      if (typeof window.ttq === "object" && window.ttq.track) window.ttq.track("CompleteRegistration", { content_name: levelCode });

      const modalTitle = document.getElementById("modalTitle");
      const modalGreeting = document.getElementById("modalGreeting");
      const modalSyncNote = document.getElementById("modalSyncNote");
      if (modalTitle) modalTitle.textContent = `Đăng Ký Thành Công (${levelCode})!`;
      if (modalGreeting) modalGreeting.textContent = `Cảm ơn ${name}! Bộ Lộ Trình 198 Ngày & Tài liệu khởi đầu (${levelCode}) đã sẵn sàng cho bạn.`;
      if (modalSyncNote) {
        modalSyncNote.textContent = res.ok
          ? "✅ Thông tin của bạn đã được lưu an toàn trên hệ thống Supabase."
          : "💾 Đã lưu tạm trên trình duyệt (chế độ offline).";
      }
      if (modal) modal.classList.add("show");
      form.reset();
      if (levelEl && defaultLevelCode) levelEl.value = defaultLevelCode;
    });
  }

  // ==================== HOME VIEW (/) ====================
  function renderHomeView(rootEl) {
    applyTheme(DEFAULT_THEME);
    updateSeo(HOME_SEO.title, HOME_SEO.desc);
    const levels = appState.levels;
    const totalLessons = levels.reduce((s, lv) => s + lv.lessons.length, 0);

    const navCta = document.getElementById("navCtaBtn");
    if (navCta) navCta.textContent = "Nhận Lộ Trình Miễn Phí →";
    const stickyTxt = document.getElementById("stickyMobileText");
    if (stickyTxt) stickyTxt.textContent = `🎁 Lộ trình ${totalLessons} Ngày + PDF Miễn phí`;

    rootEl.innerHTML = `
      <!-- S01: HERO -->
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <div class="eyebrow">✨ ${totalLessons} Bài Học Chuẩn Oxford • 6 Cấp Độ A0 → C1 • Miễn Phí 100%</div>
            <h1>Lộ Trình Tự Học Tiếng Anh Cho Người Mất Gốc: <span>Từ Con Số 0 Đến Giao Tiếp Tự Tin</span></h1>
            <p class="hero-sub">
              Bám sát trọn bộ 6 cuốn <strong>Oxford New English File</strong> — Mỗi ngày chỉ cần <strong>15 phút</strong>: xem 1 bài giảng YouTube trực quan, ôn nhanh 60 giây trên TikTok/Reels và tải tờ PDF + Audio luyện nghe miễn phí.
            </p>
            <ul class="hero-bullets">
              <li><span class="check-dot">✓</span><span><strong>Lộ trình có thứ tự rõ ràng:</strong> ${totalLessons} bài học liên kết chặt chẽ từ mất gốc hoàn toàn (Beginner) tới cao cấp (Advanced).</span></li>
              <li><span class="check-dot">✓</span><span><strong>Sửa phát âm chuẩn IPA từ Ngày 01:</strong> Tích hợp luyện nghe - nhại (Shadowing) theo Audio bản xứ.</span></li>
              <li><span class="check-dot">✓</span><span><strong>Đủ học liệu thực hành:</strong> Tờ PDF tóm tắt 1 trang dễ nhớ + Mini Workbook có đáp án cho từng bài học.</span></li>
            </ul>
            <div class="hero-actions">
              <a href="#dang-ky" class="btn btn-primary">🎁 Nhận Lộ Trình &amp; PDF Miễn Phí Ngay →</a>
              <a href="#test-trinh-do" class="btn btn-outline">🎯 Test Trình Độ Nhanh (2 Phút)</a>
            </div>
            <div class="hero-trust">
              <span>🔒 Không spam email</span><span>•</span><span>⚡ Tải ngay sau 30 giây</span><span>•</span><span>☁️ Đồng bộ trực tiếp Supabase</span>
            </div>
          </div>

          <div class="hero-card">
            <div class="hero-card-top">
              <small>BẢN ĐỒ HỌC TẬP ${totalLessons} NGÀY</small>
              <h3>Chọn Trực Tiếp 1 Trong 6 Cấp Độ</h3>
              <p>Bấm vào từng cấp độ để mở trang chi tiết, bài Test riêng &amp; bảng theo dõi tiến độ</p>
            </div>
            <div class="level-mini-list">
              ${levels
                .map(
                  (lv) => `
                <a href="${window.RoadmapRouter.buildHref(`/level/${lv.slug}`)}" data-route="/level/${lv.slug}" class="level-mini-item">
                  <span>${lv.vi_name} (${lv.vi_tag}) →</span>
                  <span class="pill" style="background:${lv.badge_bg};color:${lv.color};">${lv.cefr} • ${lv.lessons.length} bài</span>
                </a>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>

      <!-- S02: PAIN POINTS -->
      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">💔 Đồng cảm cùng người tự học</div>
            <h2>Có Phải Bạn Đã Từng Thử Học Tiếng Anh Rất Nhiều Lần Nhưng Vẫn Dậm Chân Tại Chỗ?</h2>
            <p>Phần lớn người Việt không kém tiếng Anh — chúng ta chỉ đang học theo cách rời rạc và thiếu hệ thống.</p>
          </div>
          <div class="pain-grid">
            <div class="pain-card"><div class="pain-icon">1</div><h3>Học mẹo rời rạc, quên ngay</h3><p>Lưu hàng trăm video ngắn và tải 5-7 app nhưng không biết bắt đầu từ bài nào, học trước quên sau.</p></div>
            <div class="pain-card"><div class="pain-icon">2</div><h3>Gặp Tây là "đứng hình"</h3><p>Biết một số từ vựng đơn lẻ nhưng khi cần ghép thành câu giao tiếp thật thì đầu óc trống rỗng.</p></div>
            <div class="pain-card"><div class="pain-icon">3</div><h3>Ngại nói vì sợ phát âm sai</h3><p>Quen đọc tiếng Anh theo kiểu Việt hóa (ví dụ đọc <em>hotel</em> thành "hô-teo") nên mất tự tin khi mở miệng.</p></div>
            <div class="pain-card"><div class="pain-icon">4</div><h3>Sợ ngữ pháp hàn lâm</h3><p>Học 12 năm phổ thông nhưng mở miệng nói câu đơn giản vẫn phân vân chia <em>am/is/are</em> hay quá khứ.</p></div>
            <div class="pain-card"><div class="pain-icon">5</div><h3>Bận rộn &amp; ngân sách eo hẹp</h3><p>Đi làm/đi học cả ngày không thể theo lịch lớp cố định và ngại đầu tư các khóa học phí chục triệu.</p></div>
          </div>
          <div class="pain-bridge">💡 Vấn đề không phải do bạn không có năng khiếu — mà vì bạn cần <strong>1 lộ trình chuẩn từng bước, chỉ 15 phút mỗi ngày!</strong></div>
        </div>
      </section>

      <!-- S03: METHOD 4 STEPS -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">⚙️ Cơ chế học 4 bước</div>
            <h2>Hệ Sinh Thái Tự Học "15 Phút Mỗi Ngày" — Chuẩn Giáo Trình Đại Học Oxford</h2>
            <p>Kết hợp sức mạnh chiều sâu của YouTube, tần suất nhắc học mỗi ngày của TikTok/Reels và học liệu PDF bài bản.</p>
          </div>
          <div class="steps-grid">
            <div class="step-card"><span class="step-num">BƯỚC 01 • 10 PHÚT</span><h3>Học sâu trên YouTube</h3><p>Xem đúng 1 bài giảng Student's Book (1A, 1B...) với giải thích ngữ pháp 3 bước cực dễ hiểu và từ vựng theo cụm.</p></div>
            <div class="step-card"><span class="step-num">BƯỚC 02 • 3 PHÚT</span><h3>Luyện nói Shadowing</h3><p>Nghe &amp; đọc đuổi theo Audio chuẩn Oxford để chỉnh âm đuôi, trọng âm và ngữ điệu ngay trong bài học.</p></div>
            <div class="step-card"><span class="step-num">BƯỚC 03 • 2 PHÚT</span><h3>Chốt kiến thức bằng PDF</h3><p>Mở tờ PDF Cheat-Sheet 1 trang + làm nhanh 5 câu Mini Workbook có đáp án để nhớ sâu không bị trôi.</p></div>
            <div class="step-card"><span class="step-num">BƯỚC 04 • MỖI TỐI</span><h3>Ôn phản xạ TikTok &amp; Reels</h3><p>Xem video 60 giây nhắc lại lỗi sai kinh điển và comment trả lời mini-quiz để duy trì thói quen 198 ngày liên tục.</p></div>
          </div>
        </div>
      </section>

      <!-- S04: INTERACTIVE 6-LEVEL ROADMAP -->
      <section class="section section-alt" id="lo-trinh">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">🗺️ Khám phá trọn bộ ${totalLessons} bài học</div>
            <h2>Lộ Trình Chi Tiết 6 Cấp Độ (A0 → C1) Bám Sát 100% Student's Book</h2>
            <p>Chọn từng cấp độ để tra cứu bài học hoặc bấm <strong>Mở Trang Chi Tiết</strong> để vào không gian học riêng từng Level.</p>
          </div>
          <div class="roadmap-tabs" id="roadmapTabs"></div>
          <div class="roadmap-panel" id="roadmapPanel"></div>
        </div>
      </section>

      <!-- S05: MINI PLACEMENT TEST -->
      <section class="section section-dark" id="test-trinh-do">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">🎯 Chẩn đoán trình độ tức thì</div>
            <h2>Không Biết Mình Nên Bắt Đầu Từ Level Mấy? Làm Ngay Test Nhanh 6 Câu (2 Phút)</h2>
            <p>6 câu hỏi đại diện cho 6 cấp độ Oxford New English File — hệ thống tự động gợi ý đúng trang Level dành cho bạn.</p>
          </div>
          <div class="quiz-box" id="quizContainer"></div>
        </div>
      </section>

      <!-- S06: PREVIEW -->
      <section class="section" id="tai-lieu-mau">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">👀 Xem trước chất lượng thực tế</div>
            <h2>Trải Nghiệm Ngay Bài Học Ngày 01 (Level 1 — Bài 1A: Hello!)</h2>
          </div>
          <div class="preview-grid">
            <div class="video-mock">
              <div>
                <span class="pill" style="background:rgba(255,255,255,0.16);color:#fff;">🎥 YOUTUBE BÀI 001/198 • 15 PHÚT</span>
                <h3 style="font-size:22px;font-weight:800;margin-top:12px;">Bài 1A: Hello! — Động Từ To Be (I / You), Số Đếm 0–10 &amp; Sửa 3 Lỗi Phát Âm</h3>
              </div>
              <div class="play-badge">▶</div>
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;font-size:13.5px;opacity:0.92;">
                <span>✅ Ngữ pháp 3 bước • ✅ Audio Oxford • ✅ Shadowing</span>
                <a href="${window.RoadmapRouter.buildHref("/level/beginner")}" data-route="/level/beginner" class="btn btn-accent btn-sm">Vào Trang Level 1 →</a>
              </div>
            </div>
            <div class="sample-docs">
              <div class="doc-card">
                <div><h4>📄 Tờ PDF Tóm Tắt 1 Trang (Mã L1-1A)</h4><p>Gọn trong đúng 1 trang A4: bảng công thức Verb Be, số 0–10 kèm IPA, mẹo <em>ho-TEL</em> &amp; 5 câu Mini Workbook có đáp án.</p></div>
                <a href="../Content_Samples/Level1_1A_Hello/04_LeadMagnet_CheatSheet_L1_1A.html" target="_blank" class="btn btn-primary btn-sm" style="white-space:nowrap;">Mở Xem Ngay</a>
              </div>
              <div class="doc-card">
                <div><h4>📱 Kịch Bản Học Nhanh 60s (TikTok &amp; FB Reels)</h4><p>Sửa ngay 2 lỗi người Việt hay mắc nhất: tránh nói <em>"Yes, I'm"</em> và phân biệt <em>Sorry? ↗</em> vs <em>Sorry! ↘</em>.</p></div>
                <a href="#dang-ky" class="btn btn-outline btn-sm" style="white-space:nowrap;">Theo dõi chuỗi</a>
              </div>
              <div class="doc-card">
                <div><h4>🎧 Bài Luyện Nghe &amp; Workbook Chuẩn Oxford</h4><p>Kèm hướng dẫn tự luyện Shadowing theo các track Audio CD1–CD4 của giáo trình để bật phản xạ nghe-nói thật.</p></div>
                <a href="#dang-ky" class="btn btn-outline btn-sm" style="white-space:nowrap;">Tải miễn phí</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- S07: VALUE STACK -->
      <section class="section section-alt">
        <div class="container">
          <div class="offer-card">
            <div style="text-align:center;">
              <div class="eyebrow">🎁 Bộ quà tặng Starter Kit cho người mới</div>
              <h2 style="font-size:clamp(24px,3.2vw,34px);font-weight:800;margin-bottom:8px;">Tất Cả Những Gì Bạn Nhận Được Khi Đăng Ký Hôm Nay</h2>
              <p style="color:#475569;">Đóng gói sẵn sàng để bạn bắt đầu Ngày 01 ngay tối nay.</p>
            </div>
            <ul class="offer-list">
              <li class="offer-item"><span>✅ <strong>Bản đồ Lộ trình 198 Ngày chi tiết 6 Cấp độ</strong> (Đầy đủ Unit, trang sách, lịch học theo tuần)</span><span class="offer-price">300.000đ</span></li>
              <li class="offer-item"><span>✅ <strong>Bộ PDF Tóm tắt 1 trang (Cheat-Sheet)</strong> dễ lưu điện thoại hoặc in ra kẹp sổ</span><span class="offer-price">500.000đ</span></li>
              <li class="offer-item"><span>✅ <strong>Bảng 44 Âm IPA Chuẩn &amp; Mẹo Khẩu Hình</strong> thiết kế riêng cho người Việt mất gốc</span><span class="offer-price">200.000đ</span></li>
              <li class="offer-item"><span>✅ <strong>Bộ Bài Tập Mini Workbook + Đáp Án + Hướng Dẫn Shadowing</strong> theo Audio chuẩn Oxford</span><span class="offer-price">300.000đ</span></li>
              <li class="offer-item"><span>✅ <strong>Tham gia Cộng Đồng Tự Học &amp; Nhắc Bài Mỗi Tối</strong> (Zalo / Facebook Group chữa phát âm)</span><span class="offer-price">200.000đ</span></li>
            </ul>
            <div class="offer-total">
              <div>
                <div style="font-size:13.5px;color:#475569;font-weight:600;">Tổng giá trị bộ tài liệu: <span style="text-decoration:line-through;">1.500.000đ</span></div>
                <div class="free-big">HÔM NAY: 0đ (MIỄN PHÍ 100%)</div>
              </div>
              <a href="#dang-ky" class="btn btn-primary">Gửi Bộ Tài Liệu Này Cho Tôi Ngay →</a>
            </div>
          </div>
        </div>
      </section>

      <!-- S08: FAQ -->
      <section class="section" id="faq">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">❓ Giải đáp thắc mắc</div>
            <h2>Những Câu Hỏi Thường Gặp Trước Khi Bắt Đầu</h2>
          </div>
          <div class="faq-list" id="homeFaqList">
            ${HOME_FAQS.map(
              (f, i) => `
              <div class="faq-item ${i === 0 ? "open" : ""}">
                <button class="faq-q" type="button"><span>${i + 1}. ${f.q}</span><span class="faq-icon">+</span></button>
                <div class="faq-a">${f.a}</div>
              </div>`
            ).join("")}
          </div>
        </div>
      </section>

      <!-- S09: FINAL CTA & LEAD FORM -->
      <section class="section section-dark" id="dang-ky">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">🚀 Bắt đầu Ngày 01 ngay hôm nay</div>
            <h2>Đăng Ký Nhận Trọn Bộ Lộ Trình 6 Cấp Độ &amp; PDF Starter Kit Miễn Phí</h2>
            <p>Điền thông tin (chỉ 20 giây) — hệ thống lưu trực tiếp lên Supabase và mở khóa ngay bộ tài liệu theo đúng cấp độ của bạn.</p>
          </div>
          <div class="form-wrap">
            <form id="leadForm" class="form-grid">
              <div class="field">
                <label for="leadName">Họ và tên của bạn *</label>
                <input type="text" id="leadName" name="name" placeholder="Ví dụ: Nguyễn Minh Anh" required />
              </div>
              <div class="field">
                <label for="leadContact">Email nhận tài liệu (hoặc Số Zalo) *</label>
                <input type="text" id="leadContact" name="contact" placeholder="VD: minhanh@gmail.com hoặc 09xx.xxx.xxx" required />
              </div>
              <div class="field">
                <label for="leadLevel">Cấp độ bạn muốn bắt đầu *</label>
                <select id="leadLevel" name="level" required>
                  ${levels.map((lv) => `<option value="${lv.code}">${lv.vi_name} (${lv.cefr} • ${lv.lessons.length} bài)</option>`).join("")}
                </select>
              </div>
              <button type="submit" class="btn btn-primary" style="width:100%;padding:16px;font-size:16.5px;">
                🎁 GỬI LỘ TRÌNH 198 NGÀY &amp; BỘ PDF CHO TÔI NGAY!
              </button>
              <div class="form-note">🔒 Bảo mật thông tin tuyệt đối • Mở tải ngay sau khi bấm nút.</div>
            </form>
          </div>
        </div>
      </section>
    `;

    // Bind Interactive 6-Level Roadmap Tabs
    let activeCode = levels[0].code;
    let searchQuery = "";
    const tabsEl = document.getElementById("roadmapTabs");
    const panelEl = document.getElementById("roadmapPanel");

    function renderHomeTabs() {
      tabsEl.innerHTML = levels
        .map(
          (lv) => `
        <button class="tab-btn ${lv.code === activeCode ? "active" : ""}" data-code="${lv.code}" type="button">
          <span>${lv.vi_name}</span>
          <span class="cefr-tag">${lv.cefr} • ${lv.lessons.length} bài</span>
        </button>`
        )
        .join("");
      tabsEl.querySelectorAll(".tab-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          activeCode = btn.dataset.code;
          searchQuery = "";
          renderHomeTabs();
          renderHomePanel();
        });
      });
    }

    function renderHomePanel() {
      const lv = levels.find((x) => x.code === activeCode) || levels[0];
      const q = searchQuery.trim().toLowerCase();
      const filtered = lv.lessons.filter(
        (l) =>
          !q ||
          l.title.toLowerCase().includes(q) ||
          l.grammar.toLowerCase().includes(q) ||
          l.vocab.toLowerCase().includes(q) ||
          l.lesson_code.toLowerCase().includes(q) ||
          l.file_unit.toLowerCase().includes(q)
      );

      const levelHref = window.RoadmapRouter.buildHref(`/level/${lv.slug}`);
      panelEl.innerHTML = `
        <div class="roadmap-summary">
          <div>
            <span class="pill" style="background:${lv.badge_bg};color:${lv.color};margin-bottom:10px;display:inline-block;">
              ${lv.vi_name} (${lv.cefr}) • Ngày ${String(lv.start_day).padStart(3, "0")} – Ngày ${String(lv.end_day).padStart(3, "0")}
            </span>
            <h3 style="font-size:23px;font-weight:800;margin-bottom:8px;">${lv.book_title}</h3>
            <p style="font-size:14.5px;color:#475569;margin-bottom:14px;"><strong>Quà tặng đi kèm:</strong> ${lv.gift_desc}</p>
            <div style="display:flex;flex-wrap:wrap;gap:10px;">
              <a href="${levelHref}" data-route="/level/${lv.slug}" class="btn btn-primary btn-sm">
                🚀 Mở Trang Chi Tiết ${lv.vi_name} →
              </a>
              <button type="button" class="btn btn-outline btn-sm" id="selectLevelCta">
                🎁 Nhận PDF ${lv.code} (${lv.lessons.length} bài)
              </button>
            </div>
          </div>
          <div class="roadmap-meta-grid">
            <div class="meta-box"><strong>🎯 Bạn đang ở đây nếu...</strong>${lv.entry_desc}</div>
            <div class="meta-box"><strong>🏆 Kết quả đạt được sau ${lv.lessons.length} bài học:</strong>${lv.outcome_desc}</div>
          </div>
        </div>

        <div class="roadmap-toolbar">
          <strong style="font-size:14.5px;">📚 Danh sách ${filtered.length}/${lv.lessons.length} bài học chi tiết từ Supabase:</strong>
          <input type="search" id="lessonSearch" class="search-input" placeholder="Tìm nhanh ngữ pháp, từ vựng, số bài (VD: past simple, 1A, travel)..." value="${searchQuery}" />
        </div>

        <div class="lesson-list">
          ${filtered
            .map(
              (l) => `
            <div class="lesson-card">
              <div class="lesson-top">
                <span class="lesson-code" style="background:${lv.badge_bg};color:${lv.color};">${l.file_unit} • Bài ${l.lesson_code} (${l.page_ref})</span>
                <span style="color:#64748b;">Ngày ${String(l.day_number).padStart(3, "0")}/198 • Mã: ${l.lead_code}</span>
              </div>
              <div class="lesson-title">${l.title}</div>
              <div class="lesson-details">
                <div><strong>Ngữ pháp:</strong> ${l.grammar}</div>
                <div><strong>Từ vựng:</strong> ${l.vocab}</div>
                <div><strong>Phát âm:</strong> ${l.pronunciation}</div>
              </div>
              ${renderLessonLinks(l)}
            </div>`
            )
            .join("")}
        </div>
      `;

      const inp = document.getElementById("lessonSearch");
      if (inp) {
        inp.addEventListener("input", (e) => {
          searchQuery = e.target.value;
          const pos = e.target.selectionStart;
          renderHomePanel();
          const next = document.getElementById("lessonSearch");
          if (next) { next.focus(); next.setSelectionRange(pos, pos); }
        });
      }
      const cta = document.getElementById("selectLevelCta");
      if (cta) {
        cta.addEventListener("click", () => {
          const sel = document.getElementById("leadLevel");
          if (sel) sel.value = lv.code;
          document.getElementById("dang-ky")?.scrollIntoView({ behavior: "smooth" });
        });
      }
    }

    renderHomeTabs();
    renderHomePanel();

    // Bind Placement Quiz (6 questions from Supabase)
    const quizEl = document.getElementById("quizContainer");
    const pQuiz = appState.placementQuiz;
    let qIdx = 0;
    let score = 0;

    function recommend(sc) {
      const idx = Math.min(Math.max(sc - 1, 0), levels.length - 1);
      const target = sc <= 1 ? levels[0] : levels[idx];
      return target;
    }

    function renderPlacementQuiz() {
      if (qIdx < pQuiz.length) {
        const cur = pQuiz[qIdx];
        const pct = Math.round(((qIdx + 1) / pQuiz.length) * 100);
        quizEl.innerHTML = `
          <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>
          <div class="quiz-step-label">Kiểm tra trình độ chuẩn Oxford • Mức ${cur.level_label || cur.level_code}</div>
          <div class="quiz-question">${cur.question}</div>
          <div class="quiz-options">
            ${cur.options.map((o, i) => `<button type="button" class="quiz-opt" data-idx="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join("")}
          </div>`;
        quizEl.querySelectorAll(".quiz-opt").forEach((b) => {
          b.addEventListener("click", () => {
            if (Number(b.dataset.idx) === cur.correct_index) score++;
            qIdx++;
            renderPlacementQuiz();
          });
        });
      } else {
        const rec = recommend(score);
        const recHref = window.RoadmapRouter.buildHref(`/level/${rec.slug}`);
        quizEl.innerHTML = `
          <div class="quiz-result">
            <div class="quiz-result-badge">KẾT QUẢ TEST NHANH: ${score} / ${pQuiz.length} CÂU ĐÚNG</div>
            <h3 style="font-size:24px;font-weight:800;margin-bottom:10px;">Gợi ý bắt đầu: ${rec.vi_name} (${rec.cefr})</h3>
            <p style="color:#475569;margin-bottom:22px;font-size:15.5px;">${rec.entry_desc} Hãy bắt đầu từ Ngày ${String(rec.start_day).padStart(3, "0")} (${rec.lessons.length} bài học).</p>
            <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;">
              <a href="${recHref}" data-route="/level/${rec.slug}" class="btn btn-primary">🚀 Vào Ngay Trang ${rec.vi_name} →</a>
              <button type="button" class="btn btn-outline" id="quizRetry">Làm lại bài test</button>
            </div>
          </div>`;
        document.getElementById("quizRetry")?.addEventListener("click", () => {
          qIdx = 0; score = 0; renderPlacementQuiz();
        });
      }
    }
    renderPlacementQuiz();

    bindFaqAccordions(rootEl);
    bindLeadForm("L1", "/");
  }

  // ==================== LEVEL VIEW (/level/:slug) ====================
  function renderLevelView(rootEl, levelCode) {
    const levels = appState.levels;
    const lvIdx = levels.findIndex((x) => x.code === levelCode);
    const lv = levels[lvIdx] || levels[0];
    const prevLv = lvIdx > 0 ? levels[lvIdx - 1] : null;
    const nextLv = lvIdx < levels.length - 1 ? levels[lvIdx + 1] : null;

    applyTheme({
      primary: lv.color,
      dark: lv.color_dark,
      soft: lv.color_soft,
      border: lv.color_border,
      heroGrad: lv.hero_grad,
    });
    updateSeo(lv.seo_title, lv.seo_description);

    const navCta = document.getElementById("navCtaBtn");
    if (navCta) navCta.textContent = `Nhận Tài Liệu ${lv.code} →`;
    const stickyTxt = document.getElementById("stickyMobileText");
    if (stickyTxt) stickyTxt.textContent = `🎁 Bộ PDF & Workbook ${lv.code} Miễn phí`;

    // Group lessons by File/Unit
    const filesMap = new Map();
    lv.lessons.forEach((les) => {
      if (!filesMap.has(les.file_unit)) filesMap.set(les.file_unit, []);
      filesMap.get(les.file_unit).push(les);
    });
    const fileNames = Array.from(filesMap.keys());

    // LocalStorage progress tracker per level
    const PROG_KEY = `english_roadmap_done_${lv.code}`;
    let doneSet;
    try { doneSet = new Set(JSON.parse(localStorage.getItem(PROG_KEY) || "[]")); }
    catch { doneSet = new Set(); }
    const saveDone = () => localStorage.setItem(PROG_KEY, JSON.stringify(Array.from(doneSet)));

    rootEl.innerHTML = `
      <!-- Quick 6-Level Switcher Bar -->
      <div class="level-switcher-bar">
        <div class="container level-switcher-inner">
          <a href="${window.RoadmapRouter.buildHref("/")}" data-route="/" class="breadcrumb-home">← Lộ trình tổng 198 ngày</a>
          <div class="lv-switcher-pills">
            ${levels
              .map((item) => {
                const active = item.code === lv.code;
                return `<a class="lv-switch-pill ${active ? "active" : ""}" href="${window.RoadmapRouter.buildHref(`/level/${item.slug}`)}" data-route="/level/${item.slug}" style="${active ? `background:${item.color};color:#fff;border-color:${item.color};` : ""}">
                  <strong>${item.code}</strong><span>${item.cefr}</span>
                </a>`;
              })
              .join("")}
          </div>
        </div>
      </div>

      <!-- LEVEL HERO -->
      <section class="hero">
        <div class="container hero-grid">
          <div>
            <div class="eyebrow">${lv.badge_text}</div>
            <h1>${lv.headline}</h1>
            <p class="hero-sub">${lv.subheadline}</p>
            <ul class="hero-bullets">
              ${(lv.bullets || []).map((b) => `<li><span class="check-dot" style="background:${lv.color_soft};color:${lv.color};">✓</span><span>${b}</span></li>`).join("")}
            </ul>
            <div class="hero-actions">
              <a href="#dang-ky" class="btn btn-primary">🎁 Nhận Trọn Bộ Tài Liệu ${lv.code} Miễn Phí →</a>
              <a href="#chuong-trinh" class="btn btn-outline">📚 Xem Đủ ${lv.lessons.length} Bài Học (${fileNames.length} Files)</a>
            </div>
            <div class="hero-trust">
              <span>📖 Giáo trình: <strong>${lv.book_title}</strong></span>
              <span>•</span>
              <span>🗓️ Ngày ${String(lv.start_day).padStart(3, "0")} – ${String(lv.end_day).padStart(3, "0")}</span>
            </div>
          </div>

          <div class="hero-card">
            <div class="hero-card-top" style="background:${lv.hero_grad};">
              <small>TỔNG QUAN CẤP ĐỘ ${lv.level_num} / 6</small>
              <h3>${lv.vi_name} (${lv.cefr})</h3>
              <p>${lv.book_title}</p>
            </div>
            <div class="lv-stat-grid">
              <div class="lv-stat-box"><strong>${fileNames.length}</strong><span>Files / Units</span></div>
              <div class="lv-stat-box"><strong>${lv.lessons.length}</strong><span>Video YouTube</span></div>
              <div class="lv-stat-box"><strong>${lv.lessons.length}</strong><span>TikTok + Reels</span></div>
              <div class="lv-stat-box"><strong>${lv.lessons.length}</strong><span>PDF Cheat-Sheet</span></div>
            </div>
            <div class="meta-box" style="margin-top:14px;"><strong>🎯 Phù hợp với bạn nếu:</strong>${lv.entry_desc}</div>
            <div class="meta-box" style="margin-top:10px;border-color:${lv.color_border};background:${lv.color_soft};">
              <strong style="color:${lv.color};">🏆 Cam kết đầu ra sau ${lv.lessons.length} ngày:</strong>${lv.outcome_desc}
            </div>
          </div>
        </div>
      </section>

      <!-- LEVEL PAIN POINTS -->
      <section class="section section-alt">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">💔 Nhận diện rào cản ở ngưỡng ${lv.code}</div>
            <h2>${lv.pains_title}</h2>
            <p>Hiểu rõ điểm nghẽn hiện tại để xử lý triệt để ngay trong từng Unit của cấp độ này.</p>
          </div>
          <div class="pain-grid">
            ${(lv.pains || []).map((p, i) => `<div class="pain-card"><div class="pain-icon">${i + 1}</div><h3>${p.title}</h3><p>${p.desc}</p></div>`).join("")}
          </div>
        </div>
      </section>

      <!-- 4 MASTERY PILLARS -->
      <section class="section">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">🏆 4 Trụ cột đầu ra của cấp độ ${lv.code}</div>
            <h2>Bạn Sẽ Làm Chủ Những Gì Sau Khi Hoàn Thành Cấp Độ Này?</h2>
          </div>
          <div class="steps-grid">
            ${(lv.pillars || []).map((pl, i) => `<div class="step-card"><span class="step-num">${pl.icon} TRỤ CỘT 0${i + 1}</span><h3>${pl.title}</h3><p>${pl.desc}</p></div>`).join("")}
          </div>
        </div>
      </section>

      <!-- FULL INTERACTIVE SYLLABUS + PROGRESS TRACKER -->
      <section class="section section-alt" id="chuong-trinh">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">📚 Giáo trình chi tiết từng File / Unit</div>
            <h2>Danh Sách Đầy Đủ ${lv.lessons.length} Bài Học (${lv.code}) &amp; Bảng Theo Dõi Tiến Độ</h2>
            <p>Tích chọn ô vuông sau khi học xong mỗi bài — tiến độ được lưu tự động ngay trên trình duyệt của bạn.</p>
          </div>

          <div class="progress-card">
            <div class="progress-top">
              <strong id="lvProgressText" style="font-size:15px;">Tiến độ tự học ${lv.code}: 0%</strong>
              <input type="search" id="lvLessonSearch" class="search-input" style="max-width:360px;" placeholder="Tìm nhanh bài học, ngữ pháp, từ vựng..." />
            </div>
            <div class="progress-track"><div class="progress-fill" id="lvProgressFill"></div></div>
          </div>

          <div class="file-filter-bar" id="fileFilterBar"></div>
          <div id="syllabusContainer"></div>
        </div>
      </section>

      <!-- LEVEL 5-QUESTION QUIZ -->
      <section class="section section-dark" id="test-cap-do">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">🎯 Mini-Test chuyên sâu cấp độ ${lv.code}</div>
            <h2>Kiểm Tra Nhanh 5 Câu Chuẩn Kiến Thức ${lv.code} (Có Giải Thích Đáp Án)</h2>
          </div>
          <div class="quiz-box" id="lvQuizContainer"></div>
        </div>
      </section>

      <!-- LEVEL VALUE STACK -->
      <section class="section">
        <div class="container">
          <div class="offer-card">
            <div style="text-align:center;">
              <div class="eyebrow">🎁 Bộ tài liệu độc quyền dành riêng cho ${lv.code}</div>
              <h2 style="font-size:clamp(24px,3.2vw,34px);font-weight:800;margin-bottom:8px;">Nhận Trọn Bộ Học Liệu ${lv.code} Miễn Phí 100%</h2>
            </div>
            <ul class="offer-list">
              ${(lv.offer_items || []).map((it) => `<li class="offer-item"><span>✅ <strong>${it.name}</strong></span><span class="offer-price">${it.price}</span></li>`).join("")}
            </ul>
            <div class="offer-total">
              <div>
                <div style="font-size:13.5px;color:#475569;font-weight:600;">Bộ tài liệu tự học chuyên sâu ${lv.code}</div>
                <div class="free-big">MIỄN PHÍ 100% HÔM NAY</div>
              </div>
              <a href="#dang-ky" class="btn btn-primary">Nhận Bộ Tài Liệu ${lv.code} Ngay →</a>
            </div>
          </div>
        </div>
      </section>

      <!-- LEVEL FAQS -->
      <section class="section section-alt" id="faq">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">❓ Câu hỏi thường gặp về ${lv.code}</div>
            <h2>Giải Đáp Nhanh Trước Khi Bắt Đầu Cấp Độ Này</h2>
          </div>
          <div class="faq-list">
            ${(lv.faqs || []).map((f, i) => `
              <div class="faq-item ${i === 0 ? "open" : ""}">
                <button class="faq-q" type="button"><span>${i + 1}. ${f.q}</span><span class="faq-icon">+</span></button>
                <div class="faq-a">${f.a}</div>
              </div>`).join("")}
          </div>
        </div>
      </section>

      <!-- LEVEL LEAD FORM -->
      <section class="section section-dark" id="dang-ky">
        <div class="container">
          <div class="section-header">
            <div class="eyebrow">🚀 Nhận tài liệu trong 30 giây</div>
            <h2>Đăng Ký Nhận Trọn Bộ Tài Liệu ${lv.vi_name} (${lv.lessons.length} Bài) Miễn Phí</h2>
            <p>Điền thông tin để mở khóa ngay link tải bộ PDF tóm tắt, Workbook và Playlist YouTube của cấp độ này.</p>
          </div>
          <div class="form-wrap">
            <form id="leadForm" class="form-grid">
              <div class="field"><label for="leadName">Họ và tên của bạn *</label><input type="text" id="leadName" name="name" placeholder="Ví dụ: Nguyễn Minh Anh" required /></div>
              <div class="field"><label for="leadContact">Email nhận tài liệu (hoặc Số Zalo) *</label><input type="text" id="leadContact" name="contact" placeholder="VD: minhanh@gmail.com hoặc 09xx.xxx.xxx" required /></div>
              <input type="hidden" id="leadLevel" name="level" value="${lv.code}" />
              <button type="submit" class="btn btn-primary" style="width:100%;padding:16px;font-size:16.5px;">🎁 GỬI BỘ TÀI LIỆU ${lv.code} CHO TÔI NGAY!</button>
              <div class="form-note">🔒 Lưu trữ bảo mật trên Supabase • Mở tải ngay lập tức sau khi bấm nút.</div>
            </form>
          </div>
        </div>
      </section>

      <!-- JOURNEY PREV / HUB / NEXT -->
      <section class="section">
        <div class="container">
          <div class="section-header" style="margin-bottom:28px;">
            <div class="eyebrow">🧭 Tiếp nối lộ trình 6 cấp độ</div>
            <h2>Chuyển Nhanh Giữa Các Cấp Độ Trong Hệ Sinh Thái 198 Ngày</h2>
          </div>
          <div class="journey-grid">
            ${
              prevLv
                ? `<a class="journey-card" href="${window.RoadmapRouter.buildHref(`/level/${prevLv.slug}`)}" data-route="/level/${prevLv.slug}"><small>← CẤP ĐỘ TRƯỚC</small><strong>${prevLv.vi_name} (${prevLv.cefr})</strong></a>`
                : `<a class="journey-card" href="${window.RoadmapRouter.buildHref("/")}" data-route="/"><small>← ĐIỂM XUẤT PHÁT</small><strong>Trang Chủ Lộ Trình 6 Cấp Độ</strong></a>`
            }
            <a class="journey-card center" href="${window.RoadmapRouter.buildHref("/")}" data-route="/"><small>🗺️ TỔNG QUAN HỆ SINH THÁI</small><strong>Xem Cả 6 Cấp Độ (198 Bài)</strong></a>
            ${
              nextLv
                ? `<a class="journey-card right" href="${window.RoadmapRouter.buildHref(`/level/${nextLv.slug}`)}" data-route="/level/${nextLv.slug}"><small>CẤP ĐỘ TIẾP THEO →</small><strong>${nextLv.vi_name} (${nextLv.cefr})</strong></a>`
                : `<a class="journey-card right" href="#dang-ky"><small>🏆 ĐÍCH ĐẾN C1</small><strong>Nhận Bộ C1 Mastery Pack Ngay</strong></a>`
            }
          </div>
        </div>
      </section>
    `;

    // Interactive Syllabus & Progress Tracker
    let selectedFile = "ALL";
    let query = "";

    function updateProgress() {
      const cnt = doneSet.size;
      const pct = lv.lessons.length ? Math.round((cnt / lv.lessons.length) * 100) : 0;
      const fill = document.getElementById("lvProgressFill");
      const txt = document.getElementById("lvProgressText");
      if (fill) fill.style.width = `${pct}%`;
      if (txt) txt.textContent = `Tiến độ tự học ${lv.code}: ${cnt}/${lv.lessons.length} bài (${pct}%)`;
    }

    function renderSyllabus() {
      const filterBar = document.getElementById("fileFilterBar");
      const container = document.getElementById("syllabusContainer");
      filterBar.innerHTML =
        `<button type="button" class="file-pill ${selectedFile === "ALL" ? "active" : ""}" data-file="ALL">Tất cả (${lv.lessons.length} bài)</button>` +
        fileNames.map((fn) => `<button type="button" class="file-pill ${selectedFile === fn ? "active" : ""}" data-file="${fn}">${fn} (${filesMap.get(fn).length})</button>`).join("");

      filterBar.querySelectorAll(".file-pill").forEach((b) => {
        b.addEventListener("click", () => { selectedFile = b.dataset.file; renderSyllabus(); });
      });

      const q = query.trim().toLowerCase();
      const groups = selectedFile === "ALL" ? fileNames : [selectedFile];
      let matched = 0;

      const html = groups
        .map((fn) => {
          const items = filesMap.get(fn).filter(
            (l) => !q || l.title.toLowerCase().includes(q) || l.grammar.toLowerCase().includes(q) || l.vocab.toLowerCase().includes(q) || l.pronunciation.toLowerCase().includes(q) || l.lesson_code.toLowerCase().includes(q)
          );
          if (!items.length) return "";
          matched += items.length;
          const doneInFile = items.filter((i) => doneSet.has(i.lead_code)).length;
          return `
          <div class="file-group">
            <div class="file-group-head">
              <div><strong>${fn}</strong><span style="color:#64748b;font-size:13px;margin-left:8px;">${items.length} bài học • Đã xong ${doneInFile}/${items.length}</span></div>
              <span class="pill" style="background:${lv.color_soft};color:${lv.color};">${lv.code} • ${fn}</span>
            </div>
            <div class="lesson-list-full">
              ${items
                .map((l) => {
                  const isDone = doneSet.has(l.lead_code);
                  return `
                <div class="lesson-card ${isDone ? "lesson-done" : ""}">
                  <div class="lesson-top">
                    <label class="done-toggle" title="Đánh dấu đã học xong bài này">
                      <input type="checkbox" class="lesson-check" data-code="${l.lead_code}" ${isDone ? "checked" : ""} />
                      <span class="lesson-code" style="background:${lv.color_soft};color:${lv.color};">Bài ${l.lesson_code} (${l.page_ref})</span>
                    </label>
                    <span style="color:#64748b;">Ngày ${String(l.day_number).padStart(3, "0")} • Mã: <strong>${l.lead_code}</strong></span>
                  </div>
                  <div class="lesson-title">${l.title}</div>
                  <div class="lesson-details">
                    <div><strong>Ngữ pháp:</strong> ${l.grammar}</div>
                    <div><strong>Từ vựng:</strong> ${l.vocab}</div>
                    <div><strong>Phát âm:</strong> ${l.pronunciation}</div>
                  </div>
                  ${renderLessonLinks(l)}
                </div>`;
                })
                .join("")}
            </div>
          </div>`;
        })
        .join("");

      container.innerHTML = matched
        ? html
        : `<div class="meta-box" style="text-align:center;padding:28px;">Không tìm thấy bài học khớp với "<strong>${query}</strong>".</div>`;

      container.querySelectorAll(".lesson-check").forEach((cb) => {
        cb.addEventListener("change", (e) => {
          const c = e.target.dataset.code;
          if (e.target.checked) doneSet.add(c); else doneSet.delete(c);
          saveDone();
          updateProgress();
          renderSyllabus();
        });
      });
      updateProgress();
    }

    document.getElementById("lvLessonSearch")?.addEventListener("input", (e) => {
      query = e.target.value;
      renderSyllabus();
    });
    renderSyllabus();

    // Level Diagnostic Quiz (5 questions from Supabase)
    const quizBox = document.getElementById("lvQuizContainer");
    const qs = lv.quiz || [];
    let qIdx = 0;
    let userAns = [];

    function renderLevelQuiz() {
      if (qIdx < qs.length) {
        const cur = qs[qIdx];
        const pct = Math.round(((qIdx + 1) / qs.length) * 100);
        quizBox.innerHTML = `
          <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>
          <div class="quiz-step-label">Kiểm tra năng lực ${lv.vi_name} (${lv.cefr}) • Câu ${qIdx + 1}/${qs.length}</div>
          <div class="quiz-question">${cur.question}</div>
          <div class="quiz-options">
            ${cur.options.map((o, i) => `<button type="button" class="quiz-opt" data-idx="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join("")}
          </div>`;
        quizBox.querySelectorAll(".quiz-opt").forEach((b) => {
          b.addEventListener("click", () => {
            userAns.push(Number(b.dataset.idx));
            qIdx++;
            renderLevelQuiz();
          });
        });
      } else {
        const correctCnt = qs.reduce((acc, q, i) => acc + (userAns[i] === q.correct_index ? 1 : 0), 0);
        const verdict =
          correctCnt >= 4
            ? `Bạn đã nắm khá vững nền tảng ${lv.code}! Hãy rà lại các chủ điểm còn thiếu hoặc tiến lên cấp độ tiếp theo.`
            : `Rất đúng cấp độ! Bắt đầu ngay từ Ngày ${String(lv.start_day).padStart(3, "0")} của ${lv.vi_name} để xây chắc từng bài.`;
        quizBox.innerHTML = `
          <div class="quiz-result">
            <div class="quiz-result-badge">KẾT QUẢ TEST ${lv.code}: ${correctCnt} / ${qs.length} CÂU ĐÚNG</div>
            <h3 style="font-size:22px;font-weight:800;margin-bottom:8px;">${verdict}</h3>
          </div>
          <div class="quiz-review-list">
            ${qs
              .map((q, i) => {
                const ok = userAns[i] === q.correct_index;
                return `<div class="quiz-review-item ${ok ? "ok" : "wrong"}">
                  <div><strong>${ok ? "✅" : "❌"} ${q.question}</strong></div>
                  <div style="font-size:13.5px;margin-top:4px;">Đáp án đúng: <strong>${q.options[q.correct_index]}</strong> — ${q.explanation}</div>
                </div>`;
              })
              .join("")}
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:20px;">
            <a href="#dang-ky" class="btn btn-primary">🎁 Tải Ngay Trọn Bộ PDF &amp; Workbook ${lv.code} →</a>
            <button type="button" class="btn btn-outline" id="lvQuizRetry">Làm lại bài test</button>
          </div>`;
        document.getElementById("lvQuizRetry")?.addEventListener("click", () => {
          qIdx = 0; userAns = []; renderLevelQuiz();
        });
      }
    }
    renderLevelQuiz();

    bindFaqAccordions(rootEl);
    bindLeadForm(lv.code, `/level/${lv.slug}`);
  }

  // ==================== BOOTSTRAP ====================
  async function boot() {
    const rootEl = document.getElementById("appRoot");
    appState = await window.RoadmapAPI.loadAllData();

    const dbBadge = document.getElementById("dbStatusBadge");
    if (dbBadge) {
      dbBadge.textContent =
        appState.source === "supabase"
          ? "🟢 Dữ liệu đồng bộ trực tiếp từ Supabase (6 Cấp độ • 198 Bài học)"
          : "🟡 Chế độ dữ liệu dự phòng cục bộ (6 Cấp độ • 198 Bài học)";
    }

    window.RoadmapRouter.start((route) => {
      currentRoute = route;
      if (route.name === "level" && route.code) {
        renderLevelView(rootEl, route.code);
      } else {
        renderHomeView(rootEl);
      }
      syncAllRouteHrefs();

      if (route.anchor) {
        setTimeout(() => document.getElementById(route.anchor)?.scrollIntoView({ behavior: "smooth" }), 60);
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }
    });

    // Sticky Mobile Bar Scroll Handler
    const stickyBar = document.getElementById("stickyMobile");
    window.addEventListener("scroll", () => {
      if (!stickyBar) return;
      const formTarget = document.getElementById("dang-ky");
      const isMobile = window.innerWidth <= 768;
      const scrolled = window.scrollY > 480;
      const rect = formTarget ? formTarget.getBoundingClientRect() : null;
      const visible = rect ? rect.top < window.innerHeight && rect.bottom > 0 : false;
      stickyBar.classList.toggle("visible", isMobile && scrolled && !visible);
    });
  }

  boot();
})();
