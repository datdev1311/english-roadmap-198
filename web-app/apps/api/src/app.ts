import express from "express";
import cors from "cors";
import helmet from "helmet";
import { env } from "./config/env.js";
import { apiRouter } from "./routes/index.js";
import { createHttpError, errorHandler } from "./middlewares/index.js";

export function createApp() {
  const app = express();

  app.use(helmet());
  const origins = env.CORS_ORIGIN.split(",").map((s) => s.trim()).filter(Boolean);
  app.use(
    cors({
      origin: origins.includes("*") ? true : origins,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "256kb" }));

  app.use("/api/v1", apiRouter);

  app.use((_req, _res, next) => {
    next(createHttpError(404, "ROUTE_NOT_FOUND", "Không tìm thấy endpoint yêu cầu."));
  });

  app.use(errorHandler);
  return app;
}

