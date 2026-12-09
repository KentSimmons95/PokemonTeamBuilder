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
});
