import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { DEFAULT_THEME, type LeadSubmitInput, type LevelCode, type LevelDTO } from "@english/shared";
import { apiClient } from "../lib/apiClient";

export function useLevels(includeLessons = false) {
  return useQuery({
    queryKey: ["levels", includeLessons],
    queryFn: () => apiClient.getLevels(includeLessons),
    staleTime: 5 * 60 * 1000,
  });
}

export function useLevelDetail(slug: string) {
  return useQuery({
    queryKey: ["level", slug],
    queryFn: () => apiClient.getLevelDetail(slug),
    enabled: Boolean(slug),
    staleTime: 5 * 60 * 1000,
  });
}

export function useLessonDetail(leadCode: string) {
  return useQuery({
    queryKey: ["lesson", leadCode],
    queryFn: () => apiClient.getLessonDetail(leadCode),
    enabled: Boolean(leadCode),
    staleTime: 5 * 60 * 1000,
  });
}

export function usePlacementQuiz() {
  return useQuery({
    queryKey: ["quiz", "placement"],
    queryFn: () => apiClient.getPlacementQuiz(),
    staleTime: 10 * 60 * 1000,
  });
}

export function useSubmitLead() {
  return useMutation({
    mutationFn: (payload: LeadSubmitInput) => apiClient.submitLead(payload),
  });
}

export function useLessonProgress(levelCode: LevelCode) {
  const key = `english_roadmap_done_${levelCode}`;
  const [doneCodes, setDoneCodes] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      setDoneCodes(JSON.parse(localStorage.getItem(key) || "[]"));
    } catch {
      setDoneCodes([]);
    }
  }, [key]);

  function toggleDone(leadCode: string) {
    setDoneCodes((prev) => {
      const next = prev.includes(leadCode) ? prev.filter((c) => c !== leadCode) : [...prev, leadCode];
      localStorage.setItem(key, JSON.stringify(next));
      return next;
    });
  }

  return {
    doneSet: new Set(doneCodes),
    doneCount: doneCodes.length,
    toggleDone,
  };
}

export function useLevelThemeAndSeo(level?: LevelDTO | null, fallbackSeo?: { title: string; desc: string }) {
  useEffect(() => {
    const r = document.documentElement;
    if (level) {
      r.style.setProperty("--primary", level.color);
      r.style.setProperty("--primary-dark", level.color_dark);
      r.style.setProperty("--primary-soft", level.color_soft);
      r.style.setProperty("--level-border", level.color_border);
      r.style.setProperty("--hero-grad", level.hero_grad);
      document.title = level.seo_title;
      const m = document.querySelector('meta[name="description"]');
      if (m) m.setAttribute("content", level.seo_description);
    } else {
      r.style.setProperty("--primary", DEFAULT_THEME.primary);
      r.style.setProperty("--primary-dark", DEFAULT_THEME.dark);
      r.style.setProperty("--primary-soft", DEFAULT_THEME.soft);
      r.style.setProperty("--level-border", DEFAULT_THEME.border);
      r.style.setProperty("--hero-grad", DEFAULT_THEME.heroGrad);
      if (fallbackSeo) {
        document.title = fallbackSeo.title;
        const m = document.querySelector('meta[name="description"]');
        if (m) m.setAttribute("content", fallbackSeo.desc);
      }
    }
  }, [level, fallbackSeo?.title, fallbackSeo?.desc]);
}

