import type { TournamentUsageSnapshot } from "@pokemon-champions/schemas";
import { ABILITY_FIXTURE } from "./fixtures/abilities.js";
import { ITEM_FIXTURE } from "./fixtures/items.js";
import { MOVE_FIXTURE } from "./fixtures/moves.js";
import { POKEMON_FIXTURE } from "./fixtures/pokemon.js";
import { POKEMON_FORM_FIXTURE } from "./fixtures/pokemonForms.js";

// Runtime-safe (no node:fs/path) client for Pikalytics' "/ai/" markdown
// endpoints, which aggregate Limitless's own tournament team-sheet data
// (same underlying source as CURRENT_META_SNAPSHOT, but pre-aggregated
// into real overall usage % + full published-team rosters instead of a
// handful of hand-sampled teams). Checked directly this session:
// Pikalytics has never published rate-limit/commercial-use terms for
// this endpoint family either (same open flag as ARCHITECTURE.md §6's
// Pikalytics entry) - used anyway per explicit user direction, at the
// same one-tournament-per-week volume as the ladder source's daily pull.
const PIKALYTICS_BASE = "https://www.pikalytics.com";
const REQUEST_TIMEOUT_MS = 10_000;
const USER_AGENT = "PokemonTeamBuilder-DataTool/0.1 (personal, non-commercial team-builder app)";
// How many of the tournament's ranked Pokemon to pull full move/item/
// ability/teammate detail for - same tradeoff as LADDER_TOP_N (one
// sequential, politeness-delayed request per Pokemon).
export const TOURNAMENT_TOP_N = 50;
const REQUEST_DELAY_MS = 500;

async function fetchMarkdown(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(url, { headers: { "User-Agent": USER_AGENT }, signal: controller.signal });
    if (!response.ok) throw new Error(`HTTP ${response.status} for ${url}`);
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// --- Minimal markdown-table/bullet-list parsing -----------------------
// Pikalytics' AI pages are plain GitHub-flavored markdown with a fixed,
// confirmed structure (checked directly this session) - this is
// deliberately narrow parsing against that known shape, not a general
// markdown parser.

function extractSection(markdown: string, heading: string): string {
  const marker = `## ${heading}`;
  const start = markdown.indexOf(marker);
  if (start === -1) return "";
  const rest = markdown.slice(start + marker.length);
  const next = rest.indexOf("\n## ");
  return next === -1 ? rest : rest.slice(0, next);
}

function extractTableRows(section: string): string[][] {
  const lines = section
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("|") && l.endsWith("|"));
  if (lines.length < 2) return [];
  return lines.slice(2).map((line) =>
    line
      .slice(1, -1)
      .split("|")
      .map((cell) => cell.trim()),
  );
}

function extractBulletPercents(section: string): Array<{ name: string; percent: number }> {
  const results: Array<{ name: string; percent: number }> = [];
  const regex = /^- \*\*(.+?)\*\*:\s*([\d.]+)%/gm;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(section))) {
    results.push({ name: m[1]!, percent: Number.parseFloat(m[2]!) });
  }
  return results;
}

function extractMarkdownLinkUrl(cell: string, label: string): string | null {
  const match = new RegExp(`\\[${label}\\]\\((.+?)\\)`).exec(cell);
  return match?.[1] ?? null;
}

function parsePercentOrNull(text: string): number | null {
  if (!text || text.toUpperCase() === "N/A") return null;
  const n = Number.parseFloat(text.replace("%", ""));
  return Number.isNaN(n) ? null : n;
}

export interface RawTournamentIndexEntry {
  name: string;
  date: string | null;
  source: string;
  players: number;
  winner: string;
  slug: string;
}

