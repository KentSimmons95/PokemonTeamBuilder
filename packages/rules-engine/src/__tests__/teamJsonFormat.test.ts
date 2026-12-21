import { describe, expect, it } from "vitest";
import type { Team } from "@pokemon-champions/schemas";
import { exportTeamToJson, importTeamFromJson, stripJsonCodeFence } from "../teamJsonFormat.js";

function buildTeam(): Team {
  return {
    id: "team-1",
    name: "Test Team",
    regulationId: "regulation-m-d",
    members: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

describe("exportTeamToJson / importTeamFromJson", () => {
  it("round-trips a team through JSON", () => {
    const team = buildTeam();
    const result = importTeamFromJson(exportTeamToJson(team));
    expect(result.error).toBeUndefined();
    expect(result.team).toEqual(team);
  });

  it("reports an error for malformed JSON instead of throwing", () => {
    const result = importTeamFromJson("{not valid json");
    expect(result.team).toBeUndefined();
    expect(result.error).toBeTruthy();
  });

  it("reports an error when the JSON doesn't match the Team shape", () => {
    const result = importTeamFromJson(JSON.stringify({ hello: "world" }));
    expect(result.team).toBeUndefined();
    expect(result.error).toBeTruthy();
  });

  it("imports a team pasted inside a ```json fence", () => {
    const team = buildTeam();
    const fenced = "```json\n" + exportTeamToJson(team) + "\n```";
    const result = importTeamFromJson(fenced);
    expect(result.error).toBeUndefined();
    expect(result.team).toEqual(team);
  });

  it("imports a team pasted inside a plain ``` fence (no language tag)", () => {
    const team = buildTeam();
    const fenced = "```\n" + exportTeamToJson(team) + "\n```";
    const result = importTeamFromJson(fenced);
    expect(result.error).toBeUndefined();
    expect(result.team).toEqual(team);
  });
});

describe("stripJsonCodeFence", () => {
  it("leaves unfenced text unchanged", () => {
    expect(stripJsonCodeFence('{"a":1}')).toBe('{"a":1}');
  });

  it("strips a fence with surrounding whitespace", () => {
    expect(stripJsonCodeFence('  ```json\n{"a":1}\n```  ')).toBe('{"a":1}');
  });
});
