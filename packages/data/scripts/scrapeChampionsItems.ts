// Dev-time only tool - NOT part of the build/typecheck/test pipeline
// (excluded by tsconfig.json's "include": ["src"]) and never shipped to
// the app. Run manually with `npx pnpm --filter @pokemon-champions/data
// run scrape:champions-items`.
//
// Fetches Serebii's single Champions items page
// (serebii.net/pokemonchampions/items.shtml) and writes the parsed result
// to scripts/output/ as JSON for human review. Nothing here writes
// directly into packages/data/src - merging reviewed output into the
// committed fixtures is a deliberate separate, manual step (see
// mergeScrapedItems.ts), same reasoning as scrapeChampionsDex.ts.
//
// The page lists items in four `<table class="dextable">` sections (Hold
// Items, Mega Stone, Berries, Miscellaneous Items), each row a consistent
// 4-column structure: sprite | name (linked) | effect text | location.
// Miscellaneous Items (tickets/coupons, nothing with an in-battle held-item
// effect) is deliberately skipped - this project only models items a
// Pokémon can actually hold in battle.
//
// This is the detect step of the items pipeline's detect -> diff -> report
// -> apply workflow - see diffItemsScrape.ts for diff/report and
// mergeScrapedItems.ts for apply. `audit:items-accuracy` chains this script
// with diffItemsScrape.ts and stops there (no apply).
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = join(__dirname, "output");
const USER_AGENT = "PokemonTeamBuilder-DataTool/0.1 (personal, non-commercial team-builder app)";
const SOURCE_URL = "https://www.serebii.net/pokemonchampions/items.shtml";

interface ScrapedItem {
  name: string;
  effectText: string;
  section: "hold" | "megaStone" | "berry";
}

// Each row: <td class="fooinfo"><a href="...">NAME</a></td>\n<td class="fooinfo">EFFECT</td><td class="fooinfo">LOCATION</td></tr>
// (the leading sprite <td> isn't captured - not needed, sprites are already
// separately sourced via apps/mobile's downloadSprites.ts / ARCHITECTURE.md §21).
const ROW_REGEX =
  /<td class="fooinfo"><a href="\/itemdex\/[^"]+\.shtml">([^<]+)<\/a><\/td>\s*<td class="fooinfo">([^<]+)<\/td>/g;

function decodeEntities(text: string): string {
  return text
    .replace(/&eacute;/g, "é")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
}

function sliceSection(html: string, headerText: string, nextHeaderText: string | null): string {
  const startIdx = html.indexOf(`<u>${headerText}</u>`);
  if (startIdx === -1) throw new Error(`Section header "${headerText}" not found`);
  const tableStart = html.indexOf("<table", startIdx);
  const endIdx = nextHeaderText ? html.indexOf(`<u>${nextHeaderText}</u>`, startIdx) : html.length;
  return html.slice(tableStart, endIdx);
}

function parseSection(sectionHtml: string, section: ScrapedItem["section"]): ScrapedItem[] {
  const items: ScrapedItem[] = [];
  for (const match of sectionHtml.matchAll(ROW_REGEX)) {
    items.push({
      name: decodeEntities(match[1]),
      effectText: decodeEntities(match[2]),
      section,
    });
  }
  return items;
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const response = await fetch(SOURCE_URL, { headers: { "User-Agent": USER_AGENT } });
  if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);
  const html = await response.text();

  const holdSection = sliceSection(html, "Hold Items", "Mega Stone");
  const megaStoneSection = sliceSection(html, "Mega Stone", "Berries");
  const berrySection = sliceSection(html, "Berries", "Miscellaneous Items");

  const results: ScrapedItem[] = [
    ...parseSection(holdSection, "hold"),
    ...parseSection(megaStoneSection, "megaStone"),
    ...parseSection(berrySection, "berry"),
  ];

  console.log(`Hold items: ${results.filter((i) => i.section === "hold").length}`);
  console.log(`Mega Stones: ${results.filter((i) => i.section === "megaStone").length}`);
  console.log(`Berries: ${results.filter((i) => i.section === "berry").length}`);

  const outputPath = join(OUTPUT_DIR, "scraped-items.json");
  await writeFile(outputPath, JSON.stringify({ sourceUrl: SOURCE_URL, items: results }, null, 2), "utf-8");
  console.log(`\nWrote ${outputPath}`);
}

main();
