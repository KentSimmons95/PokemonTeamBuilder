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
  return elementalColors.background;
}

export function cellLabel(multiplier: number): string {
  if (multiplier === 1) return "";
  if (multiplier === 0) return "0";
  return `${multiplier}×`;
}

// coverageMultiplier (unlike the matrix's cellLabel) always renders visible
// text, even for a neutral (1x) entry - whose cellBackgroundColor() is the
// dark page background, not a light effectivenessColors pastel, so it
// needs light text instead of the dark text every other multiplier's
// pastel fill wants.
export function cellTextColor(multiplier: number): string {
  return multiplier === 1 ? elementalColors.text : elementalColors.background;
}
