import { describe, expect, it } from "vitest";
import { validateStatAllocation } from "../statAllocation.js";

describe("validateStatAllocation", () => {
  it("allows a total of exactly 66", () => {
    const result = validateStatAllocation({ hp: 32, attack: 32, defense: 2, specialAttack: 0, specialDefense: 0, speed: 0 });
    expect(result.valid).toBe(true);
    expect(result.issues).toHaveLength(0);
  });

  it("rejects a total of 67", () => {
    const result = validateStatAllocation({ hp: 32, attack: 32, defense: 3, specialAttack: 0, specialDefense: 0, speed: 0 });
    expect(result.valid).toBe(false);
    expect(result.issues[0]?.code).toBe("stat-allocation-total-exceeded");
  });
});
