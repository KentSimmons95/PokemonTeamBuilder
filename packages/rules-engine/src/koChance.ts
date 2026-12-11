// Pokémon Showdown/Smogon-calc-style KO-chance math (ARCHITECTURE.md §49/
// Phase F): deliberately stateless, operating on a single damage-roll
// distribution (see getDamageRolls in damageCalculator.ts) and a target HP
// total. No turn order, no residual damage (Leftovers/hazards/weather chip)
// - those need a battle-state concept this project has decided to defer.
export interface KOChanceEntry {
  hits: number;
  // 0-100, one decimal place: probability the cumulative damage of this
  // many independent same-roll hits meets or exceeds maxHp.
  percent: number;
}

export interface KOChanceResult {
  entries: KOChanceEntry[];
  // Smallest hit count that's a 100% guaranteed KO, or null if none of the
  // computed hit counts (up to maxHits) reach it.
  guaranteedAt: number | null;
  // Showdown-style one-line summary, e.g. "Guaranteed 2HKO" or "87.5% chance
  // to 3HKO".
  summary: string;
}

function hkoLabel(hits: number): string {
  return hits === 1 ? "OHKO" : `${hits}HKO`;
}

function buildSummary(entries: KOChanceEntry[], guaranteedAt: number | null): string {
  if (guaranteedAt !== null) return `Guaranteed ${hkoLabel(guaranteedAt)}`;
  const last = entries[entries.length - 1];
  if (last.percent === 0) return `No KO within ${last.hits} hits`;
  return `${last.percent}% chance to ${hkoLabel(last.hits)}`;
}

// Treats the 16 rolls as equally likely and independent across hits -
// matches Showdown's own convention of reporting "chance to NHKO" as the
// probability that the sum of N hits reaches the target's max HP, not a
// sequential "did it die on exactly hit N" simulation.
export function calculateKOChances(rolls: readonly number[], maxHp: number, maxHits = 4): KOChanceResult {
  let distribution = new Map<number, number>();
  for (const roll of rolls) {
    distribution.set(roll, (distribution.get(roll) ?? 0) + 1);
  }

  const entries: KOChanceEntry[] = [];
  let guaranteedAt: number | null = null;
  let totalWeight = rolls.length;

  for (let hits = 1; hits <= maxHits; hits++) {
    if (hits > 1) {
      const next = new Map<number, number>();
      for (const [sum, weight] of distribution) {
        for (const roll of rolls) {
          next.set(sum + roll, (next.get(sum + roll) ?? 0) + weight);
        }
      }
      distribution = next;
      totalWeight *= rolls.length;
    }

    let koWeight = 0;
    for (const [sum, weight] of distribution) {
      if (sum >= maxHp) koWeight += weight;
    }
    const percent = Math.round((koWeight / totalWeight) * 1000) / 10;
    entries.push({ hits, percent });

    if (percent === 100) {
      guaranteedAt = hits;
      break;
    }
  }

  return { entries, guaranteedAt, summary: buildSummary(entries, guaranteedAt) };
}
