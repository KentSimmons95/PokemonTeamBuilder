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
  description: "Test description.",
  effects: [{ kind: "type-immunity", type: "ground" }],
  provenance: PROVENANCE,
};

const THICK_FAT: Ability = {
  id: "thick-fat",
  name: "Thick Fat",
  description: "Test description.",
  effects: [
    { kind: "type-resistance", type: "fire", multiplier: 0.5 },
    { kind: "type-resistance", type: "ice", multiplier: 0.5 },
  ],
  provenance: PROVENANCE,
};

const DRY_SKIN: Ability = {
  id: "dry-skin",
  name: "Dry Skin",
  description: "Test description.",
  effects: [
    { kind: "type-immunity", type: "water" },
    { kind: "type-weakness-multiplier", type: "fire", multiplier: 1.25 },
  ],
  provenance: PROVENANCE,
};

const FILTER: Ability = {
  id: "filter",
  name: "Filter",
  description: "Test description.",
  effects: [{ kind: "resist-super-effective", multiplier: 0.75 }],
  provenance: PROVENANCE,
};

const SCRAPPY: Ability = {
  id: "scrappy",
  name: "Scrappy",
  description: "Test description.",
  effects: [{ kind: "ignore-type-immunity", attackingTypes: ["normal", "fighting"] }],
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

  it("applies a type-resistance multiplier on top of the chart result", () => {
    // Fire vs pure Ice is already 2x from the chart; Thick Fat halves it back to neutral.
    expect(getEffectiveness("fire", ["ice"], TYPE_CHART, THICK_FAT)).toBe(1);
  });

  it("combines type-immunity and type-weakness-multiplier on the same ability", () => {
    expect(getEffectiveness("water", ["normal"], TYPE_CHART, DRY_SKIN)).toBe(0);
    expect(getEffectiveness("fire", ["normal"], TYPE_CHART, DRY_SKIN)).toBe(1.25);
  });

  it("applies resist-super-effective only when the raw matchup is already 2x+", () => {
    // Ground vs Fire/Steel (Heatran) is 4x from the chart; Filter reduces it by 25%.
    expect(getEffectiveness("ground", ["fire", "steel"], TYPE_CHART, FILTER)).toBe(3);
    // Water vs Fire/Steel is only 2x; still reduced, since 2x already qualifies.
    expect(getEffectiveness("water", ["fire", "steel"], TYPE_CHART, FILTER)).toBe(1.5);
    // A neutral (1x) matchup is untouched.
    expect(getEffectiveness("normal", ["normal"], TYPE_CHART, FILTER)).toBe(1);
  });

  it("lets an attacker-side ignore-type-immunity effect bypass the chart's own immunity", () => {
    // Normal vs pure Ghost is 0x in the raw chart; Scrappy treats it as neutral.
    expect(getEffectiveness("normal", ["ghost"], TYPE_CHART, undefined, SCRAPPY)).toBe(1);
    expect(getEffectiveness("fighting", ["ghost"], TYPE_CHART, undefined, SCRAPPY)).toBe(1);
    // Without Scrappy, the immunity is untouched.
    expect(getEffectiveness("normal", ["ghost"], TYPE_CHART)).toBe(0);
    // Scrappy only covers Normal/Fighting - an unrelated attacking type's
    // own immunity (Electric vs Ground) is untouched.
    expect(getEffectiveness("electric", ["ground"], TYPE_CHART, undefined, SCRAPPY)).toBe(0);
  });

  it("still multiplies in a dual-type defender's other (non-immune) type after Scrappy bypasses the immune one", () => {
    // Normal vs Ghost/Flying: chart is 0x (Ghost) * 1x (Flying) = 0 normally;
    // Scrappy makes the Ghost slot neutral, so only Flying's 1x remains.
    expect(getEffectiveness("normal", ["ghost", "flying"], TYPE_CHART, undefined, SCRAPPY)).toBe(1);
  });

  it("does not let ignore-type-immunity bypass an ability-granted defender immunity", () => {
    // A synthetic defender ability granting Normal-type immunity (no real
    // ability does this - standing in for "any ability-granted immunity").
    // Scrappy only bypasses the chart's own built-in Ghost immunity, not an
    // ability-granted one (that's a different mechanic, e.g. Mold Breaker's
    // job, not modeled here).
    const syntheticNormalImmunity: Ability = {
      id: "test-normal-immunity",
      name: "Test Normal Immunity",
      description: "Test description.",
      effects: [{ kind: "type-immunity", type: "normal" }],
      provenance: PROVENANCE,
    };
    expect(getEffectiveness("normal", ["ghost"], TYPE_CHART, syntheticNormalImmunity, SCRAPPY)).toBe(0);
  });
});
