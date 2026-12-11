import type { BattleRecord, BattleResult } from "@pokemon-champions/schemas";

export interface BattleStreak {
  result: BattleResult;
  count: number;
}

export interface BattleRecordSummary {
  total: number;
  wins: number;
  losses: number;
  draws: number;
  /** wins / (wins + losses), draws excluded from both sides - matches the spec's own worked example (18W/10L -> 64.3%). 0 when there are no decisive games. */
  winRate: number;
  /** Longest run of the same result at the most recent end of the (chronologically sorted) record list. Null when there are no records. */
  currentStreak: BattleStreak | null;
}

export function summarizeBattleRecords(records: BattleRecord[]): BattleRecordSummary {
  const wins = records.filter((record) => record.result === "win").length;
  const losses = records.filter((record) => record.result === "loss").length;
  const draws = records.filter((record) => record.result === "draw").length;
  const decisive = wins + losses;

  const sorted = records.slice().sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  let currentStreak: BattleStreak | null = null;
  for (let index = sorted.length - 1; index >= 0; index -= 1) {
    const result = sorted[index].result;
    if (!currentStreak) {
      currentStreak = { result, count: 1 };
    } else if (currentStreak.result === result) {
      currentStreak.count += 1;
    } else {
      break;
    }
  }

  return {
    total: records.length,
    wins,
    losses,
    draws,
    winRate: decisive > 0 ? wins / decisive : 0,
    currentStreak,
  };
}
