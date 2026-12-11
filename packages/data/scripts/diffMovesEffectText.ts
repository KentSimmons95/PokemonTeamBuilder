// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run diff:moves-effect-text`.
//
// Diff+report step of the moves-effect-text pipeline's detect -> diff ->
// report -> apply workflow (scrapeChampionsMoves.ts -> this file ->
// mergeScrapedMoves.ts). Read-only: never touches src/fixtures or
// scripts/output/scraped-moves.json.
//
// Unlike diffDexScrape.ts, this pipeline only ever touches one field
// (Move.effectText), matched by exact name onto the existing MOVE_FIXTURE -
// id/type/category/power/accuracy/pp/makesContact are untouched by it (see
// mergeScrapedMoves.ts). The one failure mode that actually matters here is
// a MOVE_FIXTURE entry with no name match in the scrape at all - that's not
// a content diff, it's a hard error in mergeScrapedMoves.ts (it throws
// rather than silently dropping effectText) - so this report surfaces it
// up front rather than making a human run the real apply step to find out.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MOVE_FIXTURE } from "../src/fixtures/moves.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "scraped-moves.json");
const REPORT_PATH = join(__dirname, "output", "moves-effect-text-diff-report.md");

const NO_EXTRA_EFFECT_TEXT = "No additional effect beyond dealing damage.";

interface ScrapedMove {
  name: string;
  effectText: string;
}

async function main() {
  const raw = await readFile(INPUT_PATH, "utf-8");
  const { moves: scraped } = JSON.parse(raw) as { sourceUrl: string; moves: ScrapedMove[] };

  const effectByName = new Map(scraped.map((m) => [m.name, m.effectText]));

  const unmatchedFixtureMoves: string[] = [];
  const changedEffectText: string[] = [];

  for (const move of MOVE_FIXTURE) {
    const scrapedEffect = effectByName.get(move.name);
    if (scrapedEffect === undefined) {
      unmatchedFixtureMoves.push(`${move.name} (${move.id}) - would make merge:scraped-moves THROW, not just diff`);
      continue;
    }
    const resolvedEffect = scrapedEffect.length > 0 ? scrapedEffect : NO_EXTRA_EFFECT_TEXT;
    if (move.effectText !== resolvedEffect) {
      changedEffectText.push(`- **${move.name}** (${move.id}): "${move.effectText}" -> "${resolvedEffect}"`);
    }
  }

  const fixtureNames = new Set(MOVE_FIXTURE.map((m) => m.name));
  const unusedScrapedMoves = scraped.filter((m) => !fixtureNames.has(m.name)).length;

  const generatedAt = new Date().toISOString();
  const sections: string[] = [];
  sections.push(`# Moves effect-text diff report\n`);
  sections.push(`Generated: ${generatedAt}`);
  sections.push(`Source: ${scraped.length} scraped moves vs ${MOVE_FIXTURE.length} committed in MOVE_FIXTURE\n`);
  sections.push(
    `## Summary\n` +
      `- MOVE_FIXTURE entries with no match in this scrape (apply would throw): ${unmatchedFixtureMoves.length}\n` +
      `- Changed effectText: ${changedEffectText.length}\n` +
      `- Scraped moves not referenced by MOVE_FIXTURE (informational, not an issue): ${unusedScrapedMoves}\n`,
  );
  sections.push(
    `## Unmatched MOVE_FIXTURE entries (${unmatchedFixtureMoves.length})\n` +
      `${unmatchedFixtureMoves.length ? unmatchedFixtureMoves.map((i) => `- ${i}`).join("\n") : "(none)"}\n`,
  );
  sections.push(
    `## Changed effectText (${changedEffectText.length})\n${changedEffectText.length ? changedEffectText.join("\n") : "(none)"}\n`,
  );

  const report = sections.join("\n");
  await writeFile(REPORT_PATH, report, "utf-8");
  console.log(report);
  console.log(`\nWrote ${REPORT_PATH}`);
}

main();
