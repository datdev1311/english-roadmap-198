import { describe, it, expect } from "vitest";
import request from "supertest";
import { createApp } from "../app.js";

const app = createApp();

describe("@english/api core endpoints", () => {
  it("GET /api/v1/health returns ok status", async () => {
    const res = await request(app).get("/api/v1/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
  });

  it("POST /api/v1/leads rejects invalid payload with 400 VALIDATION_ERROR", async () => {
    const res = await request(app).post("/api/v1/leads").send({
      full_name: "",
      contact: "a",
      level_code: "INVALID",
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("GET /api/v1/admin/leads rejects missing x-admin-key with 401", async () => {
    const res = await request(app).get("/api/v1/admin/leads");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("GET /api/v1/unknown returns 404 ROUTE_NOT_FOUND", async () => {
    const res = await request(app).get("/api/v1/unknown");
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe("ROUTE_NOT_FOUND");
  });
});

