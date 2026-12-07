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
 * Base stats below were NOT independently re-verified against an official
 * Champions source this session - they reflect this project's general
 * knowledge of these species' long-established base stats. Per the brief's
 * "never fabricate, say so if unknown" principle, verified is left false
 * and every consumer should treat these as pending confirmation.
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
