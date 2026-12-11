// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run fetch:tournament-usage`.
//
// Picks the current largest completed tournament from Pikalytics'
// tournament index and pulls its full usage/team data via the shared
// logic in src/tournamentUsageLive.ts (also used at runtime by
// apps/mobile's weekly auto-refresh - see ARCHITECTURE.md §38). Writes
// the raw response to scripts/output/ as JSON for human review, same
// deliberate separation as fetchLadderUsage.ts.
//
// This is the detect step of the tournament-usage pipeline's detect ->
// diff -> report -> apply workflow - see diffTournamentUsage.ts for
// diff/report (a structural diff, not a percentage diff - see that file's
// comment for why) and mergeTournamentUsage.ts for apply.
// `audit:tournament-accuracy` chains this script with
// diffTournamentUsage.ts and stops there.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchRawTournamentUsageData, fetchTournamentIndex, pickCurrentTournament } from "../src/tournamentUsageLive.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = join(__dirname, "output");

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  console.log("Fetching tournament index...");
  const index = await fetchTournamentIndex();
  const chosen = pickCurrentTournament(index);
  if (!chosen) {
    throw new Error("No completed tournament found in the index");
  }
  console.log(`Chosen tournament: "${chosen.name}" (${chosen.players} players)`);

  const raw = await fetchRawTournamentUsageData(chosen);

  const outputPath = join(OUTPUT_DIR, "tournament-usage-raw.json");
  await writeFile(outputPath, JSON.stringify(raw, null, 2), "utf-8");
  console.log(
    `\nWrote ${Object.keys(raw.pokemonDetails).length}/${raw.rankedPokemon.length} Pokemon's detail data and ` +
      `${raw.teams.length} published teams to ${outputPath}`,
  );
  console.log("Review this output by hand before merging anything into src/fixtures/.");
}

main();
