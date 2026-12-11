// Dev-time only tool - NOT part of the build/typecheck/test pipeline
// (excluded by tsconfig.json's "include": ["src"]) and never shipped to
// the app. Run manually with `npx pnpm --filter @pokemon-champions/data
// run fetch:ladder-usage`.
//
// Pulls ranked-ladder usage data (VGC Doubles, "Current" season) from
// championsbattledata.com's public API via the shared fetch logic in
// src/ladderUsageLive.ts (also used at runtime by apps/mobile's daily
// auto-refresh - see ARCHITECTURE.md §37). Writes the raw response to
// scripts/output/ as JSON for human review - same deliberate "nothing
// writes directly into packages/data/src" separation as
// scrapeChampionsDex.ts, for the same reason: automated parsing can
// silently misread a response the same way manual transcription can get
// a Pokemon wrong.
//
// This is the detect step of the ladder-usage pipeline's detect -> diff ->
// report -> apply workflow - see diffLadderUsage.ts for diff/report (a
// structural diff, not a percentage diff - see that file's comment for
// why) and mergeLadderUsage.ts for apply. `audit:ladder-accuracy` chains
// this script with diffLadderUsage.ts and stops there.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchRawLadderUsageData } from "../src/ladderUsageLive.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = join(__dirname, "output");

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  console.log("Fetching ladder usage data...");
  const raw = await fetchRawLadderUsageData();

  const outputPath = join(OUTPUT_DIR, "ladder-usage-raw.json");
  await writeFile(outputPath, JSON.stringify(raw, null, 2), "utf-8");
  console.log(
    `\nWrote ${Object.keys(raw.battles).length}/${raw.rankings.length} Pokemon's battle data to ${outputPath}`,
  );
  console.log("Review this output by hand before merging anything into src/fixtures/.");
}

main();
