// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run merge:scraped-items`
// AFTER reviewing scripts/output/scraped-items.json by hand.
//
// Regenerates src/fixtures/items.ts from the reviewed scrape output. Fully
// replaces that file's content, same reasoning as mergeScrapedBatch.ts: the
// scraped data (173 items: 64 hold + 81 Mega Stone + 28 Berry, Miscellaneous
// Items excluded as not battle-usable) is a verified superset of the 80
// hand/search-curated items this project seeded previously.
//
// This is the apply step of the items pipeline's detect -> diff -> report
// -> apply workflow (scrapeChampionsItems.ts -> diffItemsScrape.ts -> this
// file) - run `diff:items-scrape` first and read scripts/output/items-diff-
// report.md before running this.
//
// Mega Stone -> PokemonForm linkage is resolved from the effect text itself
// ("A held item that allows X to Mega Evolve[ into Mega Y]."), matched
// against the EXISTING pokemon.ts/pokemonForms.ts fixtures by exact display
// name - not re-derived or guessed. This is what newly resolves the 5
// previously-ambiguous two-Mega-variant species (Absol, Charizard, Garchomp,
// Lucario, Raichu - see ARCHITECTURE.md §18): their effect text explicitly
// names the target variant ("Mega Absol Z", "Mega Raichu X", ...), which the
// old hand-curated fixture had no way to tell apart and so left unseeded.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { POKEMON_FORM_FIXTURE } from "../src/fixtures/pokemonForms.js";
import { POKEMON_FIXTURE } from "../src/fixtures/pokemon.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "scraped-items.json");
const FIXTURES_DIR = join(__dirname, "..", "src", "fixtures");

interface ScrapedItem {
  name: string;
  effectText: string;
  section: "hold" | "megaStone" | "berry";
}

// Heatranite/Latiasite/Latiosite/Tatsugirinite are real, previously-verified
// Mega Stones (confirmed via search corroboration in an earlier session, not
// from this page - see ARCHITECTURE.md §7/§18) that still aren't listed on
// Serebii's items page as of this scrape (2026-12-08) - re-checked directly,
// not assumed. A full replace of items.ts would otherwise silently drop
// them. Their effect text isn't independently observed (it's not on the
// page to observe) - it's the exact boilerplate phrasing every other
// single-variant Mega Stone on the page uses, applied by inference from
// that 100%-consistent pattern rather than invented from nothing, and
// flagged as such in SUPPLEMENTAL_SOURCE's notes rather than passed off as
// directly verified.
const MANUAL_SUPPLEMENT: ScrapedItem[] = [
  { name: "Heatranite", effectText: "A held item that allows Heatran to Mega Evolve.", section: "megaStone" },
  { name: "Latiasite", effectText: "A held item that allows Latias to Mega Evolve.", section: "megaStone" },
  { name: "Latiosite", effectText: "A held item that allows Latios to Mega Evolve.", section: "megaStone" },
  {
    name: "Tatsugirinite",
    effectText: "A held item that allows Tatsugiri to Mega Evolve.",
    section: "megaStone",
  },
];

function tsString(value: string): string {
  return JSON.stringify(value);
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const MEGA_EFFECT_REGEX = /allows ([A-Za-z][A-Za-z' .-]*?) to Mega Evolve(?: into (Mega [A-Za-z][A-Za-z' .-]*?))?\./;

// Floettite's effect text names "Eternal Flower Floette" - a real, well-known
// cosmetic/lore variant name for the same species (no separate dex entry,
// mechanically identical to Floette) rather than a typo or a species this
// project is missing. One explicit, documented exception, not a guess.
const POKEMON_NAME_ALIASES: Record<string, string> = {
  "Eternal Flower Floette": "Floette",
};

function resolveMegaFormId(item: ScrapedItem): string {
  const match = item.effectText.match(MEGA_EFFECT_REGEX);
  if (!match) {
    throw new Error(`Mega Stone "${item.name}" effect text didn't match the expected pattern: "${item.effectText}"`);
  }
  const [, rawPokemonName, explicitMegaName] = match;
  const pokemonName = POKEMON_NAME_ALIASES[rawPokemonName] ?? rawPokemonName;

  if (explicitMegaName) {
    const form = POKEMON_FORM_FIXTURE.find((f) => f.name === explicitMegaName);
    if (!form) {
      throw new Error(`"${item.name}" names "${explicitMegaName}", but no PokemonForm has that exact name`);
    }
    return form.id;
  }

  const pokemon = POKEMON_FIXTURE.find((s) => s.name === pokemonName);
  if (!pokemon) throw new Error(`"${item.name}" names Pokemon "${pokemonName}", not found in POKEMON_FIXTURE`);
  const megaForms = POKEMON_FORM_FIXTURE.filter((f) => f.pokemonId === pokemon.id && f.isMega);
  if (megaForms.length !== 1) {
    throw new Error(
      `"${item.name}" has no explicit variant name, but ${pokemon.name} has ${megaForms.length} Mega forms ` +
        `(expected exactly 1 for implicit resolution to be unambiguous)`,
    );
  }
  return megaForms[0].id;
}