export async function fetchTournamentIndex(): Promise<RawTournamentIndexEntry[]> {
  const markdown = await fetchMarkdown(`${PIKALYTICS_BASE}/ai/tournaments`);
  const rows = extractTableRows(extractSection(markdown, "Available Tournaments"));
  const entries: RawTournamentIndexEntry[] = [];
  for (const row of rows) {
    const [name, date, source, playersText, winner] = row;
    const agentCell = row[6] ?? "";
    const url = extractMarkdownLinkUrl(agentCell, "Markdown");
    const slugMatch = url ? /\/ai\/tournaments\/[^/]+\/([^/]+)$/.exec(url) : null;
    if (!name || !slugMatch) continue;
    const players = Number.parseInt(playersText ?? "", 10);
    if (Number.isNaN(players)) continue;
    entries.push({
      name,
      date: date && date !== "N/A" ? date : null,
      source: source ?? "Limitless",
      players,
      winner: winner ?? "",
      slug: slugMatch[1]!,
    });
  }
  return entries;
}

// Picks the largest completed tournament from the index (page 1, which
// Pikalytics orders newest-first) - "In progress" entries are excluded
// since their usage/team data is necessarily incomplete.
export function pickCurrentTournament(entries: RawTournamentIndexEntry[]): RawTournamentIndexEntry | null {
  const completed = entries.filter((e) => e.winner.toLowerCase() !== "in progress");
  if (completed.length === 0) return null;
  return completed.reduce((best, e) => (e.players > best.players ? e : best));
}

export interface RawTournamentPokemonRankRow {
  rank: number;
  pokemonName: string;
  usagePercent: number;
  aiUrl: string | null;
}

export interface RawTournamentTeamRow {
  rank: number;
  player: string;
  record: string | null;
  pokemonNames: string[];
}

export interface RawTournamentPokemonDetail {
  pokemonName: string;
  moveUsage: Array<{ name: string; percent: number }>;
  abilityUsage: Array<{ name: string; percent: number }>;
  itemUsage: Array<{ name: string; percent: number }>;
  teammateUsage: Array<{ name: string; percent: number }>;
}

export interface RawTournamentUsageData {
  fetchedAt: string;
  slug: string;
  tournamentName: string;
  source: string;
  date: string | null;
  playerCount: number;
  publishedTeamCount: number;
  sourceUrl: string;
  rankedPokemon: RawTournamentPokemonRankRow[];
  teams: RawTournamentTeamRow[];
  pokemonDetails: Record<string, RawTournamentPokemonDetail>;
}

async function fetchPokemonDetail(detailUrl: string): Promise<RawTournamentPokemonDetail> {
  const markdown = await fetchMarkdown(detailUrl);
  const pokemonName = /^#\s+(.+?)\s+-\s/.exec(markdown)?.[1] ?? "";
  const moveUsage = extractBulletPercents(extractSection(markdown, "Common Moves"));
  const abilityUsage = extractBulletPercents(extractSection(markdown, "Common Abilities"));
  const itemUsage = extractBulletPercents(extractSection(markdown, "Common Items"));
  const teammateRows = extractTableRows(extractSection(markdown, "Common Teammates"));
  const teammateUsage = teammateRows
    .map((row) => ({ name: row[0] ?? "", percent: parsePercentOrNull(row[1] ?? "") }))
    .filter((t): t is { name: string; percent: number } => !!t.name && t.percent !== null);
  return { pokemonName, moveUsage, abilityUsage, itemUsage, teammateUsage };
}

