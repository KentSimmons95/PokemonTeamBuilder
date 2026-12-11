// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run diff:dex-scrape`.
//
// This is the diff+report step of the dex pipeline's detect -> diff ->
// report -> apply workflow (see ARCHITECTURE.md's data-pipeline-hardening
// entry):
//   detect  -> scrapeChampionsDex.ts   (writes scripts/output/scraped-batch.json)
//   diff    -> this file               (compares that output to committed fixtures)
//   report  -> this file               (prints + writes a human-readable summary)
//   apply   -> mergeScrapedBatch.ts    (only run after reviewing the report)
//
// Read-only: never touches src/fixtures or scripts/output/scraped-batch.json,
// only writes its own report file. `audit:dex-accuracy` chains detect -> this
// file and stops there - that chain IS the manually-triggered accuracy audit
// the spec asked for; there is no separate audit script to maintain.
//
// Comparison is content-only: provenance/retrievedAt timestamps are ignored
// on both sides (they always differ), as are AbilityEffect mechanics and
// Move.effectText/makesContact - all three are hand-modeled/hand-reapplied
// post-scrape (see mergeScrapedBatch.ts's KNOWN_ABILITY_EFFECTS and the
// separate merge:scraped-moves/add:move-contact-flag steps), not sourced
// from this scrape at all, so diffing them here would just report noise.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { BaseStats } from "@pokemon-champions/schemas";
import { POKEMON_FIXTURE } from "../src/fixtures/pokemon.js";
import { POKEMON_FORM_FIXTURE } from "../src/fixtures/pokemonForms.js";
import { ABILITY_FIXTURE } from "../src/fixtures/abilities.js";
import { MOVE_FIXTURE } from "../src/fixtures/moves.js";
import { LEARNSET_FIXTURE } from "../src/fixtures/learnsets.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "scraped-batch.json");
const REPORT_PATH = join(__dirname, "output", "dex-diff-report.md");

interface ScrapedMove {
  id: string;
  name: string;
  type: string;
  category: "physical" | "special" | "status";
  power: number | null;
  accuracy: number | null;
  pp: number;
}

interface ScrapedMega {
  name: string;
  formIdSuffix: string;
  types: string[];
  abilities: Array<{ id: string; name: string }>;
  baseStats: BaseStats;
}

interface ScrapedPokemon {
  slug: string;
  sourceUrl: string;
  name: string;
  pokemonId: string;
  dexNumber: number;
  types: string[];
  abilities: Array<{ id: string; name: string }>;
  baseStats: BaseStats;
  moves: ScrapedMove[];
  megas: ScrapedMega[];
}

function statDiffs(before: BaseStats, after: BaseStats): string[] {
  const keys = Object.keys(after) as Array<keyof BaseStats>;
  return keys.filter((k) => before[k] !== after[k]).map((k) => `${k} ${before[k]} -> ${after[k]}`);
}

function setDiff(before: string[], after: string[]): { added: string[]; removed: string[] } {
  const beforeSet = new Set(before);
  const afterSet = new Set(after);
  return {
    added: after.filter((x) => !beforeSet.has(x)),
    removed: before.filter((x) => !afterSet.has(x)),
  };
}

function describeMegaChange(fixtureSuffixes: Map<string, { types: string[]; baseStats: BaseStats; abilityIds: string[] }>, scraped: ScrapedMega[]): string[] {
  const lines: string[] = [];
  const scrapedBySuffix = new Map(scraped.map((m) => [m.formIdSuffix, m]));

  for (const [suffix, m] of scrapedBySuffix) {
    const existing = fixtureSuffixes.get(suffix);
    const scrapedAbilityIds = [...new Set(m.abilities.map((a) => a.id))];
    if (!existing) {
      lines.push(`  - new Mega form \`${suffix}\` (${m.name})`);
      continue;
    }
    const changes: string[] = [];
    if (JSON.stringify(existing.types) !== JSON.stringify(m.types)) {
      changes.push(`types ${existing.types.join("/")} -> ${m.types.join("/")}`);
    }
    changes.push(...statDiffs(existing.baseStats, m.baseStats));
    const abilityChanges = setDiff(existing.abilityIds, scrapedAbilityIds);
    if (abilityChanges.added.length) changes.push(`+ability ${abilityChanges.added.join(", ")}`);
    if (abilityChanges.removed.length) changes.push(`-ability ${abilityChanges.removed.join(", ")}`);
    if (changes.length) lines.push(`  - Mega form \`${suffix}\` (${m.name}): ${changes.join("; ")}`);
  }
  for (const suffix of fixtureSuffixes.keys()) {
    if (!scrapedBySuffix.has(suffix)) lines.push(`  - removed Mega form \`${suffix}\``);
  }
  return lines;
}