async function main() {
  const raw = await readFile(INPUT_PATH, "utf-8");
  const { sourceUrl, items: scraped } = JSON.parse(raw) as { sourceUrl: string; items: ScrapedItem[] };
  const items = [...scraped, ...MANUAL_SUPPLEMENT];

  const seenIds = new Set<string>();
  const lines = items.map((item) => {
    const id = slugify(item.name);
    if (seenIds.has(id)) throw new Error(`Duplicate item id "${id}" (from "${item.name}")`);
    seenIds.add(id);

    const isMegaStone = item.section === "megaStone";
    const isBerry = item.section === "berry";
    const megaFormId = isMegaStone ? resolveMegaFormId(item) : null;
    const isSupplemental = MANUAL_SUPPLEMENT.includes(item);

    return (
      `  {\n` +
      `    id: ${tsString(id)},\n` +
      `    name: ${tsString(item.name)},\n` +
      `    effectText: ${tsString(item.effectText)},\n` +
      `    isMegaStone: ${isMegaStone},\n` +
      `    isBerry: ${isBerry},\n` +
      `    megaFormId: ${megaFormId ? tsString(megaFormId) : "null"},\n` +
      `    provenance: ${isSupplemental ? "SUPPLEMENTAL_SOURCE" : "ITEMS_SOURCE"},\n` +
      `  },`
    );
  });

  const content =
    `import type { Item } from "@pokemon-champions/schemas";\n` +
    `import type { SourceProvenance } from "@pokemon-champions/schemas";\n\n` +
    `// Scraped from Serebii's single Champions items page (Hold Items + Mega\n` +
    `// Stone + Berries sections - Miscellaneous Items excluded, nothing in it has\n` +
    `// an in-battle held-item effect). See scrapeChampionsItems.ts/\n` +
    `// mergeScrapedItems.ts. Mega Stone -> PokemonForm linkage (megaFormId) is\n` +
    `// parsed from each stone's own effect text, not guessed - this is what\n` +
    `// resolved the 5 previously-ambiguous two-Mega-variant species (Absol,\n` +
    `// Charizard, Garchomp, Lucario, Raichu; see ARCHITECTURE.md §18/§22).\n` +
    `const ITEMS_SOURCE: SourceProvenance = {\n` +
    `  sourceUrl: ${tsString(sourceUrl)},\n` +
    `  retrievedAt: "2026-12-08",\n` +
    `  effectiveVersion: "Regulation M-D",\n` +
    `  verified: true,\n` +
    `  notes:\n` +
    `    "Directly scraped from Serebii's Champions items page this session. " +\n` +
    `    "Single-source only, not cross-corroborated against a second independent site.",\n` +
    `};\n\n` +
    `// Heatranite/Latiasite/Latiosite/Tatsugirinite: real Mega Stones confirmed via\n` +
    `// search corroboration in an earlier session (ARCHITECTURE.md §7/§18), still not\n` +
    `// on the items page as of this scrape (re-checked directly, not assumed). Effect\n` +
    `// text is inferred from this item type's otherwise 100%-consistent boilerplate\n` +
    `// phrasing ("A held item that allows X to Mega Evolve."), not independently\n` +
    `// observed for these four specifically - flagged here rather than passed off as\n` +
    `// directly verified.\n` +
    `const SUPPLEMENTAL_SOURCE: SourceProvenance = {\n` +
    `  sourceUrl: ${tsString(sourceUrl)},\n` +
    `  retrievedAt: "2026-12-08",\n` +
    `  effectiveVersion: "Regulation M-D",\n` +
    `  verified: false,\n` +
    `  notes:\n` +
    `    "Stone name/species pairing confirmed via search corroboration, not this items " +\n` +
    `    "page (confirmed absent from it as of this scrape). Effect text inferred from " +\n` +
    `    "the page's own consistent phrasing pattern for single-variant Mega Stones, not " +\n` +
    `    "independently observed for these four.",\n` +
    `};\n\n` +
    `export const ITEM_FIXTURE: Item[] = [\n${lines.join("\n")}\n];\n`;

  await writeFile(join(FIXTURES_DIR, "items.ts"), content, "utf-8");

  const megaStoneCount = items.filter((i) => i.section === "megaStone").length;
  console.log(`Regenerated items.ts: ${items.length} items total (${MANUAL_SUPPLEMENT.length} supplemental)`);
  console.log(`  ${items.filter((i) => i.section === "hold").length} hold items`);
  console.log(`  ${megaStoneCount} Mega Stones (all resolved to a megaFormId)`);
  console.log(`  ${items.filter((i) => i.section === "berry").length} berries`);
}

main();
