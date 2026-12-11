// Dev-time only tool - NOT part of the build/typecheck/test pipeline
// (excluded by tsconfig.json's "include": ["src"]) and never shipped to
// the app. Run manually with `npx pnpm --filter @pokemon-champions/data
// run scrape:champions-moves`.
//
// Fetches Serebii's single Champions "Useable Moves" page
// (serebii.net/pokemonchampions/moves.shtml) and writes the parsed result
// to scripts/output/ as JSON for human review. Nothing here writes
// directly into packages/data/src - merging reviewed output into the
// committed fixture is a deliberate separate, manual step (see
// mergeScrapedMoves.ts), same reasoning as scrapeChampionsItems.ts.
//
// The page lists every usable move in one `<table class="tab">`, one row
// per move: name (linked) | type icon | category icon | PP | power | accuracy
// | effect text. Many purely-damaging moves (e.g. Accelerock) have a blank
// effect cell - that's the page's own convention for "no effect beyond
// dealing damage", not a scrape failure; left as an empty string here and
// given a literal fallback string in mergeScrapedMoves.ts rather than being
// treated as missing data.
//
// This is the detect step of the moves-effect-text pipeline's detect ->
// diff -> report -> apply workflow - see diffMovesEffectText.ts for
// diff/report and mergeScrapedMoves.ts for apply. `audit:moves-accuracy`
// chains this script with diffMovesEffectText.ts and stops there.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = join(__dirname, "output");
const USER_AGENT = "PokemonTeamBuilder-DataTool/0.1 (personal, non-commercial team-builder app)";
const SOURCE_URL = "https://www.serebii.net/pokemonchampions/moves.shtml";

interface ScrapedMove {
  name: string;
  effectText: string;
}

// Row shape (whitespace-normalized):
// <td class="fooinfo"><a href="/attackdex-champions/...shtml">NAME</a></td>
// <td class="cen"><img .../type/TYPE.gif></td>
// <td class="cen"><img .../type/CATEGORY.png></td>
// <td class="cen">PP</td>
// <td class="cen">POWER-or---</td>
// <td class="cen">ACCURACY-or---</td>
// <td class="fooinfo">EFFECT-or-blank</td>
// The effect cell can contain inline <br /> tags (e.g. Curse, Swallow,
// Weather Ball list per-case effects on separate lines) - captured with
// [\s\S]*? rather than [^<]*? to tolerate them, then stripped in decodeHtml.
const ROW_REGEX =
  /<td class="fooinfo">\s*<a href="\/attackdex-champions\/[^"]+\.shtml">([^<]+)<\/a>\s*<\/td>\s*<td class="cen">\s*<img[^>]*>\s*<\/td>\s*<td class="cen">\s*<img[^>]*>\s*<\/td>\s*<td class="cen">\s*([^<]*?)\s*<\/td>\s*<td class="cen">\s*([^<]*?)\s*<\/td>\s*<td class="cen">\s*([^<]*?)\s*<\/td>\s*<td class="fooinfo">\s*([\s\S]*?)\s*<\/td>/g;

function decodeEntities(text: string): string {
  return text
    .replace(/&eacute;/g, "é")
    .replace(/&amp;/g, "&")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();
}

function decodeEffectText(text: string): string {
  return decodeEntities(
    text
      .replace(/\s*<br\s*\/?>\s*/g, " ")
      .replace(/\s+/g, " "),
  ).trim();
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });

  const response = await fetch(SOURCE_URL, { headers: { "User-Agent": USER_AGENT } });
  if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);
  const html = await response.text();

  const tableStart = html.indexOf('<table class="tab" align="center">', html.indexOf("List of Available Moves"));
  if (tableStart === -1) throw new Error('Could not find the "List of Available Moves" table');
  const tableHtml = html.slice(tableStart);

  const results: ScrapedMove[] = [];
  const seenNames = new Set<string>();
  for (const match of tableHtml.matchAll(ROW_REGEX)) {
    const name = decodeEntities(match[1]);
    // match[2]=PP, match[3]=power, match[4]=accuracy are left unused here -
    // this project's existing MOVE_FIXTURE already has verified power/
    // accuracy/PP per move from scrapeChampionsDex.ts, so this scrape only
    // sources effect text, matched onto the existing fixture by name.
    const effectText = decodeEffectText(match[5]);
    if (seenNames.has(name)) continue; // page lists a handful of moves twice; first occurrence wins
    seenNames.add(name);
    results.push({ name, effectText });
  }

  if (results.length < 400) {
    throw new Error(`Only parsed ${results.length} moves - regex likely stopped matching the page's markup early`);
  }

  console.log(`Parsed ${results.length} moves (${results.filter((m) => m.effectText.length === 0).length} with blank/no-extra-effect text)`);

  const outputPath = join(OUTPUT_DIR, "scraped-moves.json");
  await writeFile(outputPath, JSON.stringify({ sourceUrl: SOURCE_URL, moves: results }, null, 2), "utf-8");
  console.log(`\nWrote ${outputPath}`);
}

main();
