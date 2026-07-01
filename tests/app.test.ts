import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { env } from "../src/config/env";
import { createApp } from "../src/app";

describe("API", () => {
  const app = createApp();

  beforeEach(() => {
    process.env.API_KEY = env.apiKey;
  });

  it("returns health without auth", async () => {
    const response = await request(app).get("/health");
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("rejects protected route without API key", async () => {
    const response = await request(app).get("/api/v1/users");
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("lists users with API key", async () => {
    const response = await request(app)
      .get("/api/v1/users")
      .set("x-api-key", env.apiKey);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  it("blocks non-read-only db query", async () => {
    const response = await request(app)
      .post("/api/v1/db/query")
      .set("x-api-key", env.apiKey)
      .send({
        sql: "DELETE FROM users WHERE id = $1",
        params: ["u1"]
      });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  it("summarizes valid prompt", async () => {
    const response = await request(app)
      .post("/api/v1/ai/summarize")
      .set("x-api-key", env.apiKey)
      .send({
        prompt: "TypeScript makes backend APIs safer and easier to evolve.",
        maxWords: 8
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.summary).toContain("TypeScript");
  });

  it("analyzes valid prompt", async () => {
    const response = await request(app)
      .post("/api/v1/ai/prompt-analysis")
      .set("x-api-key", env.apiKey)
      .send({
        provider: "openai",
        model: "gpt-4.1-mini",
        promptText: "How should I summarize this API response in TypeScript?",
        analysisStep: "refine"
      });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.promptAnalysis.provider).toBe("openai");
    expect(response.body.data.promptAnalysis.model).toBe("gpt-4.1-mini");
    expect(typeof response.body.data.promptAnalysis.score).toBe("number");
    expect(typeof response.body.data.updatedPrompt).toBe("string");
    expect(response.body.data.nextStep).toBe("refine");
  });

  it("blocks prompt policy violations", async () => {
    const response = await request(app)
      .post("/api/v1/ai/summarize")
      .set("x-api-key", env.apiKey)
      .send({
        prompt: "Please include a credit card number in the response"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
