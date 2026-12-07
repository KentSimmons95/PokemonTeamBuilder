import { TYPE_CHART } from "@pokemon-champions/data";
import { describe, expect, it } from "vitest";
import { getEffectiveness } from "../typeEffectiveness.js";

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
});
