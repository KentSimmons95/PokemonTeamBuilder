// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run merge:scraped-batch`
// AFTER reviewing scripts/output/scraped-batch.json by hand.
//
// Reads the reviewed scrape output and regenerates
// src/fixtures/{species,pokemonForms,abilities,moves,learnsets}.ts from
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

function tsString(value: string): string {
  return JSON.stringify(value);
}

function tsStringArray(values: string[]): string {
  return `[${values.map(tsString).join(", ")}]`;
}

async function main() {
  const raw = await readFile(INPUT_PATH, "utf-8");
  const species: ScrapedSpecies[] = JSON.parse(raw);

  const movesById = new Map<string, ScrapedMove>();
  const abilitiesById = new Map<string, string>();
  for (const s of species) {
    for (const move of s.moves) {
      if (!movesById.has(move.id)) movesById.set(move.id, move);
    }
    for (const ability of s.abilities) {
      if (!abilitiesById.has(ability.id)) abilitiesById.set(ability.id, ability.name);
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

  // --- species.ts ---
  const speciesLines = species
    .map(
      (s) =>
        `  {\n` +
        `    id: ${tsString(s.speciesId)},\n` +
        `    name: ${tsString(s.name)},\n` +
        `    dexNumber: ${s.dexNumber},\n` +
        `    provenance: scrapedChampionsDexSource(${tsString(s.sourceUrl)}),\n` +
        `  },`,
    )
    .join("\n");
  const speciesContent =
    `import type { Species } from "@pokemon-champions/schemas";\n` +
    `import { scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// Scraped from Serebii's Champions dex - see scripts/scrapeChampionsDex.ts and\n` +
    `// scripts/mergeScrapedBatch.ts. Regulation M-D legal species only (Serebii does\n` +
    `// not serve pages for banned species - see ARCHITECTURE.md).\n` +
    `export const SPECIES_FIXTURE: Species[] = [\n${speciesLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "species.ts"), speciesContent, "utf-8");

  // --- pokemonForms.ts ---
  const formLines = species
    .map((s) => {
      const abilityIds = [...new Set(s.abilities.map((a) => a.id))];
      return (
        `  {\n` +
        `    id: ${tsString(`${s.speciesId}-base`)},\n` +
        `    speciesId: ${tsString(s.speciesId)},\n` +
        `    name: ${tsString(s.name)},\n` +
        `    isMega: false,\n` +
        `    baseFormId: null,\n` +
        `    types: ${tsStringArray(s.types)} as PokemonForm["types"],\n` +
        `    baseStats: ${JSON.stringify(s.baseStats)},\n` +
        `    abilityIds: ${tsStringArray(abilityIds)},\n` +
        `    provenance: scrapedChampionsDexSource(${tsString(s.sourceUrl)}),\n` +
        `  },`
      );
    })
    .join("\n");
  const formsContent =
    `import type { PokemonForm } from "@pokemon-champions/schemas";\n` +
    `import { scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// Base forms only - Mega forms are deliberately not seeded yet (see\n` +
    `// ARCHITECTURE.md). Scraped from Serebii's Champions dex.\n` +
    `export const POKEMON_FORM_FIXTURE: PokemonForm[] = [\n${formLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "pokemonForms.ts"), formsContent, "utf-8");

  // --- abilities.ts ---
  // This regenerates the whole file from the scrape, which would otherwise
  // silently wipe out the AbilityEffect data modeled by hand (see
  // ARCHITECTURE.md's ability-effects milestone) - every scraped ability
  // only has a name, not a mechanic. Re-apply the known effects here so a
  // full-dex re-scrape doesn't regress them.
  const KNOWN_ABILITY_EFFECTS: Record<string, string> = {
    levitate: `[{ kind: "type-immunity", type: "ground" }]`,
    "flash-fire": `[{ kind: "type-immunity", type: "fire" }]`,
  };
  const abilityLines = [...abilitiesById.entries()]
    .map(([id, name]) => {
      const effects = KNOWN_ABILITY_EFFECTS[id];
      const provenance = effects ? "ABILITY_EFFECT_SOURCE" : "SCRAPE_SOURCE";
      return `  { id: ${tsString(id)}, name: ${tsString(name)}, effects: ${effects ?? "[]"}, provenance: ${provenance} },`;
    })
    .join("\n");
  const abilitiesContent =
    `import type { Ability } from "@pokemon-champions/schemas";\n` +
    `import { ABILITY_EFFECT_SOURCE, scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// Union of every ability referenced by POKEMON_FORM_FIXTURE, scraped from\n` +
    `// Serebii's Champions dex alongside the species that carry them. effects is\n` +
    `// [] (not modeled) for everything except levitate/flash-fire - see\n` +
    `// ARCHITECTURE.md's ability-effects milestone; KNOWN_ABILITY_EFFECTS in\n` +
    `// scripts/mergeScrapedBatch.ts re-applies those two across re-scrapes.\n` +
    `const SCRAPE_SOURCE = scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/");\n\n` +
    `export const ABILITY_FIXTURE: Ability[] = [\n${abilityLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "abilities.ts"), abilitiesContent, "utf-8");

  // --- moves.ts ---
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
    `const SCRAPE_SOURCE = scrapedChampionsDexSource("https://www.serebii.net/pokedex-champions/");\n\n` +
    `export const MOVE_FIXTURE: Move[] = [\n${moveLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "moves.ts"), movesContent, "utf-8");

  // --- learnsets.ts ---
  const learnsetLines = species
    .map(
      (s) =>
        `  {\n` +
        `    formId: ${tsString(`${s.speciesId}-base`)},\n` +
        `    moveIds: ${tsStringArray(s.moves.map((m) => m.id))},\n` +
        `    provenance: scrapedChampionsDexSource(${tsString(s.sourceUrl)}),\n` +
        `  },`,
    )
    .join("\n");
  const learnsetsContent =
    `import type { Learnset } from "@pokemon-champions/schemas";\n` +
    `import { scrapedChampionsDexSource } from "./provenanceSources.js";\n\n` +
    `// One record per seeded base form, scraped directly from Serebii's Champions\n` +
    `// dex "Standard Moves" table - the species' full listed learnset at retrieval\n` +
    `// time, not a hand-picked subset. Still possibly non-exhaustive: Serebii's\n` +
    `// separate "Egg Moves" sub-pages were not scraped this pass (see\n` +
    `// ARCHITECTURE.md backlog item for the full ~254-species run).\n` +
    `export const LEARNSET_FIXTURE: Learnset[] = [\n${learnsetLines}\n];\n`;
  await writeFile(join(FIXTURES_DIR, "learnsets.ts"), learnsetsContent, "utf-8");

  console.log(`Regenerated fixtures from ${species.length} species:`);
  console.log(`  ${movesById.size} unique moves`);
  console.log(`  ${abilitiesById.size} unique abilities`);
}

main();
