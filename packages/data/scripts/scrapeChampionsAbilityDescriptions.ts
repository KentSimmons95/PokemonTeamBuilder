// Dev-time only tool - NOT part of the build/typecheck/test pipeline
// (excluded by tsconfig.json's "include": ["src"]) and never shipped to
// the app. Run manually with `npx pnpm --filter @pokemon-champions/data
// run scrape:champions-abilities`.
//
// Fetches Serebii's AbilityDex (serebii.net/abilitydex/<slug>.shtml) once
// per ability in the existing ABILITY_FIXTURE and writes each ability's
// "Game's Text" description to scripts/output/ as JSON for human review.
// Nothing here writes directly into packages/data/src - merging reviewed
// output into the committed fixture is a deliberate separate, manual step
// (see mergeScrapedAbilityDescriptions.ts), same reasoning as
// scrapeChampionsItems.ts/scrapeChampionsMoves.ts.
//
// Unlike moves (one page listing all of them), AbilityDex has one page per
// ability and no reliable all-abilities index: /abilitydex/'s own A-Z list
// is a plain name list (no slugs), and the <select> jump-menu embedded on
// every ability page is missing at least two real, live pages seen this
// session (Fire Mane, Eelevate) - so it can't be trusted as a complete slug
// source either. Slugs are instead derived directly from each ability's
// name (lowercased, spaces/punctuation other than apostrophes stripped -
// confirmed against "Dragon's Maw" -> /abilitydex/dragon'smaw.shtml, which
// keeps its literal apostrophe the same way species slugs do for
// "farfetch'd"/"sirfetch'd" in scrapeChampionsDex.ts) and verified by
// checking the fetched page's own <title> echoes the expected name -
// catching a wrong-slug 200 (Serebii serves a real page for any slug
// that happens to collide) rather than just trusting fetch success.
//
// A few of this project's custom/Champions-exclusive-sounding ability
// names (Mega Sol, Dragon's Maw, Fire Mane, Eelevate, Piercing Drill,
// Dragonize, Aura Guard) turned out to have real AbilityDex pages too -
// Serebii tracks Pokemon Champions-exclusive abilities there alongside
// mainline ones, not on a separate Champions-specific sub-site the way
// moves/items are.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ABILITY_FIXTURE } from "../src/fixtures/abilities.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = join(__dirname, "output");
const REQUEST_DELAY_MS = 750;
const USER_AGENT = "PokemonTeamBuilder-DataTool/0.1 (personal, non-commercial team-builder app)";
const BASE_URL = "https://www.serebii.net/abilitydex/";

interface ScrapedAbility {
  id: string;
  name: string;
  description: string;
}

interface ScrapeFailure {
  id: string;
  name: string;
  slug: string;
  reason: string;
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9']/g, "");
}

function decodeEntities(text: string): string {
  return text
    .replace(/&eacute;/g, "é")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Page structure (whitespace-normalized), same table on every AbilityDex
// page:
// <td class="fooevo" colspan="4">Game's Text:</td>
// </tr><tr>
// <td class="fooinfo" colspan="4">DESCRIPTION</td>
const DESCRIPTION_REGEX = /Game's Text:<\/td>\s*<\/tr>\s*<tr>\s*<td class="fooinfo" colspan="4">([\s\S]*?)<\/td>/;

async function scrapeAbility(id: string, name: string): Promise<ScrapedAbility | ScrapeFailure> {
  const slug = slugify(name);
  const url = `${BASE_URL}${slug}.shtml`;
  const response = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!response.ok) return { id, name, slug, reason: `HTTP ${response.status}` };

  const html = await response.text();
  const titleMatch = html.match(/<title>Serebii\.net AbilityDex - ([^<]+)<\/title>/);
  if (!titleMatch || decodeEntities(titleMatch[1]).toLowerCase() !== name.toLowerCase()) {
    return { id, name, slug, reason: `title mismatch: got "${titleMatch?.[1] ?? "(none)"}"` };
  }

  const descMatch = html.match(DESCRIPTION_REGEX);
  if (!descMatch) return { id, name, slug, reason: "Game's Text cell not found" };

  const description = decodeEntities(descMatch[1].replace(/\s*<br\s*\/?>\s*/g, " ").replace(/\s+/g, " "));
  if (description.length === 0) return { id, name, slug, reason: "Game's Text cell was empty" };

  return { id, name, description };
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const results: ScrapedAbility[] = [];
  const failures: ScrapeFailure[] = [];

  for (const [index, ability] of ABILITY_FIXTURE.entries()) {
    const outcome = await scrapeAbility(ability.id, ability.name);
    if ("description" in outcome) {
      results.push(outcome);
    } else {
      failures.push(outcome);
      console.log(`[${index + 1}/${ABILITY_FIXTURE.length}] FAILED ${outcome.name} (${outcome.slug}): ${outcome.reason}`);
    }
    await sleep(REQUEST_DELAY_MS);
  }

  console.log(`\nScraped ${results.length}/${ABILITY_FIXTURE.length} abilities (${failures.length} failed)`);

  const outputPath = join(OUTPUT_DIR, "scraped-ability-descriptions.json");
  await writeFile(outputPath, JSON.stringify({ sourceUrlBase: BASE_URL, abilities: results, failures }, null, 2), "utf-8");
  console.log(`\nWrote ${outputPath}`);
}

main();
