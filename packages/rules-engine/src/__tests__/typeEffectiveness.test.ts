import { TYPE_CHART } from "@pokemon-champions/data";
import type { Ability } from "@pokemon-champions/schemas";
import { describe, expect, it } from "vitest";
import { getEffectiveness } from "../typeEffectiveness.js";

const PROVENANCE = {
  sourceUrl: "https://example.com",
  retrievedAt: "2026-12-07",
  effectiveVersion: "Regulation M-D",
  verified: true,
};

const LEVITATE: Ability = {
  id: "levitate",
  name: "Levitate",
  effects: [{ kind: "type-immunity", type: "ground" }],
  provenance: PROVENANCE,
};

describe("getEffectiveness", () => {
  it("returns the single-type multiplier unchanged", () => {
    expect(getEffectiveness("water", ["fire"], TYPE_CHART)).toBe(2);
    expect(getEffectiveness("electric", ["ground"], TYPE_CHART)).toBe(0);
  });

  it("multiplies across both types of a dual-type defender", () => {
    // Ice vs Dragon/Flying (e.g. Mega Salamence-shaped test): 2x * 2x = 4x
    expect(getEffectiveness("ice", ["dragon", "flying"], TYPE_CHART)).toBe(4);
    // Ground vs Water/Flying: 1x (resisted by neither alone cancels) * 0x (immune) = 0
    expect(getEffectiveness("ground", ["water", "flying"], TYPE_CHART)).toBe(0);
    // Fire vs Fire/Water: 0.5 * 0.5 = 0.25
    expect(getEffectiveness("fire", ["fire", "water"], TYPE_CHART)).toBe(0.25);
  });

  it("matches the real seeded Heatran (Fire/Steel) against Ground and Water", () => {
    expect(getEffectiveness("ground", ["fire", "steel"], TYPE_CHART)).toBe(4);
    expect(getEffectiveness("water", ["fire", "steel"], TYPE_CHART)).toBe(2);
  });

  it("overrides the chart to 0 when the defender's ability grants type immunity", () => {
    // Without Levitate this would be 4x (Ground vs Fire/Steel); with it, 0.
    expect(getEffectiveness("ground", ["fire", "steel"], TYPE_CHART, LEVITATE)).toBe(0);
  });

  it("leaves the chart multiplier unchanged for a non-matching ability effect", () => {
    expect(getEffectiveness("water", ["fire", "steel"], TYPE_CHART, LEVITATE)).toBe(2);
  });
});
