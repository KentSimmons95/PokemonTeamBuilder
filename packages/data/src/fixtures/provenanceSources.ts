import type { SourceProvenance } from "@pokemon-champions/schemas";

const RETRIEVED_AT = "2026-12-07";

/**
 * Mechanics/format rules actually confirmed this session (via direct fetch
 * and corroborating search results across multiple independent sites).
 */
export const FORMAT_RULES_SOURCE: SourceProvenance = {
  sourceUrl: "https://champdex.com/guides/format-rules",
  retrievedAt: RETRIEVED_AT,
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Team size (4-6, bring 4) and level cap (50) confirmed directly. This " +
    "project fixes rosterSize at 6 as its own product scope (see brief), " +
    "not because the game requires exactly 6.",
};

export const STAT_FORMULA_SOURCE: SourceProvenance = {
  sourceUrl: "https://champdex.com/guides/stat-points",
  retrievedAt: RETRIEVED_AT,
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "66 total / 32 per-stat caps and the level-50 stat formula confirmed " +
    "via corroborating search results (champdex, pokeos, game8). Natures " +
    "renamed 'Stat Alignments' but mechanically unchanged (+10%/-10%).",
};

export const MEGA_LIMIT_SOURCE: SourceProvenance = {
  sourceUrl: "https://www.serebii.net/pokemonchampions/onlinecompetitions/megaevolutionbattle.shtml",
  retrievedAt: RETRIEVED_AT,
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Only one Mega Evolution per battle, corroborated across multiple " +
    "independent sources. The champdex format-rules page itself did not " +
    "mention this limit, so it is sourced from Serebii + others instead.",
};

/**
 * Species/Item Clause scope (full 6-member roster vs. only the 4 brought
 * into battle) was NOT confirmed this session - sources were silent or
 * inconsistently worded. Defaulting to "roster" (the standard VGC-history
 * convention) but flagging this explicitly rather than presenting it as
 * confirmed.
 */
export const CLAUSE_SCOPE_UNCONFIRMED_NOTE =
  "Species/Item Clause scope (roster-of-6 vs. active-team-of-4) is NOT " +
  "confirmed against an official primary source. Defaulted to 'roster' " +
  "per standard VGC convention. Verify before relying on this for real " +
  "competitive legality decisions.";

/**
 * The 18x18 type-effectiveness chart (typeChart.ts) was checked this
 * session specifically for Champions-era deviations from the standard
 * Gen 6+ (post-Fairy) chart: direct fetch of chartdex.org (a Champions-
 * specific type-matchup reference confirming "All 18 Types" on the
 * standard post-Fairy matrix), corroborated by search results citing
 * champsdex.com, game8.co and pokebase.app, none of which mention any
 * type-matchup changes for Champions. No official champions.pokemon.com
 * page publishing the raw chart was found, so this stops short of
 * "verified" in the stricter sense used for FORMAT_RULES_SOURCE/
 * STAT_FORMULA_SOURCE (those were fetched from champdex.com's own guides
 * directly); treat as corroborated-but-not-primary-sourced. Separately,
 * Terastalization (an in-battle type-override mechanic) is out of scope
 * for this chart and for the static roster analysis that consumes it.
 */
export const TYPE_CHART_SOURCE: SourceProvenance = {
  sourceUrl: "https://chartdex.org/",
  retrievedAt: RETRIEVED_AT,
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Standard Gen 6+ 18-type effectiveness matrix, corroborated across " +
    "chartdex.org (direct fetch) plus search results referencing " +
    "champsdex.com/game8.co/pokebase.app - no Champions-specific type- " +
    "matchup changes found. No official primary source (champions." +
    "pokemon.com) publishing the raw chart was located.",
};

/**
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

/**
 * Levitate (Ground immunity) and Flash Fire (Fire immunity) are long-
 * established mainline mechanics; checked this session specifically for a
 * Champions-specific change the way TYPE_CHART_SOURCE checked the chart
 * itself. Found: Champions' own ability-changes list (per pokemondb's
 * pokebase, citing Bulbapedia's Champions entry, and corroborated by
 * pokechamp.io's per-ability pages) only calls out Flash Fire persisting
 * through Mega Evolution - no change to either ability's base type-immunity
 * mechanic. No official champions.pokemon.com page was found publishing
 * ability text directly, so (like TYPE_CHART_SOURCE) this is corroborated-
 * but-not-primary-sourced, not independently fetched from champdex.com the
 * way FORMAT_RULES_SOURCE/STAT_FORMULA_SOURCE were. This source covers only
 * the `effects` field added to these two Ability records - which species
 * carry each ability is still sourced via scrapedChampionsDexSource on
 * PokemonForm.abilityIds, unchanged.
 */
export const ABILITY_EFFECT_SOURCE: SourceProvenance = {
  sourceUrl: "https://www.pokechamp.io/abilities/flash-fire",
  retrievedAt: RETRIEVED_AT,
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Levitate grants full Ground-type damage immunity; Flash Fire grants " +
    "full Fire-type damage immunity (plus a same-session-only 1.5x power " +
    "boost to the holder's own Fire moves, not modeled here since this " +
    "project's type chart only covers incoming damage). Corroborated via " +
    "pokemondb pokebase (citing Bulbapedia) and pokechamp.io; Champions' " +
    "only documented ability change affecting Flash Fire is that it now " +
    "persists through Mega Evolution, which doesn't touch the base " +
    "immunity modeled here. No official primary source located.",
};

/**
 * Base stats below were NOT independently re-verified against an official
 * Champions source this session - they reflect this project's general
 * knowledge of these species' long-established base stats. Per the brief's
 * "never fabricate, say so if unknown" principle, verified is left false
 * and every consumer should treat these as pending confirmation. (Only
 * used by data this session couldn't scrape directly - see
 * scrapedChampionsDexSource for the now-preferred, directly-verified path.)
 */
export function unverifiedBaseStatsSource(sourceUrl: string): SourceProvenance {
  return {
    sourceUrl,
    retrievedAt: RETRIEVED_AT,
    effectiveVersion: "Regulation M-D",
    verified: false,
    notes:
      "Base stats not independently fetched/verified this session; " +
      "cross-check against the official Champions Pokedex before relying " +
      "on these for competitive calculations.",
  };
}
