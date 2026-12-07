import { describe, expect, it } from "vitest";
import type { StatAlignment } from "@pokemon-champions/schemas";
import { calculateStats } from "../stats.js";

// Hand-computed against the confirmed Champions level-50 formula (see
// packages/data STAT_FORMULA_SOURCE):
//   HP     = floor(((2*B+31)*50)/100) + 60 + SP
//   other  = floor((floor(((2*B+31)*50)/100) + 5 + SP) * N)
const NEUTRAL: StatAlignment = { id: "neutral", name: "Neutral", increasedStat: null, decreasedStat: null };
const PLUS_ATK_MINUS_SPA: StatAlignment = {
  id: "a",
  name: "a",
  increasedStat: "attack",
  decreasedStat: "specialAttack",
};
const PLUS_SPE_MINUS_ATK: StatAlignment = {
  id: "b",
  name: "b",
  increasedStat: "speed",
  decreasedStat: "attack",
};

const ZERO_ALLOCATION = { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 };

describe("calculateStats", () => {
  it("matches hand-computed Heatran stats at 0 SP, neutral alignment", () => {
    const heatranBaseStats = { hp: 91, attack: 90, defense: 106, specialAttack: 130, specialDefense: 106, speed: 77 };
    expect(calculateStats(heatranBaseStats, ZERO_ALLOCATION, NEUTRAL)).toEqual({
      hp: 166,
      attack: 110,
      defense: 126,
      specialAttack: 150,
      specialDefense: 126,
      speed: 97,
    });
  });

  it("applies a +10% boost and floors the result", () => {
    const garchompBaseStats = { hp: 108, attack: 130, defense: 95, specialAttack: 80, specialDefense: 85, speed: 102 };
    const maxAttackAllocation = { ...ZERO_ALLOCATION, attack: 32 };
    const result = calculateStats(garchompBaseStats, maxAttackAllocation, PLUS_ATK_MINUS_SPA);
    // core = floor((2*130+31)*50/100) = 145; (145+5+32)*1.1 = 200.2 -> 200
    expect(result.attack).toBe(200);
  });

  it("applies a -10% reduction and floors the result", () => {
    const garchompBaseStats = { hp: 108, attack: 130, defense: 95, specialAttack: 80, specialDefense: 85, speed: 102 };
    const result = calculateStats(garchompBaseStats, ZERO_ALLOCATION, PLUS_SPE_MINUS_ATK);
    // core = 145; (145+5+0)*0.9 = 135
    expect(result.attack).toBe(135);
  });

  it("never applies the alignment multiplier to HP", () => {
    const garchompBaseStats = { hp: 108, attack: 130, defense: 95, specialAttack: 80, specialDefense: 85, speed: 102 };
    const neutralResult = calculateStats(garchompBaseStats, ZERO_ALLOCATION, NEUTRAL);
    const boostedElsewhereResult = calculateStats(garchompBaseStats, ZERO_ALLOCATION, PLUS_ATK_MINUS_SPA);
    expect(neutralResult.hp).toBe(183);
    expect(boostedElsewhereResult.hp).toBe(183);
  });
});
