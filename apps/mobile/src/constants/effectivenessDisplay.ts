// Shared type-effectiveness display helpers (ARCHITECTURE.md §72) -
// extracted from team/[teamId]/analysis.tsx so the AI Assistant's
// analyze_team result card (TeamAnalysisResultCard) renders the exact same
// multiplier -> color/label mapping instead of re-deriving it.
import type { PokemonType } from "@pokemon-champions/schemas";
import { elementalColors } from "./elementalTheme";
import { effectivenessColors } from "./theme";

export const TYPE_ABBREVIATION: Record<PokemonType, string> = {
  normal: "NOR",
  fire: "FIR",
  water: "WAT",
  electric: "ELE",
  grass: "GRA",
  ice: "ICE",
  fighting: "FIG",
  poison: "POI",
  ground: "GRO",
  flying: "FLY",
  psychic: "PSY",
  bug: "BUG",
  rock: "ROC",
  ghost: "GHO",
  dragon: "DRA",
  dark: "DAR",
  steel: "STE",
  fairy: "FAI",
};

export function cellBackgroundColor(multiplier: number): string {
  if (multiplier >= 4) return effectivenessColors.weak4x;
  if (multiplier >= 2) return effectivenessColors.weak2x;
  if (multiplier === 0) return effectivenessColors.immune;
  if (multiplier <= 0.25) return effectivenessColors.resist025x;
  if (multiplier <= 0.5) return effectivenessColors.resist05x;
  return effectivenessColors.neutral;
}

export function cellLabel(multiplier: number): string {
  if (multiplier === 0) return "0×";
  return `${multiplier}×`;
}

// coverageMultiplier/matrix cell text both need light text on the dark
// neutral (1x) fill, vs. dark text on every other multiplier's light
// effectivenessColors pastel fill.
export function cellTextColor(multiplier: number): string {
  return multiplier === 1 ? elementalColors.text : elementalColors.background;
}

// Offense-only variants: a team's own super-effective coverage against a
// type is beneficial, so it renders with success/green styling instead of
// reusing the defensive weak2x/weak4x red used for incoming threats -
// every other bucket (resisted/immune/neutral coverage) still reads the
// same as the defensive scale, since "my coverage is resisted" and "I
// resist this attack" are the same "favorable/unfavorable" semantics.
export function offenseCellBackgroundColor(multiplier: number): string {
  if (multiplier >= 2) return elementalColors.success;
  return cellBackgroundColor(multiplier);
}

export function offenseCellTextColor(multiplier: number): string {
  return multiplier >= 2 ? elementalColors.background : cellTextColor(multiplier);
}
