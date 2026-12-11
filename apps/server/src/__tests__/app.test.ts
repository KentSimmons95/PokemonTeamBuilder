import type Anthropic from "@anthropic-ai/sdk";
import { describe, expect, it } from "vitest";
import { buildApp } from "../app.js";

// A real Anthropic client isn't constructed here - these tests exercise
// routing and request validation only. The tool-use loop itself needs a
// live API key and isn't covered by this offline suite; verify it manually
// against apps/server/.env.example once a key is configured.
const unusedAnthropicClient = {} as Anthropic;

describe("GET /health", () => {
  it("reports ok and proves it can read the shared fixture packages", async () => {
    const app = buildApp({ anthropicClient: unusedAnthropicClient, logger: false });
    const response = await app.inject({ method: "GET", url: "/health" });
    expect(response.statusCode).toBe(200);
    const body = response.json();
    expect(body.status).toBe("ok");
    expect(body.loadedPokemonCount).toBeGreaterThan(0);
    expect(body.loadedRegulations.length).toBeGreaterThan(0);
  });
});

describe("POST /api/chat", () => {
  it("rejects a request missing the team", async () => {
    const app = buildApp({ anthropicClient: unusedAnthropicClient, logger: false });
    const response = await app.inject({
      method: "POST",
      url: "/api/chat",
      payload: { message: "hello" },
    });
    expect(response.statusCode).toBe(400);
  });

  it("rejects an empty message", async () => {
    const app = buildApp({ anthropicClient: unusedAnthropicClient, logger: false });
    const response = await app.inject({
      method: "POST",
      url: "/api/chat",
      payload: { message: "", team: { members: [] } },
    });
    expect(response.statusCode).toBe(400);
  });

  it("rejects a battleRecords entry with an invalid result", async () => {
    const app = buildApp({ anthropicClient: unusedAnthropicClient, logger: false });
    const response = await app.inject({
      method: "POST",
      url: "/api/chat",
      payload: {
        message: "hello",
        team: { members: [] },
        battleRecords: [{ id: "b1", teamId: "t1", versionId: null, result: "forfeit", createdAt: new Date().toISOString() }],
      },
    });
    expect(response.statusCode).toBe(400);
  });
});

describe("POST /api/chat with sharedSecret configured", () => {
  const sharedSecret = "test-secret";

  it("rejects a request with no Authorization header", async () => {
    const app = buildApp({ anthropicClient: unusedAnthropicClient, logger: false, sharedSecret });
    const response = await app.inject({
      method: "POST",
      url: "/api/chat",
      payload: { message: "hello", team: { members: [] } },
    });
    expect(response.statusCode).toBe(401);
  });

  it("rejects a request with the wrong bearer token", async () => {
    const app = buildApp({ anthropicClient: unusedAnthropicClient, logger: false, sharedSecret });
    const response = await app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { authorization: "Bearer wrong-value" },
      payload: { message: "hello", team: { members: [] } },
    });
    expect(response.statusCode).toBe(401);
  });

  it("passes auth and reaches body validation with the correct bearer token", async () => {
    const app = buildApp({ anthropicClient: unusedAnthropicClient, logger: false, sharedSecret });
    const response = await app.inject({
      method: "POST",
      url: "/api/chat",
      headers: { authorization: `Bearer ${sharedSecret}` },
      payload: { message: "", team: { members: [] } },
    });
    // 400 (not 401) proves the auth hook let it through to schema validation.
    expect(response.statusCode).toBe(400);
  });

  it("does not gate GET /health", async () => {
    const app = buildApp({ anthropicClient: unusedAnthropicClient, logger: false, sharedSecret });
    const response = await app.inject({ method: "GET", url: "/health" });
    expect(response.statusCode).toBe(200);
  });
});
