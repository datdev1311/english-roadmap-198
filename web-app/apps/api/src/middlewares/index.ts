import type { NextFunction, Request, Response } from "express";
import type { ZodSchema } from "zod";
import rateLimit from "express-rate-limit";
import { env } from "../config/env.js";

export interface HttpError extends Error {
  statusCode?: number;
  code?: string;
  details?: unknown;
}

export function createHttpError(statusCode: number, code: string, message: string, details?: unknown): HttpError {
  const err: HttpError = new Error(message);
  err.statusCode = statusCode;
  err.code = code;
  err.details = details;
  return err;
}

export function validateBody<T>(schema: ZodSchema<T>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        createHttpError(400, "VALIDATION_ERROR", "Dữ liệu gửi lên chưa hợp lệ.", result.error.flatten().fieldErrors)
      );
    }
    req.body = result.data;
    next();
  };
}

export function requireAdminAuth(req: Request, _res: Response, next: NextFunction) {
  const key = req.header("x-admin-key");
  if (!key || key !== env.ADMIN_API_KEY) {
    return next(createHttpError(401, "UNAUTHORIZED", "Mã xác thực quản trị (x-admin-key) không hợp lệ."));
  }
  next();
}

export const leadRateLimiter = rateLimit({
  windowMs: env.LEAD_RATE_LIMIT_WINDOW_MIN * 60 * 1000,
  max: env.LEAD_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: "RATE_LIMITED",
      message: "Bạn gửi quá nhiều yêu cầu liên tiếp. Vui lòng thử lại sau vài phút.",
    },
  },
});

export function errorHandler(err: HttpError, _req: Request, res: Response, _next: NextFunction) {
  const status = err.statusCode && err.statusCode >= 400 ? err.statusCode : 500;
  const code = err.code || (status === 500 ? "INTERNAL_SERVER_ERROR" : "REQUEST_ERROR");
  if (status >= 500 && env.NODE_ENV !== "test") {
    console.error("[API Error]", err);
  }
  res.status(status).json({
    success: false,
    error: {
      code,
      message: err.message || "Đã có lỗi xảy ra trên máy chủ.",
      ...(err.details ? { details: err.details } : {}),
    },
  });
}

