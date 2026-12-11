// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run diff:ladder-usage`.
//
// Diff+report step of the ladder-usage pipeline's detect -> diff -> report
// -> apply workflow (fetchLadderUsage.ts -> this file -> mergeLadderUsage.ts).
// Read-only: never touches src/fixtures or scripts/output/ladder-usage-raw.json.
//
// Deliberately NOT a field-by-field percentage diff like diffDexScrape.ts -
// this fixture is an intentionally-stale bundled baseline (CURRENT_LADDER_
// USAGE_SNAPSHOT's own doc comment: a live install overwrites it locally via
// a daily auto-refresh, "so this file going stale between sessions is
// expected, not a bug" - see ARCHITECTURE.md §37). Every single usage
// percentage differing from one pull to the next is the normal case, not a
// signal - diffing them all would just be noise on every run. What IS worth
// a human's attention is a structural change: the season rolling over, the
// ranked list's size collapsing (a sign the API degraded rather than the
// meta actually changing), or a previously-ranked Pokemon disappearing
// entirely.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLadderUsageSnapshotFromRaw, type RawLadderUsageData } from "../src/ladderUsageLive.js";
import { CURRENT_LADDER_USAGE_SNAPSHOT } from "../src/fixtures/ladderUsageSnapshot.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "ladder-usage-raw.json");
const REPORT_PATH = join(__dirname, "output", "ladder-usage-diff-report.md");

async function main() {
  const raw: RawLadderUsageData = JSON.parse(await readFile(INPUT_PATH, "utf-8"));
  const { snapshot, droppedPokemon } = buildLadderUsageSnapshotFromRaw(raw);

  const existing = CURRENT_LADDER_USAGE_SNAPSHOT;
  const existingIds = new Set(existing.entries.map((e) => e.pokemonId));
  const newIds = new Set(snapshot.entries.map((e) => e.pokemonId));

  const newlyRanked = [...newIds].filter((id) => !existingIds.has(id));
  const droppedFromRanking = [...existingIds].filter((id) => !newIds.has(id));

  const topBefore = existing.entries.find((e) => e.usageRank === 1)?.pokemonId;
  const topAfter = snapshot.entries.find((e) => e.usageRank === 1)?.pokemonId;

  const generatedAt = new Date().toISOString();
  const sections: string[] = [];
  sections.push(`# Ladder usage diff report\n`);
  sections.push(`Generated: ${generatedAt}`);
  sections.push(
    `Source: fresh pull (${snapshot.entries.length} entries, season "${snapshot.season}") vs committed ` +
      `(${existing.entries.length} entries, season "${existing.season}")\n`,
  );
  sections.push(
    `## Summary\n` +
      `- Season: ${existing.season === snapshot.season ? "unchanged" : `"${existing.season}" -> "${snapshot.season}"`}\n` +
      `- Entry count: ${existing.entries.length} -> ${snapshot.entries.length}\n` +
      `- #1 most-used: ${topBefore === topAfter ? "unchanged" : `${topBefore ?? "(none)"} -> ${topAfter ?? "(none)"}`}\n` +
      `- Newly ranked (not in committed baseline): ${newlyRanked.length}\n` +
      `- Dropped from ranking (in committed baseline, absent from this pull): ${droppedFromRanking.length}\n` +
      `- Dropped during mapping this pull (name didn't match a fixture - see note below): ${droppedPokemon.length}\n`,
  );
  sections.push(
    `**Note**: this is a structural diff only - individual move/item/ability/Stat Point usage percentages ` +
      `are NOT compared; they are expected to shift on every pull (that's the entire point of the ladder ` +
      `being live data) and diffing them would just be noise. A big jump in entry count or a long "dropped ` +
      `from ranking" list is the actual signal to look at closely before running merge:ladder-usage.\n`,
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
