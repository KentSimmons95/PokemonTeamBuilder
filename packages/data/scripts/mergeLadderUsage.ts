// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run merge:ladder-usage`
// AFTER reviewing scripts/output/ladder-usage-raw.json by hand.
//
// This is the apply step of the ladder-usage pipeline's detect -> diff ->
// report -> apply workflow (fetchLadderUsage.ts -> diffLadderUsage.ts ->
// this file) - run `diff:ladder-usage` first and read scripts/output/
// ladder-usage-diff-report.md before running this.
//
// Runs the raw pull through the same buildLadderUsageSnapshotFromRaw
// mapping used at runtime by apps/mobile's daily auto-refresh (src/
// ladderUsageLive.ts) and serializes the result as the committed fixture
// - the baseline every fresh install ships with before its first live
// refresh completes.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLadderUsageSnapshotFromRaw, type RawLadderUsageData } from "../src/ladderUsageLive.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "ladder-usage-raw.json");
const OUTPUT_PATH = join(__dirname, "..", "src", "fixtures", "ladderUsageSnapshot.ts");

async function main() {
  const raw: RawLadderUsageData = JSON.parse(await readFile(INPUT_PATH, "utf-8"));
  const { snapshot, droppedPokemon } = buildLadderUsageSnapshotFromRaw(raw);

  const content =
    `import type { LadderUsageSnapshot } from "@pokemon-champions/schemas";\n\n` +
    `/**\n` +
    ` * Ladder (ranked-queue) usage data, pulled from championsbattledata.com's\n` +
    ` * public API (VGC Doubles, "${snapshot.season}" season), fetched ${raw.fetchedAt.slice(0, 10)}\n` +
    ` * via scripts/fetchLadderUsage.ts + scripts/mergeLadderUsage.ts (both built on\n` +
    ` * src/ladderUsageLive.ts's shared fetch/mapping logic, also used at runtime\n` +
    ` * by apps/mobile's daily auto-refresh - see ARCHITECTURE.md §36/§37). Every\n` +
    ` * percent is conditional within that Pokemon's own appearances (e.g. "of\n` +
    ` * teams running Rillaboom, 98.6% gave it Grassy Glide"), NOT an overall\n` +
    ` * team-inclusion rate - the source does not publish that figure. Complements\n` +
    ` * (does not replace) CURRENT_META_SNAPSHOT (metaSnapshot.ts), which is\n` +
    ` * tournament top-cut data hand-sampled from Limitless VGC - this file is\n` +
    ` * ladder/ranked-queue data instead. This is only the app's bundled baseline\n` +
    ` * - a live install overwrites it locally (SQLite cache) via a daily auto-\n` +
    ` * refresh, so this file going stale between sessions is expected, not a bug.\n` +
    ` */\n` +
    `export const CURRENT_LADDER_USAGE_SNAPSHOT: LadderUsageSnapshot = ${JSON.stringify(snapshot, null, 2)};\n`;

  await writeFile(OUTPUT_PATH, content, "utf-8");

  console.log(`Mapped ${snapshot.entries.length}/${raw.rankings.length} ranked Pokemon.`);
  console.log(`Dropped: ${droppedPokemon.join(", ") || "(none)"}`);
  console.log(`Wrote ${OUTPUT_PATH}`);
}

main();
