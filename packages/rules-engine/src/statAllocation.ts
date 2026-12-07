import type { StatAllocation, ValidationResult } from "@pokemon-champions/schemas";

// Confirmed mechanic: 66 total Stat Points, max 32 per stat. The 0-32
// per-stat bound is a shape concern enforced by StatAllocationSchema; the
// 66 total is a cross-field game-rule check, so it lives here.
export const MAX_TOTAL_STAT_POINTS = 66;

export function validateStatAllocation(
  allocation: StatAllocation,
  path: Array<string | number> = [],
): ValidationResult {
  const total =
    allocation.hp +
    allocation.attack +
    allocation.defense +
    allocation.specialAttack +
    allocation.specialDefense +
    allocation.speed;

  if (total > MAX_TOTAL_STAT_POINTS) {
    return {
      valid: false,
      issues: [
        {
          code: "stat-allocation-total-exceeded",
          severity: "error",
          message: `Stat Points total ${total} exceeds the maximum of ${MAX_TOTAL_STAT_POINTS}`,
          path,
        },
      ],
    };
  }

  return { valid: true, issues: [] };
}
