// Dev-time only tool - NOT part of the build/typecheck/test pipeline
// (excluded by tsconfig.json's "include": ["src"]) and never shipped to
// the app. Run manually with `npx pnpm --filter @pokemon-champions/data
// run scrape:champions-dex`.
//
// Fetches Serebii's Champions-specific Pokedex pages
// (serebii.net/pokedex-champions/<slug>/) for a hardcoded batch of
// species and writes the parsed result to scripts/output/ as JSON for
// human review. Nothing here writes directly into packages/data/src -
// merging reviewed output into the committed fixtures is a deliberate
// separate, manual step (see ARCHITECTURE.md's learnsets milestone for
// why: automated parsing can silently misread a page the same way manual
// transcription can get a species wrong).
//
// Parsing is plain regex against the page's known, verified HTML
// structure rather than a DOM/HTML-parsing library (cheerio) - cheerio's
// transitive dependency (htmlparser2) consistently failed to extract
// under this project's pnpm hoisted-linker setup on Windows (a pnpm/
// filesystem issue, not a code issue; reproduced across multiple clean
// reinstalls). The page structure is regular enough (fixed class names,
// fixed column counts, verified via direct fetch - see ARCHITECTURE.md)
// that regex extraction is tractable without that dependency.
//
// Politeness: sequential requests (never parallel) with a delay between
// them, and a custom User-Agent identifying this as a personal,
// non-commercial research tool. robots.txt for serebii.net does not
// disallow /pokedex-champions/.
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = join(__dirname, "output");
const REQUEST_DELAY_MS = 750;
const USER_AGENT = "PokemonTeamBuilder-DataTool/0.1 (personal, non-commercial team-builder app)";

// Small first batch per the staged rollout: the 6 already-seeded species
// (to cross-validate the scraper against hand-verified data) plus 14 more
// common, clearly-non-restricted species. The full ~254-species Reg M-D
// legal dex is a tracked backlog item, not attempted here.
const SPECIES_SLUGS = [
  "heatran",
  "garchomp",
  "latias",
  "latios",
  "dondozo",
  "tatsugiri",
  "incineroar",
  "rillaboom",
  "amoonguss",
  "grimmsnarl",
  "indeedee",
  "gholdengo",
  "dragapult",
  "torkoal",
  "whimsicott",
  "volcarona",
  "palafin",
  "kingambit",
  "annihilape",
  "pelipper",
];

interface ScrapedMove {
  id: string;
  name: string;
  type: string;
  category: "physical" | "special" | "status";
  power: number | null;
  accuracy: number | null;
  pp: number;
}

interface ScrapedSpecies {
  slug: string;
  sourceUrl: string;
  name: string;
  speciesId: string;
  dexNumber: number;
  types: string[];
  abilities: Array<{ id: string; name: string }>;
  baseStats: {
    hp: number;
    attack: number;
    defense: number;
    specialAttack: number;
    specialDefense: number;
    speed: number;
  };
  moves: ScrapedMove[];
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseCategory(word: string): "physical" | "special" | "status" {
  const lower = word.toLowerCase();
  if (lower === "physical") return "physical";
  if (lower === "special") return "special";
  return "status"; // "Other" and anything unrecognized
}

function parseNumberOrNull(text: string): number | null {
  const trimmed = text.trim();
  if (trimmed === "--" || trimmed === "") return null;
  const n = Number.parseInt(trimmed, 10);
  return Number.isNaN(n) ? null : n;
}

// Serebii's Champions dex shows accuracy "101" for at least some status
// moves (e.g. Protect) - not a real mechanical value, just that site's
// "no accuracy check" convention for moves that can't miss/aren't rolled
// against accuracy. Treat anything over 100 as null rather than storing
// an impossible accuracy value.
function parseAccuracyOrNull(text: string): number | null {
  const n = parseNumberOrNull(text);
  return n !== null && n > 100 ? null : n;
}

function sliceSection(html: string, startMarker: string, endMarker: string | null): string {
  const start = html.indexOf(startMarker);
  if (start === -1) return "";
  const rest = html.slice(start);
  if (!endMarker) return rest;
  const end = rest.indexOf(endMarker);
  return end === -1 ? rest : rest.slice(0, end);
}

function parseSpeciesHtml(html: string, slug: string, sourceUrl: string): ScrapedSpecies | null {
  const generalSection = sliceSection(html, '<a name="general">', '<a name="location">');

  const nameMatch = /<td class="fooevo">Name<\/td>[\s\S]*?<td class="fooinfo">([^<]+)<\/td>/.exec(generalSection);
  const name = nameMatch?.[1]?.trim();
  if (!name) {
    console.warn(`[skip] ${slug}: could not find species name - page structure may have changed`);
    return null;
  }

  const dexMatch = /<b>National<\/b>:\s*<\/td>\s*<td>#(\d+)<\/td>/.exec(generalSection);
  const dexNumber = dexMatch?.[1] ? Number.parseInt(dexMatch[1], 10) : 0;

  const types = [...generalSection.matchAll(/alt="([A-Za-z]+)-type"\s+class="typeimg"/g)].map((m) =>
    m[1]!.toLowerCase(),
  );

  const abilitiesMatch = /class="fooleft"[^>]*><b>Abilities<\/b>:(.*?)<\/td>/s.exec(html);
  const abilities = abilitiesMatch?.[1]
    ? [...abilitiesMatch[1].matchAll(/<a href="\/abilitydex\/[^"]*"><b>([^<]+)<\/b><\/a>/g)].map((m) => {
        const abilityName = m[1]!.trim();
        return { id: slugify(abilityName), name: abilityName };
      })
    : [];

