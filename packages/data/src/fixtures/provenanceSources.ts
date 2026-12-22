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
 * 14 more abilities added to the type-chart-relevant effects model this
 * session (2026-12-08), on top of Levitate/Flash Fire above: the
 * absorb/redirect immunity family (Volt Absorb, Water Absorb, Storm Drain,
 * Lightning Rod, Sap Sipper, Earth Eater, Motor Drive - full immunity to
 * their type, mirroring Levitate/Flash Fire's existing "type-immunity"
 * effect kind), Dry Skin (Water immunity plus a 1.25x Fire-type weakness -
 * the one ability needing two effect entries and a new "type-weakness-
 * multiplier" kind), four flat-resistance abilities (Heatproof/Thick Fat/
 * Water Bubble halving Fire damage, Thick Fat also halving Ice, Purifying
 * Salt halving Ghost - the new "type-resistance" kind), and Filter/Solid
 * Rock (25% reduction specifically on already-super-effective hits - the
 * new "resist-super-effective" kind, the only kind not tied to one type).
 * All 14 are long-established mainline mechanics; checked the same way as
 * Levitate/Flash Fire for a Champions-specific change rather than assumed
 * unchanged - re-fetched the same pokemondb pokebase "ability changes"
 * page plus a second, newer pokebase.app page covering the current
 * balance patch, neither of which lists any of these 14 among Champions'
 * documented ability changes (that list: Healer, Unseen Fist, Run Away,
 * Flash Fire, Stalwart - see ABILITY_EFFECT_SOURCE above). Purifying Salt
 * and Earth Eater's exact wording was individually corroborated (newer,
 * Gen 9 abilities) rather than assumed from memory alone. Same caveat as
 * ABILITY_EFFECT_SOURCE: neither pokebase page claims to be an exhaustive
 * changelist, and no official champions.pokemon.com page was found, so
 * this is corroborated-but-not-primary-sourced, not independently fetched
 * from champdex.com.
 */
export const ABILITY_EFFECT_SOURCE_EXTENDED: SourceProvenance = {
  sourceUrl: "https://pokemondb.net/pokebase/443885/what-are-all-changes-abilities-buffs-nerfs-pokemon-champions",
  retrievedAt: "2026-12-08",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Volt Absorb/Water Absorb/Storm Drain/Lightning Rod/Sap Sipper/Earth " +
    "Eater/Motor Drive/Dry Skin grant full immunity (Dry Skin also adds a " +
    "1.25x Fire weakness); Heatproof/Water Bubble halve Fire damage, " +
    "Thick Fat halves both Fire and Ice, Purifying Salt halves Ghost; " +
    "Filter/Solid Rock reduce any already-super-effective hit by 25%. " +
    "None of these 14 appear on Champions' own documented ability-changes " +
    "list (Healer/Unseen Fist/Run Away/Flash Fire/Stalwart only), " +
    "corroborated across two independent pokebase pages. No official " +
    "primary source located.",
};

/**
 * Scrappy and Sand Force's mechanics, directly fetched from Serebii's
 * AbilityDex (serebii.net/abilitydex/scrappy.shtml and .../sandforce.shtml)
 * rather than corroborated secondhand like ABILITY_EFFECT_SOURCE_EXTENDED -
 * a primary source for the mainline mechanic. Neither ability appears on
 * Champions' own documented ability-changes list (Healer/Unseen Fist/Run
 * Away/Flash Fire/Stalwart only, per ABILITY_EFFECT_SOURCE_EXTENDED's
 * pokebase source), so the mainline mechanic is assumed to carry over
 * unchanged, same reasoning as that source's other 14 abilities. Sand
 * Force's other documented effect (immunity to Sandstorm's own per-turn
 * chip damage) isn't modeled - this project has no HP-over-time/field-
 * damage mechanic at all.
 */
export const ABILITY_EFFECT_SOURCE_ATTACKER: SourceProvenance = {
  sourceUrl: "https://www.serebii.net/abilitydex/scrappy.shtml",
  retrievedAt: "2026-12-08",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Scrappy: 'Allows the Pokemon to hit Ghost-type Pokemon with Normal-" +
    "type and Fighting-type moves' (also blocks Intimidate, not modeled - " +
    "no stat-stage mechanic exists here). Sand Force (serebii.net/" +
    "abilitydex/sandforce.shtml): 'Ground-type, Rock-type & Steel-type " +
    "moves have their power increased by 30% in a Sandstorm.' Both fetched " +
    "directly, not assumed from memory.",
};

