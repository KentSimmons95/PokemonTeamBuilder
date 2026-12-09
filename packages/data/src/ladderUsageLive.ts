import type { LadderUsageSnapshot } from "@pokemon-champions/schemas";
import { ABILITY_FIXTURE } from "./fixtures/abilities.js";
import { ITEM_FIXTURE } from "./fixtures/items.js";
import { MOVE_FIXTURE } from "./fixtures/moves.js";
import { POKEMON_FIXTURE } from "./fixtures/pokemon.js";
import { STAT_ALIGNMENT_FIXTURE } from "./fixtures/statAlignments.js";

// Runtime-safe (no node:fs/path - this file ships to apps/mobile, not just
// scripts/) client for championsbattledata.com's public API, shared by two
// callers that must stay in sync: scripts/fetchLadderUsage.ts +
// mergeLadderUsage.ts (dev-time, produces the committed fixture a fresh
// install ships with) and apps/mobile's ladderUsageContext (runtime, used
// for the daily auto-refresh - see ARCHITECTURE.md). One mapping
// implementation, exercised both at dev-review time and in production,
// rather than two copies that can quietly drift apart.
export const LADDER_API_BASE = "https://championsbattledata.com/api";
export const LADDER_FORMAT = "Doubles"; // VGC is always Doubles - this project has no Singles mode.
export const LADDER_SEASON = "Current";
// How many of the ranked Pokemon to pull full battle-row data for. The
// ranked list itself has 288+ entries for Doubles/Current, but usage drops
// off fast past the top tier. No technical ceiling forces this number -
// it's a tradeoff against background-fetch time (sequential, politeness-
// delayed - see REQUEST_DELAY_MS) and committed-fixture size.
export const LADDER_TOP_N = 100;
const REQUEST_DELAY_MS = 750;
const REQUEST_TIMEOUT_MS = 10_000;
const USER_AGENT = "PokemonTeamBuilder-DataTool/0.1 (personal, non-commercial team-builder app)";

export interface LadderRankingEntry {
  position: number;
  name: string;
  battleName: string;
  slug: string;
  showdownId: string;
}

interface LadderRankingsResponse {
  season: string;
  format: string;
  total: number;
  rankings: LadderRankingEntry[];
}

export interface LadderBattleRow {
  pokemon: string;
  category: string;
  rank: number;
  name: string;
  percentage: string;
  percentage_value: number | null;
  stat_up: string;
  stat_down: string;
  hp_points: number | "";
  attack_points: number | "";
  defense_points: number | "";
  sp_atk_points: number | "";
  sp_def_points: number | "";
  speed_points: number | "";
}

export interface LadderBattleResponse {
  pokemon: string;
  showdownId: string;
  format: string;
  season: string;
  rows: LadderBattleRow[];
}

