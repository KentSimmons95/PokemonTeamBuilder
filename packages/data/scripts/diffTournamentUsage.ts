// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run diff:tournament-usage`.
//
// Diff+report step of the tournament-usage pipeline's detect -> diff ->
// report -> apply workflow (fetchTournamentUsage.ts -> this file ->
// mergeTournamentUsage.ts). Read-only: never touches src/fixtures or
// scripts/output/tournament-usage-raw.json.
//
// Structural diff, same reasoning as diffLadderUsage.ts: this fixture is an
// intentionally-stale bundled baseline (a live install overwrites it weekly -
// see ARCHITECTURE.md §38), and fetchTournamentUsage.ts always picks
// "whichever tournament is currently the largest completed one" - a
// different tournamentName than last time isn't a bug, it's the expected
// normal case every time a bigger/newer tournament finishes. What's worth a
// human's attention is whether that handoff looks sane (player/team counts
// in a plausible range, the ranked list not collapsing) rather than any
// specific usage percentage.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTournamentUsageSnapshotFromRaw, type RawTournamentUsageData } from "../src/tournamentUsageLive.js";
import { CURRENT_TOURNAMENT_USAGE_SNAPSHOT } from "../src/fixtures/tournamentUsageSnapshot.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "tournament-usage-raw.json");
const REPORT_PATH = join(__dirname, "output", "tournament-usage-diff-report.md");

async function main() {
  const raw: RawTournamentUsageData = JSON.parse(await readFile(INPUT_PATH, "utf-8"));
  const { snapshot, droppedPokemon } = buildTournamentUsageSnapshotFromRaw(raw);

  const existing = CURRENT_TOURNAMENT_USAGE_SNAPSHOT;
  const existingIds = new Set(existing.entries.map((e) => e.pokemonId));
  const newIds = new Set(snapshot.entries.map((e) => e.pokemonId));

  const newlyRanked = [...newIds].filter((id) => !existingIds.has(id));
  const droppedFromRanking = [...existingIds].filter((id) => !newIds.has(id));

  const generatedAt = new Date().toISOString();
  const sections: string[] = [];
  sections.push(`# Tournament usage diff report\n`);
  sections.push(`Generated: ${generatedAt}`);
  sections.push(
    `Source: fresh pull ("${snapshot.tournamentName}", ${snapshot.entries.length} ranked Pokemon) vs committed ` +
      `("${existing.tournamentName}", ${existing.entries.length} ranked Pokemon)\n`,
  );
  sections.push(
    `## Summary\n` +
      `- Tournament: ${existing.tournamentName === snapshot.tournamentName ? "unchanged" : `"${existing.tournamentName}" -> "${snapshot.tournamentName}"`}\n` +
      `- Player count: ${existing.playerCount} -> ${snapshot.playerCount}\n` +
      `- Published team count: ${existing.publishedTeamCount} -> ${snapshot.publishedTeamCount}\n` +
      `- Ranked-Pokemon entry count: ${existing.entries.length} -> ${snapshot.entries.length}\n` +
      `- Newly ranked (not in committed baseline): ${newlyRanked.length}\n` +
      `- Dropped from ranking (in committed baseline, absent from this pull): ${droppedFromRanking.length}\n` +
      `- Dropped during mapping this pull (name didn't match a fixture - see note below): ${droppedPokemon.length}\n`,
  );
  sections.push(
    `**Note**: structural diff only, same reasoning as diffLadderUsage.ts - a different tournamentName is ` +
      `the EXPECTED outcome whenever a new tournament becomes "the current largest completed one" ` +
      `(fetchTournamentUsage.ts's own selection rule), not a regression by itself. Individual move/item/\n` +
      `ability/teammate usage percentages are not compared. Sanity-check player/team counts and the dropped\n` +
      `lists before running merge:tournament-usage.\n`,
  );

  const list = (title: string, items: string[]) =>
    sections.push(`## ${title} (${items.length})\n${items.length ? items.map((i) => `- ${i}`).join("\n") : "(none)"}\n`);

  list("Newly ranked", newlyRanked);
  list("Dropped from ranking", droppedFromRanking);
  list("Dropped during mapping (name mismatch)", droppedPokemon);

  const report = sections.join("\n");
  await writeFile(REPORT_PATH, report, "utf-8");
  console.log(report);
  console.log(`\nWrote ${REPORT_PATH}`);
}

main();
