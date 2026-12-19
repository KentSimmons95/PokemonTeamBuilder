// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run merge:scraped-abilities`
// AFTER reviewing scripts/output/scraped-ability-descriptions.json by hand
// (check its "failures" array is empty - scrapeChampionsAbilityDescriptions.ts
// throws nothing itself, it just records failures for review).
//
// Adds the new `description` field to every entry in ABILITY_FIXTURE via a
// targeted text splice on src/fixtures/abilities.ts's source, NOT a full
// regenerate (unlike mergeScrapedMoves.ts/addMoveContactFlag.ts) - this
// fixture's entries reference four different shared provenance constants
// and have per-entry `effects` arrays of varying shape, plus a couple of
// inline comments spanning multiple entries (e.g. the regional-form-pass
// note above "rattled"); reserializing from the imported array would lose
// those. Matched onto each entry by exact `id`, inserted right after that
// entry's `name: "...",` segment. Every entry is a single source line
// (verified at the time this was written) - if that ever changes, this
// regex-based splice will silently fail to match and the unmatched-ids
// check below will catch it.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ABILITY_FIXTURE } from "../src/fixtures/abilities.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "scraped-ability-descriptions.json");
const ABILITIES_FILE = join(__dirname, "..", "src", "fixtures", "abilities.ts");

interface ScrapedAbility {
  id: string;
  name: string;
  description: string;
}

const ENTRY_REGEX = /\{ id: "([^"]+)", name: "([^"]+)",/g;

async function main() {
  const raw = await readFile(INPUT_PATH, "utf-8");
  const { abilities: scraped, failures } = JSON.parse(raw) as { abilities: ScrapedAbility[]; failures: unknown[] };

  if (failures.length > 0) {
    throw new Error(`${failures.length} scrape failures in the input - review and re-run the scraper before merging`);
  }

  const descriptionById = new Map(scraped.map((a) => [a.id, a.description]));

  const unmatched = ABILITY_FIXTURE.filter((a) => !descriptionById.has(a.id)).map((a) => a.id);
  if (unmatched.length > 0) {
    throw new Error(`${unmatched.length} ABILITY_FIXTURE entries had no match in the scrape by id: ${unmatched.join(", ")}`);
  }

  const originalSource = await readFile(ABILITIES_FILE, "utf-8");
  let spliceCount = 0;
  const updatedSource = originalSource.replace(ENTRY_REGEX, (match, id: string) => {
    const description = descriptionById.get(id);
    if (description === undefined) throw new Error(`No scraped description for id "${id}" found while splicing`);
    spliceCount++;
    return `${match} description: ${JSON.stringify(description)},`;
  });

  if (spliceCount !== ABILITY_FIXTURE.length) {
    throw new Error(`Spliced ${spliceCount} entries but ABILITY_FIXTURE has ${ABILITY_FIXTURE.length} - source line shape likely changed`);
  }

  await writeFile(ABILITIES_FILE, updatedSource, "utf-8");
  console.log(`Spliced description into ${spliceCount} ABILITY_FIXTURE entries`);
}

main();
