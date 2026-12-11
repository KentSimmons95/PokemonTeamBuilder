// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run merge:scraped-moves`
// AFTER reviewing scripts/output/scraped-moves.json by hand.
//
// This is the apply step of the moves-effect-text pipeline's detect -> diff
// -> report -> apply workflow (scrapeChampionsMoves.ts -> diffMovesEffectText.ts
// -> this file) - run `diff:moves-effect-text` first and read scripts/output/
// moves-effect-text-diff-report.md before running this; it flags up front any
// MOVE_FIXTURE entry that would make this script throw.
//
// Adds `effectText` to every entry in the existing MOVE_FIXTURE (matched by
// exact move name) and rewrites src/fixtures/moves.ts. Unlike
// mergeScrapedBatch.ts/mergeScrapedItems.ts, this does NOT replace the
// fixture wholesale - id/type/category/power/accuracy/pp/provenance for
// each move are left exactly as they already are (already verified via
// scrapeChampionsDex.ts); only the new field is added. If
// merge:scraped-batch is ever rerun from a fresh dex scrape, this script
// needs to be rerun afterward to restore effectText, AND
// add:move-contact-flag (scripts/addMoveContactFlag.ts) needs to be rerun
// after that to restore makesContact.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MOVE_FIXTURE } from "../src/fixtures/moves.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "scraped-moves.json");
const FIXTURES_DIR = join(__dirname, "..", "src", "fixtures");

interface ScrapedMove {
  name: string;
  effectText: string;
}

// Serebii's moves table leaves the effect cell blank for a move with no
// effect beyond dealing damage (spot-checked: Accelerock, Pound, Hydro
// Pump, Quick Attack, etc. are all real no-secondary-effect moves) - this
// is read as that convention, not missing data, and backfilled with a
// literal description of it rather than invented per-move text.
// Struggle (the no-PP-left auto-fallback move, with its own real recoil
// effect this convention would get wrong) isn't in this list to worry
// about - it's never a selectable learnset move, so MOVE_FIXTURE never
// contains it in the first place.
const NO_EXTRA_EFFECT_TEXT = "No additional effect beyond dealing damage.";

function tsString(value: string): string {
  return JSON.stringify(value);
}

async function main() {
  const raw = await readFile(INPUT_PATH, "utf-8");
  const { sourceUrl, moves: scraped } = JSON.parse(raw) as { sourceUrl: string; moves: ScrapedMove[] };

  const effectByName = new Map(scraped.map((m) => [m.name, m.effectText]));

  const unmatched: string[] = [];
  const lines = MOVE_FIXTURE.map((move) => {
    const scrapedEffect = effectByName.get(move.name);
    if (scrapedEffect === undefined) unmatched.push(move.name);

    const effectText = scrapedEffect && scrapedEffect.length > 0 ? scrapedEffect : NO_EXTRA_EFFECT_TEXT;

    return (
      `  {\n` +
      `    id: ${tsString(move.id)},\n` +
      `    name: ${tsString(move.name)},\n` +
      `    type: ${tsString(move.type)},\n` +
      `    category: ${tsString(move.category)},\n` +
      `    power: ${move.power === null ? "null" : move.power},\n` +
      `    accuracy: ${move.accuracy === null ? "null" : move.accuracy},\n` +
      `    pp: ${move.pp},\n` +
      `    effectText: ${tsString(effectText)},\n` +
      `    makesContact: ${move.makesContact},\n` +
      `    provenance: SCRAPE_SOURCE,\n` +
      `  },`
    );
  });

  if (unmatched.length > 0) {
    throw new Error(`${unmatched.length} MOVE_FIXTURE entries had no match in the scrape by name: ${unmatched.join(", ")}`);
  }

  const content =
    `import type { Move } from "@pokemon-champions/schemas";\n` +
    `import { scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// Union of every move referenced by LEARNSET_FIXTURE, scraped from Serebii's\n` +
    `// Champions dex - including PP, which this session discovered differs from\n` +
    `// mainline-game values for several moves (e.g. Protect is 8 PP, not 10;\n` +
    `// Earthquake/Earth Power/Flash Cannon are 12, not 10) - Champions appears to\n` +
    `// have reworked the PP pool system the same way it reworked EVs/Natures.\n` +
    `// Type/power/accuracy/category matched mainline exactly wherever checked.\n` +
    `//\n` +
    `// effectText is scraped separately, from Serebii's "Useable Moves" page\n` +
    `// (${sourceUrl}) - see scrapeChampionsMoves.ts/mergeScrapedMoves.ts - and\n` +
    `// matched onto these entries by exact name. A blank effect cell on that page\n` +
    `// means "no effect beyond dealing damage" per its own convention (spot-\n` +
    `// checked against several known no-secondary-effect moves, e.g. Accelerock,\n` +
    `// Pound, Hydro Pump), backfilled with a literal description of that rather\n` +
    `// than per-move invented text. Struggle (whose real recoil effect this\n` +
    `// convention would get wrong) isn't a concern here - it's the automatic no-\n` +
    `// PP fallback move, never a selectable learnset move, so it was never in\n` +
    `// this fixture to begin with.\n` +
    `const SCRAPE_SOURCE = scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/");\n\n` +
    `export const MOVE_FIXTURE: Move[] = [\n${lines.join("\n")}\n];\n`;

  await writeFile(join(FIXTURES_DIR, "moves.ts"), content, "utf-8");

  console.log(`Regenerated moves.ts: ${MOVE_FIXTURE.length} moves, all with effectText`);
}

main();