export interface RawLadderUsageData {
  fetchedAt: string;
  format: string;
  season: string;
  sourceUrl: string;
  rankings: LadderRankingEntry[];
  battles: Record<string, LadderBattleResponse>;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchJson<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: controller.signal });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} for ${url}`);
    }
    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}

// Sequential requests (never parallel) with a delay between them - same
// politeness convention as scrapeChampionsDex.ts, now also the behavior a
// live install exhibits once a day, not just a one-off dev pull.
export async function fetchRawLadderUsageData(topN: number = LADDER_TOP_N): Promise<RawLadderUsageData> {
  const rankings = await fetchJson<LadderRankingsResponse>(
    `${LADDER_API_BASE}/rankings?format=${LADDER_FORMAT}&season=${LADDER_SEASON}`,
  );
  const top = rankings.rankings.slice(0, topN);

  const battles: Record<string, LadderBattleResponse> = {};
  for (const entry of top) {
    try {
      battles[entry.slug] = await fetchJson<LadderBattleResponse>(
        `${LADDER_API_BASE}/battle/${LADDER_FORMAT}/${entry.slug}?season=${LADDER_SEASON}`,
      );
    } catch (error) {
      console.warn(`[ladder-usage] failed to fetch battle data for ${entry.slug}:`, error);
    }
    await sleep(REQUEST_DELAY_MS);
  }

  return {
    fetchedAt: new Date().toISOString(),
    format: LADDER_FORMAT,
    season: LADDER_SEASON,
    sourceUrl: `${LADDER_API_BASE}/rankings?format=${LADDER_FORMAT}&season=${LADDER_SEASON}`,
    rankings: top,
    battles,
  };
}

export interface BuildLadderUsageResult {
  snapshot: LadderUsageSnapshot;
  droppedPokemon: string[];
}

function byLowerName<T extends { name: string }>(records: readonly T[]): Map<string, T> {
  return new Map(records.map((r) => [r.name.toLowerCase(), r]));
}

// Maps championsbattledata.com's raw response (Pokemon/move/item/ability/
// nature names as free text) onto this project's own existing fixture ids -
// cross-referencing the real fixture content rather than re-deriving a slug
// independently, since this project's ids don't always follow a mechanical
// slugify(name) rule (e.g. "Dragon's Maw" -> "dragons-maw", not
// "dragon-s-maw"). Any name that doesn't exactly match (case-insensitive) an
// existing fixture entry is dropped and logged rather than guessed - most
// commonly regional/gender-form Pokemon this project's dex doesn't model as
// distinct from their base species (e.g. Ninetales-Alola, Indeedee-F,
// Floette-Eternal - see ARCHITECTURE.md §36).
export function buildLadderUsageSnapshotFromRaw(raw: RawLadderUsageData): BuildLadderUsageResult {
  const pokemonByName = byLowerName(POKEMON_FIXTURE);
  const itemByName = byLowerName(ITEM_FIXTURE);
  const abilityByName = byLowerName(ABILITY_FIXTURE);
  const moveByName = byLowerName(MOVE_FIXTURE);
  const statAlignmentByName = byLowerName(STAT_ALIGNMENT_FIXTURE);

  const droppedPokemon: string[] = [];
  const entries: LadderUsageSnapshot["entries"] = [];

  for (const ranking of raw.rankings) {
    const pokemon = pokemonByName.get(ranking.name.toLowerCase());
    if (!pokemon) {
      droppedPokemon.push(ranking.name);
      continue;
    }

    const battle = raw.battles[ranking.slug];
    if (!battle) {
      droppedPokemon.push(`${ranking.name} (no battle data fetched)`);
      continue;
    }

    const byCategory = (cat: string) => battle.rows.filter((r) => r.category === cat);

    const toShares = (rows: LadderBattleRow[], lookup: Map<string, { id: string }>) =>
      rows
        .filter((row) => !!row.percentage_value)
        .map((row) => ({ id: lookup.get(row.name.toLowerCase())?.id, percent: row.percentage_value as number }))
        .filter((share): share is { id: string; percent: number } => !!share.id);

    const moveUsage = toShares(byCategory("move"), moveByName);
    const itemUsage = toShares(byCategory("held_item"), itemByName);
    const abilityUsage = toShares(byCategory("ability"), abilityByName);
    const statAlignmentUsage = toShares(byCategory("stat_alignment"), statAlignmentByName);

    const statPointsUsage = byCategory("stat_points")
      .filter((row) => row.percentage_value !== null && row.percentage_value > 0)
      .map((row) => ({
        percent: row.percentage_value as number,
        points: {
          hp: row.hp_points || 0,
          attack: row.attack_points || 0,
          defense: row.defense_points || 0,
          specialAttack: row.sp_atk_points || 0,
          specialDefense: row.sp_def_points || 0,
          speed: row.speed_points || 0,
        },
      }));

    const teammatePokemonIds = byCategory("teammate")
      .map((row) => pokemonByName.get(row.name.toLowerCase())?.id)
      .filter((id): id is string => !!id);

    if (
      moveUsage.length === 0 ||
      itemUsage.length === 0 ||
      abilityUsage.length === 0 ||
      statAlignmentUsage.length === 0 ||
      statPointsUsage.length === 0
    ) {
      droppedPokemon.push(`${ranking.name} (a required usage category ended up empty after mapping)`);
      continue;
    }

    entries.push({
      pokemonId: pokemon.id,
      usageRank: ranking.position,
      moveUsage,
      itemUsage,
      abilityUsage,
      statAlignmentUsage,
      statPointsUsage,
      teammatePokemonIds,
    });
  }

  const snapshot: LadderUsageSnapshot = {
    id: `${raw.season.toLowerCase()}-${raw.format.toLowerCase()}-ladder-championsbattledata`,
    format: `VGC ${raw.format} (ranked ladder)`,
    season: raw.season,
    generatedAt: raw.fetchedAt.slice(0, 10),
    provenance: {
      sourceUrl: raw.sourceUrl,
      retrievedAt: raw.fetchedAt.slice(0, 10),
      effectiveVersion: "Regulation M-D",
      verified: true,
      notes:
        "Ranked-ladder usage data from championsbattledata.com's public API " +
        "(fan-made, daily-rebuilt-from-ladder-snapshots, terms checked directly " +
        "at championsbattledata.com/license.html and /api-rules/: personal/" +
        "competitive-analysis use and attributed commercial use both permitted, " +
        "no resale as a standalone product). " +
        `${entries.length} ranked Pokemon mapped; every Pokemon/move/item/ability/` +
        "nature name cross-checked against this project's own fixtures before " +
        "mapping to an id, not re-derived independently. Pokemon the source " +
        "ranked but this project's dex has no exact-name match for (regional/" +
        "gender-form variants this dex doesn't model distinctly) were dropped " +
        `rather than mapped to the wrong (base-form) Pokemon: ${droppedPokemon.join("; ") || "(none)"}.`,
    },
    entries,
  };

  return { snapshot, droppedPokemon };
}
