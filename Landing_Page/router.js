// Hybrid Router: Clean History URLs (/level/beginner) on http(s), automatic Hash fallback (#/level/beginner) on file://
(function () {
  const IS_FILE_PROTOCOL = window.location.protocol === "file:";

  const SLUG_TO_CODE = {
    beginner: "L1",
    l1: "L1",
    elementary: "L2",
    l2: "L2",
    "pre-intermediate": "L3",
    l3: "L3",
    intermediate: "L4",
    l4: "L4",
    "upper-intermediate": "L5",
    l5: "L5",
    advanced: "L6",
    l6: "L6",
  };

  const CODE_TO_SLUG = {
    L1: "beginner",
    L2: "elementary",
    L3: "pre-intermediate",
    L4: "intermediate",
    L5: "upper-intermediate",
    L6: "advanced",
  };

  function getBasePath() {
    if (IS_FILE_PROTOCOL) return "";
    // Support running under root "/" (Vercel/Netlify) or a subfolder
    const p = window.location.pathname;
    const idx = p.indexOf("/level/");
    if (idx !== -1) return p.slice(0, idx);
    if (p.endsWith("/index.html")) return p.slice(0, -"/index.html".length);
    return p.replace(/\/+$/, "");
  }

  const BASE_PATH = getBasePath();

  function buildHref(routePath) {
    const clean = routePath.startsWith("/") ? routePath : `/${routePath}`;
    if (IS_FILE_PROTOCOL) {
      return `#${clean}`;
    }
    return `${BASE_PATH}${clean === "/" ? "/" : clean}`;
  }

  function levelRoute(slugOrCode) {
    const slug = CODE_TO_SLUG[slugOrCode] || String(slugOrCode || "beginner").toLowerCase();
    return `/level/${slug}`;
  }

  function parseRoute() {
    let raw = "/";
    let sectionAnchor = null;

    if (IS_FILE_PROTOCOL) {
      const hash = window.location.hash || "#/";
      if (hash.startsWith("#/")) {
        const stripped = hash.slice(1);
        const parts = stripped.split("#");
        raw = parts[0] || "/";
        sectionAnchor = parts[1] || null;
      } else if (hash.startsWith("#") && hash.length > 1) {
        // Pure section anchor on current route
        raw = "/";
        sectionAnchor = hash.slice(1);
      }
    } else {
      let path = window.location.pathname;
      if (BASE_PATH && path.startsWith(BASE_PATH)) {
        path = path.slice(BASE_PATH.length) || "/";
      }
      if (path === "/index.html") path = "/";
      // Support hash route fallback even on http if someone visits index.html#/level/...
      if (path === "/" && window.location.hash && window.location.hash.startsWith("#/")) {
        raw = window.location.hash.slice(1);
      } else {
        raw = path;
      }
      if (window.location.hash && !window.location.hash.startsWith("#/")) {
        sectionAnchor = window.location.hash.slice(1);
      }
    }

    const normalized = raw.replace(/\/+$/, "") || "/";
    const match = normalized.match(/^\/level\/([a-z0-9-]+)$/i);
    if (match) {
      const slug = match[1].toLowerCase();
      const code = SLUG_TO_CODE[slug];
      if (code) {
        return { name: "level", code, slug: CODE_TO_SLUG[code], path: `/level/${CODE_TO_SLUG[code]}`, anchor: sectionAnchor };
      }
    }

    return { name: "home", code: null, slug: null, path: "/", anchor: sectionAnchor };
  }

  let onChangeHandler = null;

  function navigate(routePath, anchor = null) {
    const clean = routePath.startsWith("/") ? routePath : `/${routePath}`;
    if (IS_FILE_PROTOCOL) {
      window.location.hash = anchor ? `${clean}#${anchor}` : clean;
    } else {
      const targetUrl = `${BASE_PATH}${clean === "/" ? "/" : clean}${anchor ? `#${anchor}` : ""}`;
      if (window.location.pathname + window.location.hash !== targetUrl) {
        window.history.pushState({}, "", targetUrl);
      }
      if (onChangeHandler) onChangeHandler(parseRoute());
    }
  }

  function start(callback) {
    onChangeHandler = callback;

    // Intercept clicks on [data-route] links
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a[data-route]");
      if (!link) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === "_blank") return;
      e.preventDefault();
      const route = link.getAttribute("data-route");
      const anchor = link.getAttribute("data-anchor") || null;
      navigate(route, anchor);
    });

    window.addEventListener("popstate", () => {
      if (onChangeHandler) onChangeHandler(parseRoute());
    });
    window.addEventListener("hashchange", () => {
      if (onChangeHandler) onChangeHandler(parseRoute());
    });

    callback(parseRoute());
  }

  window.RoadmapRouter = {
    IS_FILE_PROTOCOL,
    CODE_TO_SLUG,
    SLUG_TO_CODE,
    buildHref,
    levelRoute,
    parseRoute,
    navigate,
    start,
  };
})();