async function main() {
  const raw = await readFile(INPUT_PATH, "utf-8");
  const scrapedList: ScrapedPokemon[] = JSON.parse(raw);

  const pokemonById = new Map(POKEMON_FIXTURE.map((p) => [p.id, p]));
  const formsByPokemonId = new Map<string, { base: (typeof POKEMON_FORM_FIXTURE)[number] | undefined; megas: (typeof POKEMON_FORM_FIXTURE)[number][] }>();
  for (const form of POKEMON_FORM_FIXTURE) {
    const entry = formsByPokemonId.get(form.pokemonId) ?? { base: undefined, megas: [] };
    if (form.isMega) entry.megas.push(form);
    else entry.base = form;
    formsByPokemonId.set(form.pokemonId, entry);
  }
  const learnsetByFormId = new Map(LEARNSET_FIXTURE.map((l) => [l.formId, l]));
  const abilitiesById = new Map(ABILITY_FIXTURE.map((a) => [a.id, a]));
  const movesById = new Map(MOVE_FIXTURE.map((m) => [m.id, m]));

  const newSpecies: string[] = [];
  const removedSpecies: string[] = [];
  const changedSpecies: string[] = [];

  const scrapedPokemonIds = new Set(scrapedList.map((s) => s.pokemonId));

  for (const s of scrapedList) {
    const existingPokemon = pokemonById.get(s.pokemonId);
    const existingForms = formsByPokemonId.get(s.pokemonId);
    if (!existingPokemon || !existingForms?.base) {
      newSpecies.push(`${s.name} (${s.pokemonId}) - dex #${s.dexNumber}, ${s.types.join("/")}`);
      continue;
    }

    const lines: string[] = [];
    if (existingPokemon.dexNumber !== s.dexNumber) {
      lines.push(`  - dexNumber: ${existingPokemon.dexNumber} -> ${s.dexNumber}`);
    }
    const base = existingForms.base;
    if (JSON.stringify(base.types) !== JSON.stringify(s.types)) {
      lines.push(`  - types: ${base.types.join("/")} -> ${s.types.join("/")}`);
    }
    const statChanges = statDiffs(base.baseStats, s.baseStats);
    if (statChanges.length) lines.push(`  - baseStats: ${statChanges.join("; ")}`);

    const scrapedAbilityIds = [...new Set(s.abilities.map((a) => a.id))];
    const abilityDiff = setDiff(base.abilityIds, scrapedAbilityIds);
    if (abilityDiff.added.length) lines.push(`  - +ability ${abilityDiff.added.join(", ")}`);
    if (abilityDiff.removed.length) lines.push(`  - -ability ${abilityDiff.removed.join(", ")}`);

    const scrapedMoveIds = s.moves.map((m) => m.id);
    const existingLearnset = learnsetByFormId.get(base.id);
    const moveDiff = setDiff(existingLearnset?.moveIds ?? [], scrapedMoveIds);
    if (moveDiff.added.length) lines.push(`  - +move ${moveDiff.added.join(", ")}`);
    if (moveDiff.removed.length) lines.push(`  - -move ${moveDiff.removed.join(", ")}`);

    const fixtureMegaSuffixes = new Map(
      existingForms.megas.map((m) => [
        m.id.slice(s.pokemonId.length),
        { types: m.types as string[], baseStats: m.baseStats, abilityIds: m.abilityIds },
      ]),
    );
    lines.push(...describeMegaChange(fixtureMegaSuffixes, s.megas));

    if (lines.length) changedSpecies.push(`- **${s.name}** (${s.pokemonId})\n${lines.join("\n")}`);
  }

  for (const p of POKEMON_FIXTURE) {
    if (!scrapedPokemonIds.has(p.id)) removedSpecies.push(`${p.name} (${p.id})`);
  }

  // Moves: global union across the whole scraped batch vs MOVE_FIXTURE.
  const scrapedMovesById = new Map<string, ScrapedMove>();
  for (const s of scrapedList) {
    for (const m of s.moves) if (!scrapedMovesById.has(m.id)) scrapedMovesById.set(m.id, m);
  }
  const newMoves: string[] = [];
  const removedMoves: string[] = [];
  const changedMoves: string[] = [];
  for (const [id, m] of scrapedMovesById) {
    const existing = movesById.get(id);
    if (!existing) {
      newMoves.push(`${m.name} (${id}) - ${m.type}/${m.category}, power ${m.power ?? "-"}, pp ${m.pp}`);
      continue;
    }
    const changes: string[] = [];
    if (existing.type !== m.type) changes.push(`type ${existing.type} -> ${m.type}`);
    if (existing.category !== m.category) changes.push(`category ${existing.category} -> ${m.category}`);
    if (existing.power !== m.power) changes.push(`power ${existing.power ?? "-"} -> ${m.power ?? "-"}`);
    if (existing.accuracy !== m.accuracy) changes.push(`accuracy ${existing.accuracy ?? "-"} -> ${m.accuracy ?? "-"}`);
    if (existing.pp !== m.pp) changes.push(`pp ${existing.pp} -> ${m.pp}`);
    if (changes.length) changedMoves.push(`- **${m.name}** (${id}): ${changes.join("; ")}`);
  }
  for (const [id, m] of movesById) {
    if (!scrapedMovesById.has(id)) removedMoves.push(`${m.name} (${id})`);
  }

  // Abilities: name-only (effects are hand-modeled, deliberately excluded).
  const scrapedAbilitiesById = new Map<string, string>();
  for (const s of scrapedList) {
    for (const a of s.abilities) if (!scrapedAbilitiesById.has(a.id)) scrapedAbilitiesById.set(a.id, a.name);
    for (const mega of s.megas) for (const a of mega.abilities) if (!scrapedAbilitiesById.has(a.id)) scrapedAbilitiesById.set(a.id, a.name);
  }
  const newAbilities: string[] = [];
  const renamedAbilities: string[] = [];
  for (const [id, name] of scrapedAbilitiesById) {
    const existing = abilitiesById.get(id);
    if (!existing) newAbilities.push(`${name} (${id})`);
    else if (existing.name !== name) renamedAbilities.push(`${id}: ${existing.name} -> ${name}`);
  }

  const generatedAt = new Date().toISOString();
  const sections: string[] = [];
  sections.push(`# Dex scrape diff report\n`);
  sections.push(`Generated: ${generatedAt}`);
  sections.push(`Source: ${scrapedList.length} species in scripts/output/scraped-batch.json vs ${POKEMON_FIXTURE.length} committed in src/fixtures/\n`);
  sections.push(
    `## Summary\n` +
      `- New species: ${newSpecies.length}\n` +
      `- Removed species: ${removedSpecies.length}\n` +
      `- Changed species: ${changedSpecies.length}\n` +
      `- New moves: ${newMoves.length}\n` +
      `- Removed moves: ${removedMoves.length}\n` +
      `- Changed moves: ${changedMoves.length}\n` +
      `- New abilities: ${newAbilities.length}\n` +
      `- Renamed abilities: ${renamedAbilities.length}\n`,
  );
  sections.push(
    `**Caveat**: "Removed species/moves" is only meaningful when the scrape batch covers the full ` +
      `legal dex (the current default - see scrapeChampionsDex.ts's POKEMON_SLUGS). A partial batch ` +
      `will falsely list everything outside it as removed. Ability effects and Move effectText/` +
      `makesContact are hand-modeled, not sourced from this scrape, and are deliberately excluded here.\n`,
  );

  const list = (title: string, items: string[]) =>
    sections.push(`## ${title} (${items.length})\n${items.length ? items.map((i) => `- ${i}`).join("\n") : "(none)"}\n`);

  list("New species", newSpecies);
  list("Removed species", removedSpecies);
  sections.push(`## Changed species (${changedSpecies.length})\n${changedSpecies.length ? changedSpecies.join("\n") : "(none)"}\n`);
  list("New moves", newMoves);
  list("Removed moves", removedMoves);
  sections.push(`## Changed moves (${changedMoves.length})\n${changedMoves.length ? changedMoves.join("\n") : "(none)"}\n`);
  list("New abilities", newAbilities);
  list("Renamed abilities", renamedAbilities);

  const report = sections.join("\n");
  await writeFile(REPORT_PATH, report, "utf-8");
  console.log(report);
  console.log(`\nWrote ${REPORT_PATH}`);
}

main();
