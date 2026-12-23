import { Router } from "express";
import { leadSubmitSchema, lessonMediaUpdateSchema } from "@english/shared";
import { leadRateLimiter, requireAdminAuth, validateBody } from "../middlewares/index.js";
import {
  clearCurriculumCache,
  getAllLevels,
  getLessonDetail,
  getLevelDetail,
  getPlacementQuiz,
} from "../services/curriculum.service.js";
import { submitLead } from "../services/leads.service.js";
import { listLeads, updateLessonMedia } from "../services/admin.service.js";

export const apiRouter = Router();

apiRouter.get("/health", (_req, res) => {
  res.json({
    success: true,
    data: {
      status: "ok",
      service: "@english/api",
      timestamp: new Date().toISOString(),
    },
  });
});

// Public Curriculum Endpoints
apiRouter.get("/levels", async (req, res, next) => {
  try {
    const includeLessons = req.query.include === "lessons";
    const levels = await getAllLevels(includeLessons);
    res.json({ success: true, data: levels, meta: { count: levels.length } });
  } catch (err) {
    next(err);
  }
});

apiRouter.get("/levels/:slug", async (req, res, next) => {
  try {
    const detail = await getLevelDetail(req.params.slug);
    res.json({ success: true, data: detail });
  } catch (err) {
    next(err);
  }
});

apiRouter.get("/lessons/:leadCode", async (req, res, next) => {
  try {
    const detail = await getLessonDetail(req.params.leadCode);
    res.json({ success: true, data: detail });
  } catch (err) {
    next(err);
  }
});

apiRouter.get("/quizzes/placement", async (_req, res, next) => {
  try {
    const questions = await getPlacementQuiz();
    res.json({ success: true, data: questions, meta: { count: questions.length } });
  } catch (err) {
    next(err);
  }
});

// Public Lead Capture Endpoint
apiRouter.post("/leads", leadRateLimiter, validateBody(leadSubmitSchema), async (req, res, next) => {
  try {
    const result = await submitLead(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

// Admin CMS Endpoints (Protected by x-admin-key)
apiRouter.patch(
  "/admin/lessons/:leadCode",
  requireAdminAuth,
  validateBody(lessonMediaUpdateSchema),
  async (req, res, next) => {
    try {
      const updated = await updateLessonMedia(String(req.params.leadCode), req.body);
      res.json({ success: true, data: updated });
    } catch (err) {
      next(err);
    }
  }
);

apiRouter.get("/admin/leads", requireAdminAuth, async (req, res, next) => {
  try {
    const level_code = typeof req.query.level === "string" ? req.query.level : undefined;
    const limit = typeof req.query.limit === "string" ? Number(req.query.limit) : 200;
    const leads = await listLeads({ level_code, limit });
    res.json({ success: true, data: leads, meta: { count: leads.length } });
  } catch (err) {
    next(err);
  }
});

apiRouter.post("/admin/cache/clear", requireAdminAuth, (_req, res) => {
  clearCurriculumCache();
  res.json({ success: true, data: { cleared: true } });
});

