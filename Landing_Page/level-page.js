(function () {
  const FORM_WEBHOOK_URL = "";
  const levelId = document.body.dataset.level || "L1";
  const allLevels = window.CURRICULUM_LEVELS || [];
  const lv = allLevels.find((x) => x.id === levelId) || allLevels[0];
  const detail = (window.LEVEL_PAGE_DETAILS || {})[levelId];
  if (!lv || !detail) return;

  // Apply Level brand color palette to CSS custom properties
  const root = document.documentElement;
  root.style.setProperty("--primary", lv.color);
  root.style.setProperty("--primary-dark", detail.colorDark);
  root.style.setProperty("--primary-soft", detail.colorSoft);
  root.style.setProperty("--level-border", detail.colorBorder);
  root.style.setProperty("--level-hero-grad", detail.heroGrad);

  // Progress Tracker persistence (localStorage per level)
  const PROG_KEY = `english_roadmap_done_${lv.id}`;
  function loadDoneSet() {
    try { return new Set(JSON.parse(localStorage.getItem(PROG_KEY) || "[]")); }
    catch { return new Set(); }
  }
  function saveDoneSet(set) {
    localStorage.setItem(PROG_KEY, JSON.stringify(Array.from(set)));
  }
  const doneSet = loadDoneSet();

  // Group lessons by File/Unit
  const filesMap = new Map();
  lv.lessons.forEach((les) => {
    if (!filesMap.has(les.file)) filesMap.set(les.file, []);
    filesMap.get(les.file).push(les);
  });
  const fileNames = Array.from(filesMap.keys());

  // 1. Render Level Switcher Bar
  const switcherEl = document.getElementById("levelSwitcher");
  if (switcherEl) {
    switcherEl.innerHTML = allLevels
      .map((item) => {
        const d = window.LEVEL_PAGE_DETAILS[item.id];
        const active = item.id === lv.id ? "active" : "";
        return `<a class="lv-switch-pill ${active}" href="${d.slug}" style="${active ? `background:${item.color};color:#fff;border-color:${item.color};` : ""}">
          <strong>${item.id}</strong><span>${item.cefr}</span>
        </a>`;
      })
      .join("");
  }

  // 2. Render Hero
  const heroEl = document.getElementById("lvHeroContent");
  if (heroEl) {
    heroEl.innerHTML = `
      <div>
        <div class="eyebrow" style="background:${detail.colorSoft};color:${lv.color};border-color:${detail.colorBorder};">${detail.badgeText}</div>
        <h1>${detail.headline}</h1>
        <p class="hero-sub">${detail.subheadline}</p>
        <ul class="hero-bullets">
          ${detail.bullets.map((b) => `<li><span class="check-dot" style="background:${detail.colorSoft};color:${lv.color};">✓</span><span>${b}</span></li>`).join("")}
        </ul>
        <div class="hero-actions">
          <a href="#dang-ky" class="btn btn-primary">🎁 Nhận Trọn Bộ Tài Liệu ${lv.id} Miễn Phí →</a>
          <a href="#chuong-trinh" class="btn btn-outline">📚 Xem Đủ ${lv.count} Bài Học (${fileNames.length} Files)</a>
        </div>
        <div class="hero-trust">
          <span>📖 Giáo trình: <strong>${lv.bookTitle}</strong></span>
          <span>•</span>
          <span>🗓️ Ngày ${String(lv.startDay).padStart(3, "0")} – ${String(lv.endDay).padStart(3, "0")}</span>
        </div>
      </div>

      <div class="hero-card">
        <div class="hero-card-top" style="background:${detail.heroGrad};">
          <small>TỔNG QUAN CẤP ĐỘ ${lv.num} / 6</small>
          <h3>${lv.viName} (${lv.cefr})</h3>
          <p>${lv.bookTitle}</p>
        </div>
        <div class="lv-stat-grid">
          <div class="lv-stat-box"><strong>${fileNames.length}</strong><span>Files / Units</span></div>
          <div class="lv-stat-box"><strong>${lv.count}</strong><span>Video YouTube</span></div>
          <div class="lv-stat-box"><strong>${lv.count}</strong><span>TikTok + Reels</span></div>
          <div class="lv-stat-box"><strong>${lv.count}</strong><span>PDF Cheat-Sheet</span></div>
        </div>
        <div class="meta-box" style="margin-top:14px;">
          <strong>🎯 Phù hợp với bạn nếu:</strong>
          ${lv.entry}
        </div>
        <div class="meta-box" style="margin-top:10px;border-color:${detail.colorBorder};background:${detail.colorSoft};">
          <strong style="color:${lv.color};">🏆 Cam kết đầu ra sau ${lv.count} ngày:</strong>
          ${lv.outcome}
        </div>
      </div>
    `;
  }

  // 3. Render Pain Points
  const painsHead = document.getElementById("lvPainsTitle");
  if (painsHead) painsHead.textContent = detail.painsTitle;
  const painsGrid = document.getElementById("lvPainsGrid");
  if (painsGrid) {
    painsGrid.innerHTML = detail.pains
      .map(
        (p, idx) => `
      <div class="pain-card">
        <div class="pain-icon">${idx + 1}</div>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
      </div>`
      )
      .join("");
  }

  // 4. Render 4 Mastery Pillars
  const pillarsGrid = document.getElementById("lvPillarsGrid");
  if (pillarsGrid) {
    pillarsGrid.innerHTML = detail.pillars
      .map(
        (pl, idx) => `
      <div class="step-card">
        <span class="step-num">${pl.icon} TRỤ CỘT 0${idx + 1}</span>
        <h3>${pl.title}</h3>
        <p>${pl.desc}</p>
      </div>`
      )
      .join("");
  }

  // 5. Render Interactive Full Syllabus (File filters + Search + Progress Tracker)
  let selectedFile = "ALL";
  let query = "";

  function updateProgressUI() {
    const count = doneSet.size;
    const pct = Math.round((count / lv.count) * 100);
    const bar = document.getElementById("lvProgressFill");
    const txt = document.getElementById("lvProgressText");
    if (bar) bar.style.width = `${pct}%`;
    if (txt) txt.textContent = `Tiến độ tự học ${lv.id}: ${count}/${lv.count} bài (${pct}%)`;
  }

  function renderSyllabus() {
    const filterBar = document.getElementById("fileFilterBar");
    const container = document.getElementById("syllabusContainer");
    if (!filterBar || !container) return;

    filterBar.innerHTML =
      `<button type="button" class="file-pill ${selectedFile === "ALL" ? "active" : ""}" data-file="ALL">Tất cả (${lv.count} bài)</button>` +
      fileNames
        .map(
          (fn) =>
            `<button type="button" class="file-pill ${selectedFile === fn ? "active" : ""}" data-file="${fn}">${fn} (${filesMap.get(fn).length})</button>`
        )
        .join("");

    filterBar.querySelectorAll(".file-pill").forEach((b) => {
      b.addEventListener("click", () => {
        selectedFile = b.dataset.file;
        renderSyllabus();
      });
    });

    const q = query.trim().toLowerCase();
    const groupsToShow = selectedFile === "ALL" ? fileNames : [selectedFile];
    let totalMatched = 0;

    const html = groupsToShow
      .map((fn) => {
        const items = filesMap.get(fn).filter(
          (l) =>
            !q ||
            l.title.toLowerCase().includes(q) ||
            l.grammar.toLowerCase().includes(q) ||
            l.vocab.toLowerCase().includes(q) ||
            l.pronunciation.toLowerCase().includes(q) ||
            l.code.toLowerCase().includes(q)
        );
        if (!items.length) return "";
        totalMatched += items.length;
        const doneInFile = items.filter((i) => doneSet.has(i.leadCode)).length;
        return `
        <div class="file-group">
          <div class="file-group-head">
            <div>
              <strong>${fn}</strong>
              <span style="color:#64748b;font-size:13px;margin-left:8px;">${items.length} bài học • Đã hoàn thành ${doneInFile}/${items.length}</span>
            </div>
            <span class="pill" style="background:${detail.colorSoft};color:${lv.color};">${lv.id} • ${fn}</span>
          </div>
          <div class="lesson-list-full">
            ${items
              .map((l) => {
                const isDone = doneSet.has(l.leadCode);
                return `
              <div class="lesson-card ${isDone ? "lesson-done" : ""}">
                <div class="lesson-top">
                  <label class="done-toggle" title="Đánh dấu đã học xong bài này">
                    <input type="checkbox" class="lesson-check" data-code="${l.leadCode}" ${isDone ? "checked" : ""} />
                    <span class="lesson-code" style="background:${detail.colorSoft};color:${lv.color};">Bài ${l.code} (${l.page})</span>
                  </label>
                  <span style="color:#64748b;">Ngày ${String(l.day).padStart(3, "0")} • Mã: <strong>${l.leadCode}</strong></span>
                </div>
                <div class="lesson-title">${l.title}</div>
                <div class="lesson-details">
                  <div><strong>Ngữ pháp:</strong> ${l.grammar}</div>
                  <div><strong>Từ vựng:</strong> ${l.vocab}</div>
                  <div><strong>Phát âm:</strong> ${l.pronunciation}</div>
                </div>
              </div>`;
              })
              .join("")}
          </div>
        </div>`;
      })
      .join("");

    container.innerHTML =
      totalMatched > 0
        ? html
        : `<div class="meta-box" style="text-align:center;padding:28px;">Không tìm thấy bài học nào khớp với từ khóa "<strong>${query}</strong>". Hãy thử từ khóa khác!</div>`;

    container.querySelectorAll(".lesson-check").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const code = e.target.dataset.code;
        if (e.target.checked) doneSet.add(code);
        else doneSet.delete(code);
        saveDoneSet(doneSet);
        updateProgressUI();
        renderSyllabus();
      });
    });
    updateProgressUI();
  }

  const searchInput = document.getElementById("lvLessonSearch");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      query = e.target.value;
      renderSyllabus();
    });
  }
  renderSyllabus();

  // 6. Render Level-Specific 5-Question Diagnostic Quiz with Explanations
  const quizBox = document.getElementById("lvQuizContainer");
  let qIdx = 0;
  let userAnswers = [];

  function renderQuiz() {
    if (!quizBox) return;
    const qs = detail.quiz;
    if (qIdx < qs.length) {
      const cur = qs[qIdx];
      const pct = Math.round(((qIdx + 1) / qs.length) * 100);
      quizBox.innerHTML = `
        <div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>
        <div class="quiz-step-label">Kiểm tra năng lực ${lv.viName} (${lv.cefr}) • Câu ${qIdx + 1}/${qs.length}</div>
        <div class="quiz-question">${cur.q}</div>
        <div class="quiz-options">
          ${cur.opts.map((o, i) => `<button type="button" class="quiz-opt" data-idx="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join("")}
        </div>`;
      quizBox.querySelectorAll(".quiz-opt").forEach((btn) => {
        btn.addEventListener("click", () => {
          userAnswers.push(Number(btn.dataset.idx));
          qIdx++;
          renderQuiz();
        });
      });
    } else {
      const correctCount = qs.reduce((acc, q, i) => acc + (userAnswers[i] === q.correct ? 1 : 0), 0);
      const verdict =
        correctCount >= 4
          ? `Bạn đã nắm khá tốt nền tảng ${lv.id}! Hãy học nhanh các bài còn hổng hoặc nâng cấp sang cấp độ tiếp theo.`
          : `Rất đúng cấp độ! Bắt đầu ngay từ Ngày ${String(lv.startDay).padStart(3, "0")} của ${lv.viName} sẽ giúp bạn lấp kín toàn bộ lỗ hổng này.`;

      quizBox.innerHTML = `
        <div class="quiz-result">
          <div class="quiz-result-badge">KẾT QUẢ TEST ${lv.id}: ${correctCount} / ${qs.length} CÂU ĐÚNG</div>
          <h3 style="font-size:22px;font-weight:800;margin-bottom:8px;">${verdict}</h3>
        </div>
        <div class="quiz-review-list">
          ${qs
            .map((q, i) => {
              const ok = userAnswers[i] === q.correct;
              return `
            <div class="quiz-review-item ${ok ? "ok" : "wrong"}">
              <div><strong>${ok ? "✅" : "❌"} ${q.q}</strong></div>
              <div style="font-size:13.5px;margin-top:4px;">Đáp án đúng: <strong>${q.opts[q.correct]}</strong> — ${q.explain}</div>
            </div>`;
            })
            .join("")}
        </div>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin-top:20px;">
          <a href="#dang-ky" class="btn btn-primary">🎁 Tải Ngay Trọn Bộ PDF & Workbook ${lv.id} →</a>
          <button type="button" class="btn btn-outline" id="lvQuizRetry">Làm lại bài test</button>
        </div>`;
      document.getElementById("lvQuizRetry").addEventListener("click", () => {
        qIdx = 0;
        userAnswers = [];
        renderQuiz();
      });
    }
  }
  renderQuiz();

  // 7. Render Value Stack
  const offerList = document.getElementById("lvOfferList");
  if (offerList) {
    offerList.innerHTML = detail.offerItems
      .map((it) => `<li class="offer-item"><span>✅ <strong>${it.name}</strong></span><span class="offer-price">${it.price}</span></li>`)
      .join("");
  }

  // 8. Render FAQs
  const faqList = document.getElementById("lvFaqList");
  if (faqList) {
    faqList.innerHTML = detail.faqs
      .map(
        (f, i) => `
      <div class="faq-item ${i === 0 ? "open" : ""}">
        <button class="faq-q" type="button"><span>${i + 1}. ${f.q}</span><span class="faq-icon">+</span></button>
        <div class="faq-a">${f.a}</div>
      </div>`
      )
      .join("");
    faqList.querySelectorAll(".faq-q").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.parentElement;
        const wasOpen = item.classList.contains("open");
        faqList.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("open"));
        if (!wasOpen) item.classList.add("open");
      });
    });
  }

  // 9. Render Prev / Next Level Journey Navigation
  const navCards = document.getElementById("levelJourneyNav");
  if (navCards) {
    navCards.innerHTML = `
      ${
        detail.prevLevel
          ? `<a class="journey-card" href="${detail.prevLevel.slug}"><small>← CẤP ĐỘ TRƯỚC</small><strong>${detail.prevLevel.label}</strong></a>`
          : `<a class="journey-card" href="index.html"><small>← ĐIỂM XUẤT PHÁT</small><strong>Trang Chủ Lộ Trình 6 Cấp Độ</strong></a>`
      }
      <a class="journey-card center" href="index.html"><small>🗺️ TỔNG QUAN HỆ SINH THÁI</small><strong>Xem Cả 6 Cấp Độ (198 Bài)</strong></a>
      ${
        detail.nextLevel
          ? `<a class="journey-card right" href="${detail.nextLevel.slug}"><small>CẤP ĐỘ TIẾP THEO →</small><strong>${detail.nextLevel.label}</strong></a>`
          : `<a class="journey-card right" href="#dang-ky"><small>🏆 ĐÍCH ĐẾN C1</small><strong>Nhận Bộ C1 Mastery Pack Ngay</strong></a>`
      }`;
  }

  // 10. UTM Capture + Lead Form
  const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  function captureUtm() {
    const params = new URLSearchParams(window.location.search);
    UTM_KEYS.forEach((k) => {
      const val = params.get(k);
      if (val) sessionStorage.setItem(k, val);
      const hidden = document.getElementById(k);
      if (hidden) hidden.value = sessionStorage.getItem(k) || (k === "utm_content" ? lv.id : k === "utm_source" ? "direct" : "");
    });
  }
  captureUtm();

  const formTitle = document.getElementById("lvFormTitle");
  if (formTitle) formTitle.textContent = `Đăng Ký Nhận Trọn Bộ Tài Liệu ${lv.viName} (${lv.count} Bài) Miễn Phí`;
  const levelInput = document.getElementById("leadLevel");
  if (levelInput) levelInput.value = lv.id;

  const form = document.getElementById("leadForm");
  const modal = document.getElementById("thankYouModal");
  const closeModalBtn = document.getElementById("closeModalBtn");

  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const payload = {
        name: document.getElementById("leadName").value.trim(),
        contact: document.getElementById("leadContact").value.trim(),
        level: lv.id,
        page: detail.slug,
        utm_source: document.getElementById("utm_source").value,
        utm_medium: document.getElementById("utm_medium").value,
        utm_campaign: document.getElementById("utm_campaign").value,
        utm_content: document.getElementById("utm_content").value,
        submitted_at: new Date().toISOString()
      };
      if (!payload.name || !payload.contact) return;

      const saved = JSON.parse(localStorage.getItem("english_roadmap_leads") || "[]");
      saved.push(payload);
      localStorage.setItem("english_roadmap_leads", JSON.stringify(saved));

      if (FORM_WEBHOOK_URL) {
        try {
          await fetch(FORM_WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
        } catch (err) {
          console.warn("Webhook warning:", err);
        }
      }

      if (typeof window.gtag === "function") window.gtag("event", "generate_lead", { level: lv.id });
      if (typeof window.fbq === "function") window.fbq("track", "Lead", { content_name: lv.id });
      if (typeof window.ttq === "object" && window.ttq.track) window.ttq.track("CompleteRegistration", { content_name: lv.id });

      const greet = document.getElementById("modalGreeting");
      if (greet) greet.textContent = `Chúc mừng ${payload.name}! Trọn bộ ${lv.count} bài học & tài liệu ${lv.viName} (${lv.cefr}) đã mở khóa cho bạn.`;
      if (modal) modal.classList.add("show");
      form.reset();
      if (levelInput) levelInput.value = lv.id;
      captureUtm();
    });
  }

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener("click", () => modal.classList.remove("show"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.remove("show"); });
  }

  // Sticky Mobile Bar
  const stickyBar = document.getElementById("stickyMobile");
  const formTarget = document.getElementById("dang-ky");
  if (stickyBar && formTarget) {
    window.addEventListener("scroll", () => {
      const isMobile = window.innerWidth <= 768;
      const scrolled = window.scrollY > 480;
      const rect = formTarget.getBoundingClientRect();
      const visible = rect.top < window.innerHeight && rect.bottom > 0;
      stickyBar.classList.toggle("visible", isMobile && scrolled && !visible);
    });
  }
})();