export async function fetchRawTournamentUsageData(
  chosen: RawTournamentIndexEntry,
  topN: number = TOURNAMENT_TOP_N,
): Promise<RawTournamentUsageData> {
  const detailUrl = `${PIKALYTICS_BASE}/ai/tournaments/${chosen.source.toLowerCase()}/${chosen.slug}`;
  const markdown = await fetchMarkdown(detailUrl);

  const quickInfo = new Map(
    extractTableRows(extractSection(markdown, "Quick Info")).map(([k, v]) => [
      (k ?? "").replace(/\*\*/g, ""),
      v ?? "",
    ]),
  );

  const rankedPokemon: RawTournamentPokemonRankRow[] = extractTableRows(
    extractSection(markdown, "Pokemon Usage And Win Rates"),
  )
    .slice(0, topN)
    .map((row) => {
      const [rankText, pokemonName, usageText] = row;
      const aiCell = row[6] ?? "";
      return {
        rank: Number.parseInt(rankText ?? "", 10),
        pokemonName: pokemonName ?? "",
        usagePercent: parsePercentOrNull(usageText ?? "") ?? 0,
        aiUrl: extractMarkdownLinkUrl(aiCell, "AI"),
      };
    })
    .filter((r) => r.pokemonName && !Number.isNaN(r.rank));

  const teams: RawTournamentTeamRow[] = extractTableRows(extractSection(markdown, "Published Teams")).map((row) => {
    const [rankText, player, record, pokemonText] = row;
    return {
      rank: Number.parseInt(rankText ?? "", 10),
      player: player ?? "",
      record: record && record !== "N/A" ? record : null,
      pokemonNames: (pokemonText ?? "").split(",").map((s) => s.trim()).filter(Boolean),
    };
  });

  const pokemonDetails: Record<string, RawTournamentPokemonDetail> = {};
  for (const entry of rankedPokemon) {
    if (!entry.aiUrl) continue;
    try {
      pokemonDetails[entry.pokemonName] = await fetchPokemonDetail(entry.aiUrl);
    } catch (error) {
      console.warn(`[tournament-usage] failed to fetch detail for ${entry.pokemonName}:`, error);
    }
    await sleep(REQUEST_DELAY_MS);
  }

  return {
    fetchedAt: new Date().toISOString(),
    slug: chosen.slug,
    tournamentName: chosen.name,
    source: chosen.source,
    date: chosen.date,
    playerCount: Number.parseInt(quickInfo.get("Players") ?? "", 10) || chosen.players,
    publishedTeamCount: Number.parseInt(quickInfo.get("Published Teams") ?? "", 10) || teams.length,
    sourceUrl: detailUrl,
    rankedPokemon,
    teams,
    pokemonDetails,
  };
}

// --- Mapping Pikalytics' name strings onto this project's own fixture ids ---
// Same philosophy as ladderUsageLive.ts: cross-reference real fixture
// content, drop (and log) anything without an exact match rather than
// guess. Pikalytics names Mega forms as a suffix ("Golisopod-Mega",
// "Raichu-Mega-Y", "Garchomp-Mega-Z") - this project's own PokemonForm
// ids encode the same pattern ("golisopod-mega", "raichu-mega-y",
// "garchomp-mega-z"), so a Mega suffix is parsed and reconstructed as a
// candidate form id and checked against the real fixture, rather than
// name-matched (PokemonForm.name is prefixed, "Mega Golisopod", not
// suffixed, so a direct name match wouldn't work here anyway). Anything
// else (regional forms, gender forms, cosmetic sub-forms like
// "Tatsugiri-Curly") simply won't match and is dropped - this project's
// dex doesn't model those as distinct from their base species.
function byLowerName<T extends { name: string }>(records: readonly T[]): Map<string, T> {
  return new Map(records.map((r) => [r.name.toLowerCase(), r]));
}

export function createPikalyticsNameMapper() {
  const pokemonByName = byLowerName(POKEMON_FIXTURE);
  const formIds = new Set(POKEMON_FORM_FIXTURE.map((f) => f.id));

  return function mapName(name: string): string | null {
    const megaMatch = /^(.*)-Mega(?:-(X|Y|Z))?$/i.exec(name);
    if (megaMatch) {
      const base = pokemonByName.get(megaMatch[1]!.toLowerCase());
      if (!base) return null;
      const formId = megaMatch[2] ? `${base.id}-mega-${megaMatch[2].toLowerCase()}` : `${base.id}-mega`;
      return formIds.has(formId) ? formId : null;
    }
    return pokemonByName.get(name.toLowerCase())?.id ?? null;
  };
}

