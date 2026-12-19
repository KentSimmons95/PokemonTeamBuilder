import type { BoostableStatKey } from "@pokemon-champions/schemas";

// Shared source of truth for the 5x5 Stat Alignment grid (see NatureGrid.tsx
// for the full provenance note on why this exact layout/diagonal mapping is
// hand-fixed rather than derivable from the StatAlignment data alone).
export const AXIS_STATS: BoostableStatKey[] = ["attack", "defense", "specialAttack", "specialDefense", "speed"];

export const AXIS_LABELS: Record<BoostableStatKey, string> = {
  attack: "Atk",
  defense: "Def",
  specialAttack: "SpA",
  specialDefense: "SpD",
  speed: "Spe",
};

export const GRID_IDS: string[][] = [
  ["hardy", "lonely", "adamant", "naughty", "brave"],
  ["bold", "docile", "impish", "lax", "relaxed"],
  ["modest", "mild", "bashful", "rash", "quiet"],
  ["calm", "gentle", "careful", "quirky", "sassy"],
  ["timid", "hasty", "jolly", "naive", "serious"],
];

// row = increased stat, col = decreased stat (matches GRID_IDS' own layout).
// The diagonal (row === col) is a neutral alignment - picking the same stat
// for both increase and decrease still resolves to one specific neutral
// name per Champions' own grid, not an arbitrary one.
export function alignmentIdForStatPair(increasedStat: BoostableStatKey, decreasedStat: BoostableStatKey): string {
  const row = AXIS_STATS.indexOf(increasedStat);
  const col = AXIS_STATS.indexOf(decreasedStat);
  return GRID_IDS[row][col];
}

// Inverse lookup: which (row, col) stat pair an alignment id sits at in the
// grid - works for neutral ids too (they just come back with row === col).
export function statPairForAlignmentId(id: string): { increasedStat: BoostableStatKey; decreasedStat: BoostableStatKey } {
  for (let row = 0; row < GRID_IDS.length; row++) {
    const col = GRID_IDS[row].indexOf(id);
    if (col !== -1) {
      return { increasedStat: AXIS_STATS[row], decreasedStat: AXIS_STATS[col] };
    }
  }
  // Falls back to the first diagonal cell if an unknown id is ever passed in.
  return { increasedStat: AXIS_STATS[0], decreasedStat: AXIS_STATS[0] };
}
