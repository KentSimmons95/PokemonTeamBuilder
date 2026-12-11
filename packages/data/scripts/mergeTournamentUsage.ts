// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run merge:tournament-usage`
// AFTER reviewing scripts/output/tournament-usage-raw.json by hand.
//
// This is the apply step of the tournament-usage pipeline's detect -> diff
// -> report -> apply workflow (fetchTournamentUsage.ts ->
// diffTournamentUsage.ts -> this file) - run `diff:tournament-usage` first
// and read scripts/output/tournament-usage-diff-report.md before running
// this.
//
// Runs the raw pull through the same buildTournamentUsageSnapshotFromRaw
// mapping used at runtime by apps/mobile's weekly auto-refresh (src/
// tournamentUsageLive.ts) and serializes the result as the committed
// fixture - the baseline every fresh install ships with before its first
// live refresh completes.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildTournamentUsageSnapshotFromRaw, type RawTournamentUsageData } from "../src/tournamentUsageLive.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "tournament-usage-raw.json");
const OUTPUT_PATH = join(__dirname, "..", "src", "fixtures", "tournamentUsageSnapshot.ts");

async function main() {
  const raw: RawTournamentUsageData = JSON.parse(await readFile(INPUT_PATH, "utf-8"));
  const { snapshot, droppedPokemon } = buildTournamentUsageSnapshotFromRaw(raw);

  const content =
    `import type { TournamentUsageSnapshot } from "@pokemon-champions/schemas";\n\n` +
    `/**\n` +
    ` * Current-tournament usage + full published-team data, pulled from Pikalytics'\n` +
    ` * "/ai/" markdown endpoints (which aggregate Limitless's own tournament team\n` +
    ` * sheets), fetched ${raw.fetchedAt.slice(0, 10)} via scripts/fetchTournamentUsage.ts +\n` +
    ` * scripts/mergeTournamentUsage.ts (both built on src/tournamentUsageLive.ts's\n` +
    ` * shared fetch/mapping logic, also used at runtime by apps/mobile's weekly\n` +
    ` * auto-refresh - see ARCHITECTURE.md §38). Complements CURRENT_META_SNAPSHOT\n` +
    ` * (metaSnapshot.ts, a small hand-sampled set of teams from two tournaments) -\n` +
    ` * this file tracks exactly one tournament at a time (the current largest\n` +
    ` * completed one) with its FULL published-team list and real overall usage %\n` +
    ` * per Pokemon. This is only the app's bundled baseline - a live install\n` +
    ` * overwrites it locally (SQLite cache) via a weekly auto-refresh, so this file\n` +
    ` * going stale between sessions is expected, not a bug.\n` +
    ` */\n` +
    `export const CURRENT_TOURNAMENT_USAGE_SNAPSHOT: TournamentUsageSnapshot = ${JSON.stringify(snapshot, null, 2)};\n`;

  await writeFile(OUTPUT_PATH, content, "utf-8");

  console.log(`Mapped ${snapshot.entries.length}/${raw.rankedPokemon.length} ranked Pokemon.`);
  console.log(`Published teams: ${snapshot.publishedTeams.length}`);
  console.log(`Dropped: ${droppedPokemon.join(", ") || "(none)"}`);
  console.log(`Wrote ${OUTPUT_PATH}`);
}

main();
