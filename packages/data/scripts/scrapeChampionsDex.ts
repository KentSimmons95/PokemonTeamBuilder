// Dev-time only tool - NOT part of the build/typecheck/test pipeline
// (excluded by tsconfig.json's "include": ["src"]) and never shipped to
// the app. Run manually with `npx pnpm --filter @pokemon-champions/data
// run scrape:champions-dex`.
//
// This is the detect step of the dex pipeline's detect -> diff -> report ->
// apply workflow - see diffDexScrape.ts for diff/report and
// mergeScrapedBatch.ts for apply. `audit:dex-accuracy` chains this script
// with diffDexScrape.ts and stops there (no apply) - that chain IS the
// manually-triggered accuracy audit; nothing else implements it.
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

// Full Reg M-D legal dex (§11's tracked backlog item, now done): every
// species slug extracted directly from Serebii's Champions dex index page
// (https://www.serebii.net/pokedex-champions/, regex-matched the same way
// scrapePokemon() parses individual pages - not hand-typed) - 254 entries,
// matching ARCHITECTURE.md's independently-confirmed "~254" figure exactly.
// "amoonguss" is deliberately absent - it 404s on this dex (confirmed both
// in the original 20-species batch and by its absence from the index).
// Two species needed their literal apostrophe preserved in the URL path
// (confirmed by a direct 404 without it, 200 with it) even though
// slugify() below strips apostrophes from scraped *names* - these two
// array entries are the actual fetch-path slugs, not display names:
// "farfetch'd" and "sirfetch'd". Several otherwise-expected low-evolution
// species (e.g. Bulbasaur, Sprigatito) are genuinely absent from the index
// itself, not a scraping gap - Serebii's Champions dex only lists species
// actually usable in the mode, which excludes some lower evolution stages.
const POKEMON_SLUGS = [
  "abomasnow",
  "absol",
  "aegislash",
  "aerodactyl",
  "aggron",
  "alakazam",
  "alcremie",
  "altaria",
  "ampharos",
  "annihilape",
  "appletun",
  "araquanid",
  "arbok",
  "arboliva",
  "arcanine",
  "archaludon",
  "ariados",
  "armarouge",
  "aromatisse",
  "audino",
  "aurorus",
  "avalugg",
  "azumarill",
  "banette",
  "barbaracle",
  "basculegion",
  "bastiodon",
  "baxcalibur",
  "beartic",
  "beedrill",
  "bellibolt",
  "blastoise",
  "blaziken",
  "camerupt",
  "castform",
  "ceruledge",
  "chandelure",
  "charizard",
  "chesnaught",
  "chimecho",
  "cinderace",
  "clawitzer",
  "clefable",
  "cobalion",
  "cofagrigus",
  "conkeldurr",
  "corviknight",
  "crabominable",
  "cryogonal",
  "decidueye",
  "dedenne",
  "delphox",
  "diggersby",
  "ditto",
  "dondozo",
  "dragalge",
  "dragapult",
  "dragonite",
  "drampa",
  "eelektross",
  "emboar",
  "emolga",
  "empoleon",
  "espathra",
  "espeon",
  "excadrill",
  "falinks",
  "farfetch'd",
  "farigiraf",
  "feraligatr",
  "flamigo",
  "flapple",
  "flareon",
  "floette",
  "florges",
  "flygon",
  "forretress",
  "froslass",
  "furfrou",
  "gallade",
  "garbodor",
  "garchomp",
  "gardevoir",
  "garganacl",
  "gengar",
  "gholdengo",
  "glaceon",
  "glalie",
  "glimmora",
  "gliscor",
  "gogoat",
  "golisopod",
  "golurk",
  "goodra",
  "gourgeist",
  "grafaiai",
  "grapploct",
  "greninja",
  "grimmsnarl",
  "grumpig",
  "gyarados",
  "hatterene",
  "hawlucha",
  "heatran",
  "heliolisk",
  "heracross",
  "hippowdon",
  "houndoom",
  "houndstone",
  "hydrapple",
  "hydreigon",
  "incineroar",
  "indeedee",
  "infernape",
  "inteleon",
  "jolteon",
  "kangaskhan",
  "kecleon",
  "kingambit",
  "kleavor",
  "klefki",
  "kommo-o",
  "krookodile",
  "latias",
  "latios",
  "leafeon",
  "liepard",
  "lopunny",
  "lucario",
  "luxray",
  "lycanroc",
  "mabosstiff",
  "machamp",
  "malamar",
  "mamoswine",
  "manectric",
  "maushold",
  "mawile",
  "medicham",
  "meganium",
  "meowscarada",
  "meowstic",
  "metagross",
  "milotic",
  "mimikyu",
  "morpeko",
  "mr.mime",
  "mr.rime",
  "mudsdale",
  "musharna",
  "ninetales",
  "noivern",
  "oranguru",
  "orthworm",
  "overqwil",
  "palafin",
  "pangoro",
  "passimian",
  "pawmot",
  "pelipper",
  "perrserker",
  "persian",
  "pidgeot",
  "pikachu",
  "pincurchin",
  "pinsir",
  "politoed",
  "polteageist",
  "porygon-z",
  "primarina",
  "pyroar",
  "quaquaval",
  "qwilfish",
  "raichu",
  "rampardos",
  "regice",
  "regidrago",
  "regieleki",
  "regigigas",
  "regirock",
  "registeel",
  "reuniclus",
  "rhyperior",
  "rillaboom",
  "roserade",
  "rotom",
  "runerigus",
  "sableye",
  "salamence",
  "salazzle",
  "samurott",
  "sandaconda",
  "sceptile",
  "scizor",
  "scolipede",
  "scovillain",
  "scrafty",
  "serperior",
  "seviper",
  "sharpedo",
  "simipour",
  "simisage",
  "simisear",
  "sinistcha",
  "sirfetch'd",
  "skarmory",
  "skeledirge",
  "slowbro",
  "slowking",
  "slurpuff",
  "sneasler",
  "snorlax",
  "spiritomb",
  "squawkabilly",
  "staraptor",
  "starmie",
  "steelix",
  "stunfisk",
  "swalot",
  "swampert",
  "sylveon",
  "talonflame",
  "tatsugiri",
  "tauros",
  "terrakion",
  "thievul",
  "tinkaton",
  "torkoal",
  "torterra",
  "toucannon",
  "toxapex",
  "toxicroak",
  "toxtricity",
  "trevenant",
  "tsareena",
  "typhlosion",
  "tyranitar",
  "tyrantrum",
  "umbreon",
  "vanilluxe",
  "vaporeon",
  "venusaur",
  "victreebel",
  "vileplume",
  "virizion",
  "vivillon",
  "volcarona",
  "watchog",
  "weavile",
  "whimsicott",
  "wigglytuff",
  "wyrdeer",
  "zangoose",
  "zoroark",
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

interface ScrapedBaseStats {
  hp: number;
  attack: number;
  defense: number;
  specialAttack: number;
  specialDefense: number;
  speed: number;
}

interface ScrapedMega {
  name: string;
  // "-mega" for a species' only Mega variant, "-mega-x"/"-mega-z"/etc. when
  // a species has more than one (see parseMegaSections) - appended to the
  // species id to form that variant's PokemonForm id.
  formIdSuffix: string;
  types: string[];
  abilities: Array<{ id: string; name: string }>;
  baseStats: ScrapedBaseStats;
}

interface ScrapedPokemon {
  slug: string;
  sourceUrl: string;
  name: string;
  pokemonId: string;
  dexNumber: number;
  types: string[];
  abilities: Array<{ id: string; name: string }>;
  baseStats: ScrapedBaseStats;
  moves: ScrapedMove[];
  megas: ScrapedMega[];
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

const BASE_STATS_REGEX =
  /Base Stats - Total: \d+<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>\s*<td align="center" class="fooinfo">(\d+)<\/td>/;

function parseBaseStatsBlock(section: string): ScrapedBaseStats | null {
  const match = BASE_STATS_REGEX.exec(section);
  if (!match) return null;
  const [, hp, attack, defense, spAtk, spDef, speed] = match;
  return {
    hp: Number.parseInt(hp!, 10),
    attack: Number.parseInt(attack!, 10),
    defense: Number.parseInt(defense!, 10),
    specialAttack: Number.parseInt(spAtk!, 10),
    specialDefense: Number.parseInt(spDef!, 10),
    speed: Number.parseInt(speed!, 10),
  };
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Mega sections use the same dextable structure as the main page's general/
// stats/abilities blocks, but with three quirks confirmed by direct fetch:
// (1) the type images here have no `alt="<Type>-type"` attribute at all
// (unlike the main page's icons), so type must be read from the type-link
// href (e.g. `/pokedex-sm/dragon.shtml`) instead; (2) a species can have
// MORE THAN ONE Mega section back-to-back (confirmed for Raichu X/Y,
// Charizard X/Y, Garchomp/Garchomp Z, Absol/Absol Z) - the "Name" table
// cell is identical across variants ("Mega Raichu" both times), but the
// <h3> heading right after the anchor does carry the X/Y/Z suffix, so
// that's what's used both to tell variants apart and to isolate each
// variant's own slice (this anchor up to the next one, or end of page for
// the last); (3) a species with multiple purely-cosmetic forms (confirmed
// for Tatsugiri's 3 Curly/Droopy/Stretchy forms) repeats the literal same
// Mega section once per cosmetic form, not once per real distinct Mega -
// deduplicated below by heading text, since a genuine second variant
// always has a different heading (the X/Y/Z suffix) while a cosmetic
// repeat has the exact same one.
function parseMegaSections(html: string, slug: string, pokemonName: string): ScrapedMega[] {
  const anchor = '<a name="mega">';
  const starts: number[] = [];
  let from = 0;
  while (true) {
    const idx = html.indexOf(anchor, from);
    if (idx === -1) break;
    starts.push(idx);
    from = idx + anchor.length;
  }
  if (starts.length === 0) return [];

  const namePrefix = new RegExp(`^Mega\\s+${escapeRegExp(pokemonName)}\\s*`, "i");
  const seenHeadings = new Set<string>();

  return starts
    .map((start, i) => {
      const end = starts[i + 1] ?? html.length;
      const section = html.slice(start, end);

      const headingMatch = /<h3>([^<]+)<\/h3>/.exec(section);
      const heading = headingMatch?.[1]?.replace(/\s+/g, " ").trim();
      if (!heading) {
        console.warn(`[warn] ${slug}: Mega section #${i + 1} has no <h3> heading - skipping that variant`);
        return null;
      }
      if (seenHeadings.has(heading)) {
        return null; // cosmetic-form repeat of an already-seen variant - see comment above
      }
      seenHeadings.add(heading);
      const variantSuffix = heading.replace(namePrefix, "").trim();
      const name = variantSuffix ? `Mega ${pokemonName} ${variantSuffix}` : `Mega ${pokemonName}`;
      const formIdSuffix = variantSuffix ? `-mega-${slugify(variantSuffix)}` : "-mega";

      const typeCellMatch = /<td class="cen">([\s\S]*?)<\/td>\s*<\/tr>/.exec(section);
      const types = [...(typeCellMatch?.[1] ?? "").matchAll(/pokedex-sm\/([a-z]+)\.shtml/gi)].map((m) =>
        m[1]!.toLowerCase(),
      );

      const abilitiesMatch = /class="fooleft"[^>]*><b>Abilities<\/b>:(.*?)<\/td>/s.exec(section);
      const abilities = [
        ...(abilitiesMatch?.[1] ?? "").matchAll(/<a href="\/abilitydex\/[^"]*"><b>([^<]+)<\/b><\/a>/g),
      ].map((m) => {
        const abilityName = m[1]!.trim();
        return { id: slugify(abilityName), name: abilityName };
      });

      const baseStats = parseBaseStatsBlock(section);
      if (!baseStats || types.length === 0 || abilities.length === 0) {
        console.warn(
          `[warn] ${slug}: Mega section #${i + 1} (${heading}) present but stats/types/abilities incomplete - skipping that variant`,
        );
        return null;
      }

      return { name, formIdSuffix, types, abilities, baseStats };
    })
    .filter((mega): mega is ScrapedMega => mega !== null);
}

function sliceSection(html: string, startMarker: string, endMarker: string | null): string {
  const start = html.indexOf(startMarker);
  if (start === -1) return "";
  const rest = html.slice(start);
  if (!endMarker) return rest;
  const end = rest.indexOf(endMarker);
  return end === -1 ? rest : rest.slice(0, end);
}

function parsePokemonHtml(html: string, slug: string, sourceUrl: string): ScrapedPokemon | null {
  const generalSection = sliceSection(html, '<a name="general">', '<a name="location">');

  const nameMatch = /<td class="fooevo">Name<\/td>[\s\S]*?<td class="fooinfo">([^<]+)<\/td>/.exec(generalSection);
  const name = nameMatch?.[1]?.trim();
  if (!name) {
    console.warn(`[skip] ${slug}: could not find species name - page structure may have changed`);
    return null;
  }

  const dexMatch = /<b>National<\/b>:\s*<\/td>\s*<td>#(\d+)<\/td>/.exec(generalSection);
  const dexNumber = dexMatch?.[1] ? Number.parseInt(dexMatch[1], 10) : 0;

  // The Type table cell (the one right after Name/Other Names/No./Gender
  // Ratio) has two possible layouts: a single-form species puts its type
  // image(s) directly in the cell (e.g. Heatran: Fire + Steel), while a
  // multi-form species (regional variant, breed, etc. - confirmed for
  // Persian, Tauros, Arcanine, Decidueye, Slowbro and more) nests a
  // row-per-form table inside it instead, with the base/default form
  // always listed first. Relying on `class="typeimg"` to tell these
  // apart turned out unreliable - Serebii applies it inconsistently
  // within multi-form tables (e.g. Arcanine's Fire-type image lacks it
  // while its Hisuian Rock-type image has it, which would silently pick
  // the wrong single type). Scoping to the first complete `<td
  // class="cen">...</td></tr>` instead sidesteps that: for the simple
  // case this is the whole cell; for the nested-table case the
  // non-greedy match stops at the first row's own `</td></tr>` before
  // reaching any later form's row, isolating exactly the base form either
  // way - verified directly against all cases named above.
  const typeCellMatch = /<td class="cen">([\s\S]*?)<\/td>\s*<\/tr>/.exec(generalSection);
  const types = [...(typeCellMatch?.[1] ?? "").matchAll(/alt="([A-Za-z]+)-type"/gi)].map((m) =>
    m[1]!.toLowerCase(),
  );

  const abilitiesMatch = /class="fooleft"[^>]*><b>Abilities<\/b>:(.*?)<\/td>/s.exec(html);
  // Same regional/alt-form contamination as the types fallback above, and
  // widespread (15+ species in a full-dex scrape, not just Persian):
  // multi-form species' single Abilities line concatenates every form's
  // abilities, e.g. Persian: "Limber - Technician - Unnerve <i></i>
  // (Persian) - Fur Coat - Technician - Rattled (Alola Form)", or
  // Lycanroc (3 forms): "Keen Eye - Sand Rush - Steadfast <i></i> (Midday
  // Form) - Keen Eye - Vital Spirit - No Guard <i></i> (Midnight Form) -
  // Tough Claws (Dusk Form)". The parenthetical label is inconsistent
  // (sometimes the species' own name, sometimes a form name even for the
  // first/base group), but every group - including the last - reliably
  // ends with a literal "<i></i>" tag except when there's only one group.
  // Truncate at the first "<i></i>" so only the first (base) form's
  // abilities are kept; species with just one form never contain this tag
  // at all (confirmed directly), so they're returned unchanged.
  const firstFormBoundary = abilitiesMatch?.[1]?.indexOf("<i></i>") ?? -1;
  const baseFormAbilitiesText = abilitiesMatch?.[1]
    ? firstFormBoundary === -1
      ? abilitiesMatch[1]
      : abilitiesMatch[1].slice(0, firstFormBoundary)
    : "";
  const abilities = [...baseFormAbilitiesText.matchAll(/<a href="\/abilitydex\/[^"]*"><b>([^<]+)<\/b><\/a>/g)].map(
    (m) => {
      const abilityName = m[1]!.trim();
      return { id: slugify(abilityName), name: abilityName };
    },
  );

  // Floette's page (and possibly others with a cosmetic-variant sprite,
  // e.g. an "Eternal"-style flower form) has no `<a name="stats">` anchor
  // at all - its one real base-stats table sits directly between
  // "general" and "mega" instead, confirmed by direct fetch. Fall back to
  // that range so a species' own stats aren't confused with its Mega's
  // (which appears later in the same page, after the "mega" anchor).
  const hasStatsAnchor = html.includes('<a name="stats">');
  const statsSection = hasStatsAnchor
    ? sliceSection(html, '<a name="stats">', null)
    : sliceSection(html, '<a name="general">', '<a name="mega">');
  const parsedBaseStats = parseBaseStatsBlock(statsSection);
  if (!parsedBaseStats) {
    console.warn(`[warn] ${slug}: base stats parse failed - review output closely`);
  }
  const baseStats = parsedBaseStats ?? {
    hp: 0,
    attack: 0,
    defense: 0,
    specialAttack: 0,
    specialDefense: 0,
    speed: 0,
  };

  // Same fallback as the stats section above - these pages have no
  // "standardlevel" anchor either, with the move table instead directly
  // under "attacks" (titled for the cosmetic variant, but mechanically
  // the species' normal movepool - confirmed by direct fetch).
  const hasStandardLevelAnchor = html.includes('<a name="standardlevel">');
  const movesSection = hasStandardLevelAnchor
    ? sliceSection(html, '<a name="standardlevel">', '<a name="stats"')
    : sliceSection(html, '<a name="attacks">', '<a name="mega">');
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

  const megas = parseMegaSections(html, slug, name);

  return {
    slug,
    sourceUrl,
    name,
    pokemonId: slugify(name),
    dexNumber,
    types,
    abilities,
    baseStats,
    moves,
    megas,
  };
}

async function scrapePokemon(slug: string): Promise<ScrapedPokemon | null> {
  const sourceUrl = `https://www.serebii.net/pokedex-champions/${slug}/`;
  const response = await fetch(sourceUrl, { headers: { "User-Agent": USER_AGENT } });
  if (!response.ok) {
    console.warn(`[skip] ${slug}: HTTP ${response.status} (likely not legal in this regulation, or wrong slug)`);
    return null;
  }
  const html = await response.text();
  return parsePokemonHtml(html, slug, sourceUrl);
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const results: ScrapedPokemon[] = [];

  for (const slug of POKEMON_SLUGS) {
    console.log(`Fetching ${slug}...`);
    try {
      const result = await scrapePokemon(slug);
      if (result) results.push(result);
    } catch (error) {
      console.error(`[error] ${slug}:`, error);
    }
    await sleep(REQUEST_DELAY_MS);
  }

  const outputPath = join(OUTPUT_DIR, "scraped-batch.json");
  await writeFile(outputPath, JSON.stringify(results, null, 2), "utf-8");
  const pokemonWithMega = results.filter((r) => r.megas.length > 0).length;
  const totalMegaForms = results.reduce((sum, r) => sum + r.megas.length, 0);
  console.log(`\nWrote ${results.length}/${POKEMON_SLUGS.length} species to ${outputPath}`);
  console.log(`${pokemonWithMega} species have a Mega form (${totalMegaForms} Mega form(s) total).`);
  console.log("Review this output by hand before merging anything into src/fixtures/.");
}

main();
