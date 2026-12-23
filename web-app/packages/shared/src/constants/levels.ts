import type { LevelCode, LevelSlug } from "../types/curriculum.js";

export const LEVEL_SLUG_MAP: Record<LevelCode, LevelSlug> = {
  L1: "beginner",
  L2: "elementary",
  L3: "pre-intermediate",
  L4: "intermediate",
  L5: "upper-intermediate",
  L6: "advanced",
};

export const SLUG_TO_LEVEL_CODE: Record<string, LevelCode> = {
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

export const DEFAULT_THEME = {
  primary: "#0f766e",
  dark: "#115e59",
  soft: "#f0fdfa",
  border: "#99f6e4",
  heroGrad: "linear-gradient(135deg, #0f172a 0%, #134e4a 100%)",
} as const;