  const statsSection = sliceSection(html, '<a name="stats">', null);
  const statsMatch =
    /Base Stats - Total: \d+<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>/.exec(
      statsSection,
    );
  if (!statsMatch) {
    console.warn(`[warn] ${slug}: base stats parse failed - review output closely`);
  }
  const [, hpS, attackS, defenseS, spAtkS, spDefS, speedS] = statsMatch ?? [];
  const baseStats = {
    hp: Number.parseInt(hpS ?? "0", 10),
    attack: Number.parseInt(attackS ?? "0", 10),
    defense: Number.parseInt(defenseS ?? "0", 10),
    specialAttack: Number.parseInt(spAtkS ?? "0", 10),
    specialDefense: Number.parseInt(spDefS ?? "0", 10),
    speed: Number.parseInt(speedS ?? "0", 10),
  };

  const movesSection = sliceSection(html, '<a name="standardlevel">', '<a name="stats"');
  const moveRegex =
    /<td rowspan="2" class="fooinfo"><a href="[^"]*">([^<]+)<\/a><\/td>\s*<td class="cen"><img[^>]*alt="[^"]*-\s*([A-Za-z]+)-type"[^>]*><\/td>\s*<td class="cen"><img[^>]*alt="[^"]*:\s*(\w+)\s*Move"[^>]*><\/td>\s*<td class="cen">([^<]*)<\/td>\s*<td class="cen">([^<]*)<\/td>\s*<td class="cen">([^<]*)<\/td>/g;
  const moves: ScrapedMove[] = [...movesSection.matchAll(moveRegex)].map((m) => {
    const [, moveName, type, categoryWord, powerText, accuracyText, ppText] = m as unknown as [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    return {
      id: slugify(moveName),
      name: moveName,
      type: type.toLowerCase(),
      category: parseCategory(categoryWord),
      power: parseNumberOrNull(powerText),
      accuracy: parseAccuracyOrNull(accuracyText),
      pp: parseNumberOrNull(ppText) ?? 0,
    };
  });
  if (moves.length === 0) {
    console.warn(`[warn] ${slug}: found zero Standard Moves - page structure may differ for this species`);
  }

  return {
    slug,
    sourceUrl,
    name,
    speciesId: slugify(name),
    dexNumber,
    types,
    abilities,
    baseStats,
    moves,
  };
}

async function scrapeSpecies(slug: string): Promise<ScrapedSpecies | null> {
  const sourceUrl = `https://www.serebii.net/pokedex-champions/${slug}/`;
  const response = await fetch(sourceUrl, { headers: { "User-Agent": USER_AGENT } });
  if (!response.ok) {
    console.warn(`[skip] ${slug}: HTTP ${response.status} (likely not legal in this regulation, or wrong slug)`);
    return null;
  }
  const html = await response.text();
  return parseSpeciesHtml(html, slug, sourceUrl);
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const results: ScrapedSpecies[] = [];

  for (const slug of SPECIES_SLUGS) {
    console.log(`Fetching ${slug}...`);
    try {
      const result = await scrapeSpecies(slug);
      if (result) results.push(result);
    } catch (error) {
      console.error(`[error] ${slug}:`, error);
    }
    await sleep(REQUEST_DELAY_MS);
  }

  const outputPath = join(OUTPUT_DIR, "scraped-batch.json");
  await writeFile(outputPath, JSON.stringify(results, null, 2), "utf-8");
  console.log(`\nWrote ${results.length}/${SPECIES_SLUGS.length} species to ${outputPath}`);
  console.log("Review this output by hand before merging anything into src/fixtures/.");
}

main();