export interface BuildTournamentUsageResult {
  snapshot: TournamentUsageSnapshot;
  droppedPokemon: string[];
}

export function buildTournamentUsageSnapshotFromRaw(raw: RawTournamentUsageData): BuildTournamentUsageResult {
  const mapName = createPikalyticsNameMapper();
  const itemByName = byLowerName(ITEM_FIXTURE);
  const abilityByName = byLowerName(ABILITY_FIXTURE);
  const moveByName = byLowerName(MOVE_FIXTURE);

  const droppedPokemon: string[] = [];
  const entries: TournamentUsageSnapshot["entries"] = [];

  for (const ranked of raw.rankedPokemon) {
    const pokemonId = mapName(ranked.pokemonName);
    if (!pokemonId) {
      droppedPokemon.push(ranked.pokemonName);
      continue;
    }
    const detail = raw.pokemonDetails[ranked.pokemonName];
    if (!detail) {
      droppedPokemon.push(`${ranked.pokemonName} (no detail data fetched)`);
      continue;
    }

    const toShares = (rows: Array<{ name: string; percent: number }>, lookup: Map<string, { id: string }>) =>
      rows
        .map((r) => ({ id: lookup.get(r.name.toLowerCase())?.id, percent: r.percent }))
        .filter((s): s is { id: string; percent: number } => !!s.id);

    const teammateUsage = detail.teammateUsage
      .map((t) => ({ id: mapName(t.name), percent: t.percent }))
      .filter((s): s is { id: string; percent: number } => !!s.id);

    entries.push({
      pokemonId,
      usageRank: ranked.rank,
      usagePercent: ranked.usagePercent,
      moveUsage: toShares(detail.moveUsage, moveByName),
      itemUsage: toShares(detail.itemUsage, itemByName),
      abilityUsage: toShares(detail.abilityUsage, abilityByName),
      teammateUsage,
    });
  }

  const publishedTeams: TournamentUsageSnapshot["publishedTeams"] = raw.teams.map((team) => ({
    player: team.player,
    record: team.record,
    pokemonIds: team.pokemonNames.map(mapName).filter((id): id is string => !!id),
  }));

  const snapshot: TournamentUsageSnapshot = {
    id: raw.slug,
    tournamentName: raw.tournamentName,
    source: raw.source,
    date: raw.date,
    playerCount: raw.playerCount,
    publishedTeamCount: raw.publishedTeamCount,
    generatedAt: raw.fetchedAt.slice(0, 10),
    provenance: {
      sourceUrl: raw.sourceUrl,
      retrievedAt: raw.fetchedAt.slice(0, 10),
      effectiveVersion: "Regulation M-D",
      verified: true,
      notes:
        "Tournament usage data from Pikalytics' public '/ai/' markdown endpoints, which aggregate " +
        "Limitless's own published tournament team sheets (same underlying source as the earlier " +
        "hand-sampled CURRENT_META_SNAPSHOT). Pikalytics has not published rate-limit or commercial-" +
        "use terms for this endpoint family (same open flag as this project's Pikalytics entry in " +
        "ARCHITECTURE.md) - used here at the user's explicit direction. usagePercent is a real " +
        "overall team-inclusion rate (% of all published teams in this tournament), unlike the " +
        "ladder source's conditional-only percentages. No nature or Stat Point spread data is " +
        `published by this source at all. ${entries.length} ranked Pokemon mapped; names without ` +
        "an exact match in this project's own fixtures (regional/gender/cosmetic-form variants not " +
        `modeled as distinct species) were dropped rather than mapped to the wrong Pokemon: ${
          droppedPokemon.join("; ") || "(none)"
        }.`,
    },
    entries,
    publishedTeams,
  };

  return { snapshot, droppedPokemon };
}
