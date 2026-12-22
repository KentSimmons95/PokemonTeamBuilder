// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run merge:scraped-batch`
// AFTER reviewing scripts/output/scraped-batch.json by hand.
//
// This is the apply step of the dex pipeline's detect -> diff -> report ->
// apply workflow (scrapeChampionsDex.ts -> diffDexScrape.ts -> this file) -
// run `diff:dex-scrape` first and read scripts/output/dex-diff-report.md
// before running this, so a scrape-side regression or site change gets
// caught before it overwrites the committed fixtures.
//
// Reads the reviewed scrape output and regenerates
// src/fixtures/{pokemon,pokemonForms,abilities,moves,learnsets}.ts from
// it. This fully replaces those 5 files' content - every species in the
// scraped batch supersedes any previous hand-curated entry for it, since
// the scraped data is a verified superset (cross-checked against the
// previous 6 species' hand-curated learnsets before this script was
// written - see ARCHITECTURE.md).
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "scraped-batch.json");
const FIXTURES_DIR = join(__dirname, "..", "src", "fixtures");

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

function tsString(value: string): string {
  return JSON.stringify(value);
}

function tsStringArray(values: string[]): string {
  return `[${values.map(tsString).join(", ")}]`;
}

async function main() {
  const raw = await readFile(INPUT_PATH, "utf-8");
  const pokemonList: ScrapedPokemon[] = JSON.parse(raw);

  const movesById = new Map<string, ScrapedMove>();
  const abilitiesById = new Map<string, string>();
  for (const s of pokemonList) {
    for (const move of s.moves) {
      if (!movesById.has(move.id)) movesById.set(move.id, move);
    }
    for (const ability of s.abilities) {
      if (!abilitiesById.has(ability.id)) abilitiesById.set(ability.id, ability.name);
    }
    for (const mega of s.megas) {
      for (const ability of mega.abilities) {
        if (!abilitiesById.has(ability.id)) abilitiesById.set(ability.id, ability.name);
      }
    }
  }

  // --- provenanceSources.ts: add scrapedChampionsDexSource if missing ---
  const provenancePath = join(FIXTURES_DIR, "provenanceSources.ts");
  let provenanceContent = await readFile(provenancePath, "utf-8");
  if (!provenanceContent.includes("scrapedChampionsDexSource")) {
    provenanceContent = provenanceContent.replace(
      "export function unverifiedBaseStatsSource(",
      `/**
 * Species/form/move/ability/learnset data scraped directly from
 * Serebii's Champions-specific Pokedex page this session (see
 * packages/data/scripts/scrapeChampionsDex.ts), covering that species'
 * full listed types, abilities, base stats, and Standard Moves at
 * retrieval time. Single-source (Serebii only) - not cross-corroborated
 * against a second independent site. Reviewed by hand (spot-checked
 * against known facts, cross-checked against this project's earlier
 * manually-researched learnsets for 6 species, all consistent) before
 * being merged via scripts/mergeScrapedBatch.ts.
 */
export function scrapedChampionsDexSource(sourceUrl: string): SourceProvenance {
  return {
    sourceUrl,
    retrievedAt: RETRIEVED_AT,
    effectiveVersion: "Regulation M-D",
    verified: true,
    notes:
      "Directly scraped from Serebii's Champions-specific Pokedex page this session. " +
      "Single-source only, not cross-corroborated against a second independent site.",
  };
}

export function unverifiedBaseStatsSource(`,
    );
    await writeFile(provenancePath, provenanceContent, "utf-8");
  }

  // --- pokemon.ts ---
  const pokemonLines = pokemonList
    .map(
      (s) =>
        `  {\n` +
        `    id: ${tsString(s.pokemonId)},\n` +
        `    name: ${tsString(s.name)},\n` +
        `    dexNumber: ${s.dexNumber},\n` +
        `    provenance: scrapedChampionsDexSource(${tsString(s.sourceUrl)}),\n` +
        `  },`,
    )
    .join("\n");
  const pokemonContent =
    `import type { Pokemon } from "@pokemon-champions/schemas";\n` +
    `import { scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// Scraped from Serebii's Champions dex - see scripts/scrapeChampionsDex.ts and\n` +
    `// scripts/mergeScrapedBatch.ts. Regulation M-D legal Pokemon only (Serebii does\n` +
    `// not serve pages for banned Pokemon - see ARCHITECTURE.md).\n` +
    `export const POKEMON_FIXTURE: Pokemon[] = [\n${pokemonLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "pokemon.ts"), pokemonContent, "utf-8");

  // --- pokemonForms.ts ---
  const formLines = pokemonList
    .flatMap((s) => {
      const baseFormId = `${s.pokemonId}-base`;
      const abilityIds = [...new Set(s.abilities.map((a) => a.id))];
      const baseLine =
        `  {\n` +
        `    id: ${tsString(baseFormId)},\n` +
        `    pokemonId: ${tsString(s.pokemonId)},\n` +
        `    name: ${tsString(s.name)},\n` +
        `    isMega: false,\n` +
        `    baseFormId: null,\n` +
        `    types: ${tsStringArray(s.types)} as PokemonForm["types"],\n` +
        `    baseStats: ${JSON.stringify(s.baseStats)},\n` +
        `    abilityIds: ${tsStringArray(abilityIds)},\n` +
        `    provenance: scrapedChampionsDexSource(${tsString(s.sourceUrl)}),\n` +
        `  },`;
      const megaLines = s.megas.map((mega) => {
        const megaAbilityIds = [...new Set(mega.abilities.map((a) => a.id))];
        return (
          `  {\n` +
          `    id: ${tsString(`${s.pokemonId}${mega.formIdSuffix}`)},\n` +
          `    pokemonId: ${tsString(s.pokemonId)},\n` +
          `    name: ${tsString(mega.name)},\n` +
          `    isMega: true,\n` +
          `    baseFormId: ${tsString(baseFormId)},\n` +
          `    types: ${tsStringArray(mega.types)} as PokemonForm["types"],\n` +
          `    baseStats: ${JSON.stringify(mega.baseStats)},\n` +
          `    abilityIds: ${tsStringArray(megaAbilityIds)},\n` +
          `    provenance: scrapedChampionsDexSource(${tsString(s.sourceUrl)}),\n` +
          `  },`
        );
      });
      return [baseLine, ...megaLines];
    })
    .join("\n");
  const formsContent =
    `import type { PokemonForm } from "@pokemon-champions/schemas";\n` +
    `import { scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// Scraped from Serebii's Champions dex. Base forms plus, for species that\n` +
    `// have one, their Mega form(s) - a species can have more than one (Raichu\n` +
    `// X/Y, Charizard X/Y, Garchomp/Garchomp Z, Absol/Absol Z, ...), each its own\n` +
    `// entry with the same pokemonId and baseFormId pointing at that species'\n` +
    `// "-base" form. See ARCHITECTURE.md for what was checked when this was added.\n` +
    `export const POKEMON_FORM_FIXTURE: PokemonForm[] = [\n${formLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "pokemonForms.ts"), formsContent, "utf-8");

  // --- abilities.ts ---
  // This regenerates the whole file from the scrape, which would otherwise
  // silently wipe out the AbilityEffect data modeled by hand (see
  // ARCHITECTURE.md's ability-effects milestone) - every scraped ability
  // only has a name, not a mechanic. Re-apply the known effects here so a
  // full-dex re-scrape doesn't regress them.
  // levitate/flash-fire use the original ABILITY_EFFECT_SOURCE (the first
  // two modeled, see ARCHITECTURE.md); the other 14 (absorb/redirect
  // immunity family, Dry Skin, flat-resistance abilities, Filter/Solid
  // Rock) use ABILITY_EFFECT_SOURCE_EXTENDED, added in the same session
  // that extended AbilityEffectSchema beyond "type-immunity".
  const KNOWN_ABILITY_EFFECTS: Record<string, { effects: string; provenance: string }> = {
    levitate: { effects: `[{ kind: "type-immunity", type: "ground" }]`, provenance: "ABILITY_EFFECT_SOURCE" },
    "flash-fire": { effects: `[{ kind: "type-immunity", type: "fire" }]`, provenance: "ABILITY_EFFECT_SOURCE" },
    "volt-absorb": {
      effects: `[{ kind: "type-immunity", type: "electric" }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "water-absorb": {
      effects: `[{ kind: "type-immunity", type: "water" }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "storm-drain": {
      effects: `[{ kind: "type-immunity", type: "water" }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "lightning-rod": {
      effects: `[{ kind: "type-immunity", type: "electric" }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "sap-sipper": {
      effects: `[{ kind: "type-immunity", type: "grass" }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "earth-eater": {
      effects: `[{ kind: "type-immunity", type: "ground" }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "motor-drive": {
      effects: `[{ kind: "type-immunity", type: "electric" }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "dry-skin": {
      effects:
        `[{ kind: "type-immunity", type: "water" }, ` +
        `{ kind: "type-weakness-multiplier", type: "fire", multiplier: 1.25 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    heatproof: {
      effects: `[{ kind: "type-resistance", type: "fire", multiplier: 0.5 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "thick-fat": {
      effects:
        `[{ kind: "type-resistance", type: "fire", multiplier: 0.5 }, ` +
        `{ kind: "type-resistance", type: "ice", multiplier: 0.5 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "water-bubble": {
      effects: `[{ kind: "type-resistance", type: "fire", multiplier: 0.5 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "purifying-salt": {
      effects: `[{ kind: "type-resistance", type: "ghost", multiplier: 0.5 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    filter: {
      effects: `[{ kind: "resist-super-effective", multiplier: 0.75 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    "solid-rock": {
      effects: `[{ kind: "resist-super-effective", multiplier: 0.75 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_EXTENDED",
    },
    scrappy: {
      effects: `[{ kind: "ignore-type-immunity", attackingTypes: ["normal", "fighting"] }]`,
      provenance: "ABILITY_EFFECT_SOURCE_ATTACKER",
    },
    "sand-force": {
      effects:
        `[{ kind: "weather-move-power-boost", weather: "sand", ` +
        `moveTypes: ["ground", "rock", "steel"], multiplier: 1.3 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_ATTACKER",
    },
    drought: { effects: `[{ kind: "auto-weather", weather: "sun" }]`, provenance: "ABILITY_EFFECT_SOURCE_MEGA" },
    drizzle: { effects: `[{ kind: "auto-weather", weather: "rain" }]`, provenance: "ABILITY_EFFECT_SOURCE_MEGA" },
    "sand-stream": { effects: `[{ kind: "auto-weather", weather: "sand" }]`, provenance: "ABILITY_EFFECT_SOURCE_MEGA" },
    "snow-warning": { effects: `[{ kind: "auto-weather", weather: "snow" }]`, provenance: "ABILITY_EFFECT_SOURCE_MEGA" },
    "huge-power": {
      effects: `[{ kind: "stat-multiplier", stat: "attack", multiplier: 2 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_MEGA",
    },
    "pure-power": {
      effects: `[{ kind: "stat-multiplier", stat: "attack", multiplier: 2 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_MEGA",
    },
    "tough-claws": {
      effects: `[{ kind: "contact-move-power-boost", multiplier: 1.3 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_MEGA",
    },
    aerilate: {
      effects: `[{ kind: "normal-type-override", toType: "flying", multiplier: 1.2 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_MEGA",
    },
    pixilate: {
      effects: `[{ kind: "normal-type-override", toType: "fairy", multiplier: 1.2 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_MEGA",
    },
    refrigerate: {
      effects: `[{ kind: "normal-type-override", toType: "ice", multiplier: 1.2 }]`,
      provenance: "ABILITY_EFFECT_SOURCE_MEGA",
    },
    guts: {
      effects:
        `[{ kind: "status-stat-boost", stat: "attack", multiplier: 1.5 }, ` +
        `{ kind: "ignore-burn-attack-drop" }]`,
      provenance: "ABILITY_EFFECT_SOURCE_GUTS",
    },
  };
  const abilityLines = [...abilitiesById.entries()]
    .map(([id, name]) => {
      const known = KNOWN_ABILITY_EFFECTS[id];
      const effects = known?.effects ?? "[]";
      const provenance = known?.provenance ?? "SCRAPE_SOURCE";
      return `  { id: ${tsString(id)}, name: ${tsString(name)}, effects: ${effects}, provenance: ${provenance} },`;
    })
    .join("\n");
  const abilitiesContent =
    `import type { Ability } from "@pokemon-champions/schemas";\n` +
    `import {\n` +
    `  ABILITY_EFFECT_SOURCE,\n` +
    `  ABILITY_EFFECT_SOURCE_ATTACKER,\n` +
    `  ABILITY_EFFECT_SOURCE_EXTENDED,\n` +
    `  ABILITY_EFFECT_SOURCE_GUTS,\n` +
    `  ABILITY_EFFECT_SOURCE_MEGA,\n` +
    `  scrapedChampionsDexSource,\n` +
    `} from "./provenanceSources.js";\n\n` +
    `// Union of every ability referenced by POKEMON_FORM_FIXTURE, scraped from\n` +
    `// Serebii's Champions dex alongside the species that carry them. effects is\n` +
    `// [] (not modeled) for everything except the 29 abilities with a modeled\n` +
    `// mechanic (16 type-chart-relevant defensive ones, Scrappy/Sand Force's\n` +
    `// attacker-side ones, 11 more Mega-ability/auto-weather ones, and Guts'\n` +
    `// status-dependent Attack boost/burn exception) - see ARCHITECTURE.md's\n` +
    `// ability-effects milestones; KNOWN_ABILITY_EFFECTS in\n` +
    `// scripts/mergeScrapedBatch.ts re-applies all 29 across re-scrapes.\n` +
    `const SCRAPE_SOURCE = scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/");\n\n` +
    `export const ABILITY_FIXTURE: Ability[] = [\n${abilityLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "abilities.ts"), abilitiesContent, "utf-8");

  // --- moves.ts ---
  // NOTE: this doesn't set effectText or makesContact - those are both
  // separate post-steps (merge:scraped-moves, add:move-contact-flag) that
  // MUST be rerun after this script, or every move loses both fields.
  const moveLines = [...movesById.values()]
    .map(
      (m) =>
        `  { id: ${tsString(m.id)}, name: ${tsString(m.name)}, type: ${tsString(m.type)}, category: ${tsString(
          m.category,
        )}, power: ${m.power === null ? "null" : m.power}, accuracy: ${
          m.accuracy === null ? "null" : m.accuracy
        }, pp: ${m.pp}, provenance: SCRAPE_SOURCE },`,
    )
    .join("\n");
  const movesContent =
    `import type { Move } from "@pokemon-champions/schemas";\n` +
    `import { scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// Union of every move referenced by LEARNSET_FIXTURE, scraped from Serebii's\n` +
    `// Champions dex - including PP, which this session discovered differs from\n` +
    `// mainline-game values for several moves (e.g. Protect is 8 PP, not 10;\n` +
    `// Earthquake/Earth Power/Flash Cannon are 12, not 10) - Champions appears to\n` +
    `// have reworked the PP pool system the same way it reworked EVs/Natures.\n` +
    `// Type/power/accuracy/category matched mainline exactly wherever checked.\n` +
    `// effectText and makesContact are missing here on purpose - see\n` +
    `// merge:scraped-moves and add:move-contact-flag, both of which MUST be\n` +
    `// rerun after this script to restore them.\n` +
    `const SCRAPE_SOURCE = scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/");\n\n` +
    `export const MOVE_FIXTURE: Move[] = [\n${moveLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "moves.ts"), movesContent, "utf-8");

  // --- learnsets.ts ---
  // Mega forms get the same moveIds as their base form (keyed under the
  // Mega form's own id) - Mega Evolution happens mid-battle from whatever
  // moves the Pokemon already knows, it doesn't grant or remove any, so
  // there is no separate "Mega movepool" to scrape.
  const learnsetLines = pokemonList
    .flatMap((s) => {
      const baseLine =
        `  {\n` +
        `    formId: ${tsString(`${s.pokemonId}-base`)},\n` +
        `    moveIds: ${tsStringArray(s.moves.map((m) => m.id))},\n` +
        `    provenance: scrapedChampionsDexSource(${tsString(s.sourceUrl)}),\n` +
        `  },`;
      const megaLines = s.megas.map(
        (mega) =>
          `  {\n` +
          `    formId: ${tsString(`${s.pokemonId}${mega.formIdSuffix}`)},\n` +
          `    moveIds: ${tsStringArray(s.moves.map((m) => m.id))},\n` +
          `    provenance: scrapedChampionsDexSource(${tsString(s.sourceUrl)}),\n` +
          `  },`,
      );
      return [baseLine, ...megaLines];
    })
    .join("\n");
  const learnsetsContent =
    `import type { Learnset } from "@pokemon-champions/schemas";\n` +
    `import { scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// One record per seeded form (base and Mega), scraped directly from\n` +
    `// Serebii's Champions dex "Standard Moves" table - the species' full listed\n` +
    `// learnset at retrieval time, not a hand-picked subset. Mega forms reuse\n` +
    `// their base form's moveIds (see mergeScrapedBatch.ts). Still possibly\n` +
    `// non-exhaustive: Serebii's separate "Egg Moves" sub-pages were not scraped.\n` +
    `export const LEARNSET_FIXTURE: Learnset[] = [\n${learnsetLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "learnsets.ts"), learnsetsContent, "utf-8");

  console.log(`Regenerated fixtures from ${pokemonList.length} Pokemon:`);
  console.log(`  ${movesById.size} unique moves`);
  console.log(`  ${abilitiesById.size} unique abilities`);
}

main();
