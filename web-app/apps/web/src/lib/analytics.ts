const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"] as const;

export interface UtmData {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
}

export function captureUtmFromUrl(): UtmData {
  const params = new URLSearchParams(window.location.search);
  for (const key of UTM_KEYS) {
    const val = params.get(key);
    if (val) sessionStorage.setItem(key, val);
  }
  return {
    utm_source: sessionStorage.getItem("utm_source") || "direct",
    utm_medium: sessionStorage.getItem("utm_medium") || "",
    utm_campaign: sessionStorage.getItem("utm_campaign") || "",
    utm_content: sessionStorage.getItem("utm_content") || "",
  };
}

export function trackLeadConversion(levelCode: string, utmSource: string) {
  const w = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    ttq?: { track?: (...args: unknown[]) => void };
  };
  if (typeof w.gtag === "function") {
    w.gtag("event", "generate_lead", { level: levelCode, utm_source: utmSource });
  }
  if (typeof w.fbq === "function") {
    w.fbq("track", "Lead", { content_name: levelCode });
  }
  if (w.ttq && typeof w.ttq.track === "function") {
    w.ttq.track("CompleteRegistration", { content_name: levelCode });
  }
}

export function extractYouTubeEmbedUrl(url: string | null): string | null {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

