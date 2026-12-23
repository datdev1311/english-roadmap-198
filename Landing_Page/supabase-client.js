// Lightweight Supabase REST API client (publishable key, zero CDN dependency, safe offline fallback)
(function () {
  const SUPABASE_URL = "https://rkjfvsgzmjyyjymkdmky.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_M8Y6unuE9WdM6ZOuqKJSMg_IERU9nZd";

  const HEADERS = {
    apikey: SUPABASE_PUBLISHABLE_KEY,
    Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`,
    "Content-Type": "application/json",
  };

  let cachedState = null;

  async function restGet(path) {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: HEADERS });
    if (!res.ok) {
      const txt = await res.text().catch(() => "");
      throw new Error(`Supabase GET ${path} failed (${res.status}): ${txt}`);
    }
    return res.json();
  }

  function buildLocalFallback() {
    const rawLevels = window.CURRICULUM_LEVELS || [];
    const details = window.LEVEL_PAGE_DETAILS || {};
    const slugMap = {
      L1: "beginner", L2: "elementary", L3: "pre-intermediate",
      L4: "intermediate", L5: "upper-intermediate", L6: "advanced",
    };
    const levels = rawLevels.map((lv) => {
      const d = details[lv.id] || {};
      return {
        code: lv.id,
        level_num: lv.num,
        slug: slugMap[lv.id] || lv.id.toLowerCase(),
        vi_name: lv.viName,
        vi_tag: lv.viTag,
        cefr: lv.cefr,
        book_title: lv.bookTitle,
        color: lv.color,
        color_dark: d.colorDark || lv.color,
        color_soft: d.colorSoft || "#f0fdfa",
        color_border: d.colorBorder || "#99f6e4",
        badge_bg: lv.badgeBg,
        hero_grad: d.heroGrad || "linear-gradient(135deg, #0f172a 0%, #0f766e 100%)",
        start_day: lv.startDay,
        end_day: lv.endDay,
        lesson_count: lv.count,
        entry_desc: lv.entry,
        outcome_desc: lv.outcome,
        gift_desc: lv.gift,
        badge_text: d.badgeText || `${lv.viName} (${lv.cefr})`,
        headline: d.headline || lv.viName,
        subheadline: d.subheadline || lv.outcome,
        bullets: d.bullets || [],
        pains_title: d.painsTitle || "",
        pains: d.pains || [],
        pillars: d.pillars || [],
        offer_items: d.offerItems || [],
        faqs: d.faqs || [],
        seo_title: `${lv.viName} (${lv.cefr}) — Lộ Trình Tiếng Anh 198 Ngày`,
        seo_description: lv.outcome,
        lessons: lv.lessons.map((l) => ({
          day_number: l.day,
          level_code: lv.id,
          file_unit: l.file,
          lesson_code: l.code,
          lead_code: l.leadCode,
          page_ref: l.page,
          title: l.title,
          grammar: l.grammar,
          vocab: l.vocab,
          pronunciation: l.pronunciation,
          youtube_url: null,
          tiktok_url: null,
          fb_reels_url: null,
          pdf_url: l.leadCode === "L1-1A" ? "../Content_Samples/Level1_1A_Hello/04_LeadMagnet_CheatSheet_L1_1A.html" : null,
        })),
        quiz: (d.quiz || []).map((q, i) => ({
          sort_order: i + 1,
          question: q.q,
          options: q.opts,
          correct_index: q.correct,
          explanation: q.explain,
        })),
      };
    });

    const placementQuiz = [
      { level_code: "L1", sort_order: 1, level_label: "L1 (A0-A1)", question: 'Câu 1/6: Điền từ đúng vào đoạn hội thoại: "Are you Tom?" — "Yes, _____."', options: ["I'm", "I am", "you are", "I be"], correct_index: 1, explanation: "Trong câu trả lời ngắn có 'Yes', KHÔNG viết tắt -> 'Yes, I am.' (Level 1 - Bài 1A)." },
      { level_code: "L2", sort_order: 2, level_label: "L2 (A1-A2)", question: 'Câu 2/6: Chọn câu đúng khi kể về tối qua: "Last night, we _____ to a great restaurant."', options: ["go", "goed", "went", "have gone"], correct_index: 2, explanation: "Quá khứ đơn của 'go' là 'went' (Level 2 - Bài 5C)." },
      { level_code: "L3", sort_order: 3, level_label: "L3 (A2-B1)", question: 'Câu 3/6: Chọn đáp án đúng: "If I _____ more free time, I would learn to play the guitar."', options: ["have", "had", "will have", "would have"], correct_index: 1, explanation: "Câu điều kiện loại 2: If + quá khứ đơn, would + V (Level 3 - Bài 6B)." },
      { level_code: "L4", sort_order: 4, level_label: "L4 (B1-B2)", question: 'Câu 4/6: Chọn câu đúng sắc thái suy luận: "He\'s been working for 14 hours. He _____ be exhausted!"', options: ["can't", "must", "shouldn't", "might not"], correct_index: 1, explanation: "Suy luận chắc chắn dùng 'must + V' (Level 4 - Bài 3B)." },
      { level_code: "L5", sort_order: 5, level_label: "L5 (B2)", question: 'Câu 5/6: Chọn cấu trúc đúng: "At first it was hard, but now I _____ waking up at 5 a.m."', options: ["used to", "am used to", "use to", "was use to"], correct_index: 1, explanation: "'be used to + V-ing' diễn tả đã quen với thói quen hiện tại (Level 5 - Bài 5B)." },
      { level_code: "L6", sort_order: 6, level_label: "L6 (C1)", question: 'Câu 6/6: Chọn câu đảo ngữ nhấn mạnh chuẩn C1: "Not only _____ late, but he also forgot the slides."', options: ["he arrived", "did he arrive", "he did arrive", "arrived he"], correct_index: 1, explanation: "Đảo ngữ với 'Not only' đầu câu: 'Not only did he arrive...' (Level 6 - Bài 3B)." },
    ];

    return { source: "local-fallback", levels, placementQuiz };
  }

  async function loadAllData() {
    if (cachedState) return cachedState;
    try {
      const [levelsRaw, lessonsRaw, quizzesRaw] = await Promise.all([
        restGet("levels?select=*&order=level_num.asc"),
        restGet("lessons?select=*&order=day_number.asc"),
        restGet("quiz_questions?select=*&order=sort_order.asc"),
      ]);

      const lessonsByLevel = new Map();
      lessonsRaw.forEach((les) => {
        if (!lessonsByLevel.has(les.level_code)) lessonsByLevel.set(les.level_code, []);
        lessonsByLevel.get(les.level_code).push(les);
      });

      const levelQuizByLevel = new Map();
      const placementQuiz = [];
      quizzesRaw.forEach((q) => {
        if (q.scope === "placement") {
          placementQuiz.push(q);
        } else {
          if (!levelQuizByLevel.has(q.level_code)) levelQuizByLevel.set(q.level_code, []);
          levelQuizByLevel.get(q.level_code).push(q);
        }
      });

      const levels = levelsRaw.map((lv) => ({
        ...lv,
        lessons: lessonsByLevel.get(lv.code) || [],
        quiz: levelQuizByLevel.get(lv.code) || [],
      }));

      if (!levels.length) throw new Error("Empty levels from Supabase");
      cachedState = { source: "supabase", levels, placementQuiz };
      return cachedState;
    } catch (err) {
      console.warn("Falling back to local curriculum bundle:", err.message);
      cachedState = buildLocalFallback();
      return cachedState;
    }
  }

  async function submitLead(payload) {
    // Always keep a local copy for instant client diagnostics
    const saved = JSON.parse(localStorage.getItem("english_roadmap_leads") || "[]");
    saved.push({ ...payload, submitted_at: new Date().toISOString() });
    localStorage.setItem("english_roadmap_leads", JSON.stringify(saved));

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/leads`, {
        method: "POST",
        headers: { ...HEADERS, Prefer: "return=minimal" },
        body: JSON.stringify({
          full_name: payload.full_name,
          contact: payload.contact,
          level_code: payload.level_code,
          source_route: payload.source_route || "/",
          utm_source: payload.utm_source || null,
          utm_medium: payload.utm_medium || null,
          utm_campaign: payload.utm_campaign || null,
          utm_content: payload.utm_content || null,
        }),
      });
      if (!res.ok) {
        const txt = await res.text().catch(() => "");
        throw new Error(`Lead insert failed (${res.status}): ${txt}`);
      }
      return { ok: true, target: "supabase" };
    } catch (err) {
      console.warn("Supabase lead submit fallback:", err.message);
      return { ok: false, target: "local-only", error: err.message };
    }
  }

  window.RoadmapAPI = {
    SUPABASE_URL,
    loadAllData,
    submitLead,
  };
})();