/**
 * 10 more abilities, directly fetched from Serebii's AbilityDex (same
 * primary-source pattern as ABILITY_EFFECT_SOURCE_ATTACKER): the 4
 * auto-weather abilities (Drought/Drizzle/Sand Stream/Snow Warning -
 * modeled here only as a UI-advisory "weather this switch-in would set,"
 * since this calculator has no turn-counter to actually apply/expire
 * weather itself), Huge Power/Pure Power (flat Attack x2), Tough Claws
 * (contact moves x1.3), and the Aerilate family minus Galvanize - Aerilate/
 * Pixilate/Refrigerate (Normal-type moves become Flying/Fairy/Ice
 * respectively, x1.2 power). Galvanize is skipped: it isn't carried by any
 * PokemonForm in this project's 254-species Champions roster, so there's
 * nothing in ABILITY_FIXTURE to attach it to. None of these 11 appear on
 * Champions' own documented ability-changes list (re-checked against the
 * same pokemondb pokebase page as ABILITY_EFFECT_SOURCE_EXTENDED -
 * Healer/Unseen Fist/Run Away/Flash Fire/Stalwart only), so the mainline
 * mechanic and values are assumed to carry over unchanged.
 */
/**
 * Guts, directly fetched from Serebii's AbilityDex (same primary-source
 * pattern as ABILITY_EFFECT_SOURCE_ATTACKER/_MEGA): the only ability using
 * the new "status-stat-boost"/"ignore-burn-attack-drop" effect kinds, added
 * on user request (2026-12-23) to model a concrete case where an ability
 * meaningfully changes Calculator output depending on the attacker's status
 * condition. Not on Champions' own documented ability-changes list
 * (re-checked against the same pokemondb pokebase page as
 * ABILITY_EFFECT_SOURCE_EXTENDED - Healer/Unseen Fist/Run Away/Flash Fire/
 * Stalwart only), so the mainline mechanic and value are assumed to carry
 * over unchanged.
 */
export const ABILITY_EFFECT_SOURCE_GUTS: SourceProvenance = {
  sourceUrl: "https://www.serebii.net/abilitydex/guts.shtml",
  retrievedAt: "2026-12-23",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "In-Depth Effect: 'Attack is increased by 50% when induced with a " +
    "status (BURN, PARALYZE, SLEEP, POISON, FREEZE). Burn's effect of " +
    "lowering Attack is not applied.' Fetched directly, not assumed from " +
    "memory.",
};

export const ABILITY_EFFECT_SOURCE_MEGA: SourceProvenance = {
  sourceUrl: "https://www.serebii.net/abilitydex/toughclaws.shtml",
  retrievedAt: "2026-12-09",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Drought/Drizzle/Sand Stream/Snow Warning: 'Weather changes to [Intense " +
    "Sunshine/Heavy Rain/Sandstorm/Snowstorm] when the Pokemon enters the " +
    "battle' (serebii.net/abilitydex/{drought,drizzle,sandstream," +
    "snowwarning}.shtml). Huge Power/Pure Power: 'The Pokemon's Attack " +
    "stat is doubled while it has this ability' (serebii.net/abilitydex/" +
    "{hugepower,purepower}.shtml). Tough Claws: 'Increases the power of " +
    "moves that make physical contact by 30%.' Aerilate/Pixilate/" +
    "Refrigerate: 'Increases the power of Normal-type moves by 20%. It " +
    "then changes those moves to [Flying/Fairy/Ice]-type' (serebii.net/" +
    "abilitydex/{aerilate,pixilate,refrigerate}.shtml). All fetched " +
    "directly, not assumed from memory.",
};

/**
 * Stat Alignment (Champions' renamed Natures) proper names, previously left
 * as descriptive placeholders ("+Attack / -Sp. Atk") because this hadn't
 * been checked. Checked this session: searched and directly fetched four
 * Champions-specific pages. Two (thegamer.com's "Complete Guide To Stat
 * Alignment" and pikammo.fr's "Pokemon Champions Natures - All 25 natures")
 * independently and explicitly state Champions kept the mainline 25 nature
 * names/effects unchanged, just renamed. One (champsdex.com's natures guide)
 * claims Champions trimmed to 21 by removing Hardy/Docile/Bashful/Quirky and
 * repurposing Serious as an Attack/Attack self-cancelling neutral - but this
 * conflicts with pikammo.fr's own page *title* ("All 25 natures"), making it
 * the outlier against two independent sources, not corroborated. Went with
 * the standard 25-nature mainline table (names + stat pairs unchanged) on
 * that basis. No official champions.pokemon.com page was found either way,
 * so - like TYPE_CHART_SOURCE/ABILITY_EFFECT_SOURCE - this is corroborated-
 * but-not-primary-sourced, with one explicitly-noted conflicting source.
 */
export const STAT_ALIGNMENT_SOURCE: SourceProvenance = {
  sourceUrl: "https://www.thegamer.com/pokemon-champions-complete-guide-to-stat-alignment/",
  retrievedAt: RETRIEVED_AT,
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "All 25 mainline nature names and +10%/-10% stat pairs carry over " +
    "unchanged as Champions' 'Stat Alignment' naming, per thegamer.com and " +
    "pikammo.fr (titled 'All 25 natures'). champsdex.com's natures guide " +
    "claims a trimmed 21-alignment system instead (removing Hardy/Docile/" +
    "Bashful/Quirky, repurposing Serious as neutral) - noted as a " +
    "conflicting, uncorroborated outlier rather than silently ignored.",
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
