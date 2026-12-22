// "Elemental Night" dark theme - the single shared palette for every
// screen/component in the app (all 6 top-level + nested/detail routes were
// migrated to the dark look by ARCHITECTURE.md §58-§61, so this no longer
// needs to stay separate from theme.ts the way the original "Elemental
// Pokédex" pilot did). theme.ts still owns `spacing`/`radius` (re-exported
// below unchanged - the doc's spacing/radius spec already matched) and the
// `effectivenessColors`/TYPE_COLORS/MOVE_CATEGORY_COLORS data-visualization
// palettes, which are deliberately out of scope for this app-chrome theme.
//
// Palette values below are the "Elemental Night" redesign brief
// (2026-12-12): lavender primary/selection accent, cyan secondary accent,
// softer surfaces. expo-linear-gradient/@expo/vector-icons (§63) and Inter
// (@expo-google-fonts/inter, this pass) are both installed; `fontFamily`
// below maps the brief's weight tokens to the actual loaded font files -
// each weight is its own font-family name (the standard
// @expo-google-fonts pattern), so a style needs the matching `fontFamily`
// entry, not just a `fontWeight` number, to actually render as Inter.
import type { PokemonType } from "@pokemon-champions/schemas";
import { radius, spacing } from "./theme";
import { TYPE_COLORS } from "./typeColors";

function clamp8(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

// Blends `hex` toward `targetHex` by `amount` (1 = pure hex, 0 = pure
// target) - shared by muteWithNavy below and the *Soft token derivations.
function blend(hex: string, targetHex: string, amount: number): string {
  const r1 = parseInt(hex.slice(1, 3), 16);
  const g1 = parseInt(hex.slice(3, 5), 16);
  const b1 = parseInt(hex.slice(5, 7), 16);
  const r2 = parseInt(targetHex.slice(1, 3), 16);
  const g2 = parseInt(targetHex.slice(3, 5), 16);
  const b2 = parseInt(targetHex.slice(5, 7), 16);
  const mix = (a: number, b: number) => clamp8(b + (a - b) * amount);
  const toHex = (value: number) => value.toString(16).padStart(2, "0");
  return `#${toHex(mix(r1, r2))}${toHex(mix(g1, g2))}${toHex(mix(b1, b2))}`;
}

const BACKGROUND = "#0B101A";
const PRIMARY = "#A78BFA";
const SUCCESS = "#6DD6A5";
const DANGER = "#F08080";

export const elementalColors = {
  background: BACKGROUND,
  surface: "#141C29",
  raisedSurface: "#1D2736",
  border: "#2B3748",

  text: "#F1F5F9",
  textMuted: "#A7B4C6",
  textFaint: "#8291A6",

  primary: PRIMARY,
  primaryPressed: blend(PRIMARY, "#000000", 0.82),
  primarySoft: blend(PRIMARY, BACKGROUND, 0.22),
  // Lavender is a light-mid accent (relative luminance ~0.34) - dark text
  // on it clears WCAG AA comfortably (~7:1) where white text wouldn't
  // (~2.7:1), unlike the old, more saturated, darker violet primary.
  onPrimary: BACKGROUND,

  accent: "#67C9DC",

  success: SUCCESS,
  successSoft: blend(SUCCESS, BACKGROUND, 0.22),
  warning: "#E9C46A",
  warningSoft: blend("#E9C46A", BACKGROUND, 0.22),
  danger: DANGER,
  dangerSoft: blend(DANGER, BACKGROUND, 0.22),

  overlay: "rgba(5, 8, 14, 0.65)",
} as const;

// Each weight is a distinct @expo-google-fonts font-family name (loaded via
// useFonts in app/_layout.tsx) - RN/RNW don't synthesize weights for custom
// fonts the way they do for system fonts, so a style needs the matching
// entry here, not just `fontWeight`, to actually render as Inter.
export const fontFamily = {
  regular: "Inter_400Regular",
  medium: "Inter_500Medium",
  semiBold: "Inter_600SemiBold",
  bold: "Inter_700Bold",
} as const;

// Brief spec: "page titles 24-28 semibold, section headings 18 semibold,
// Pokémon names 16 semibold, body 14-16, supporting/labels 12-13".
// `fontWeight` is kept alongside `fontFamily` as a pre-load/fallback cue
// (harmless once the real family is loaded, avoids an unstyled-thin flash
// before it is).
export const elementalType = {
  pageHeading: { fontSize: 26, fontWeight: "600" as const, fontFamily: fontFamily.semiBold },
  sectionHeading: { fontSize: 18, fontWeight: "600" as const, fontFamily: fontFamily.semiBold },
  pokemonName: { fontSize: 16, fontWeight: "600" as const, fontFamily: fontFamily.semiBold },
  body: { fontSize: 15, fontWeight: "400" as const, fontFamily: fontFamily.regular },
  label: { fontSize: 12, fontWeight: "600" as const, fontFamily: fontFamily.semiBold },
};

// Existing spacing/radius scale already matches the design doc's spec
// (16dp gutters = spacing.lg, 12dp card gaps = spacing.md, 8dp rhythm =
// spacing.sm, 12-16dp card radii = radius.md/lg) - reused as-is rather
// than duplicated.
export { radius, spacing };

// Blends a hex color (e.g. a Pokémon type's accent) with the theme's navy
// background at low opacity - the doc's "derive muted surfaces by blending
// with neutral navy, not opaque bright fills" rule for type-tinted tiles.
export function muteWithNavy(hex: string, amount = 0.28): string {
  return blend(hex, elementalColors.background, amount);
}

// Lightens a hex color toward white for use as the text/icon tint on a
// muteWithNavy-blended badge background. The raw TYPE_COLORS/TONE_COLOR
// values don't all clear WCAG AA's 4.5:1 text contrast against their own
// muted background - measured as low as ~2.3:1 for ghost/dragon/dark types
// - because those hues are already mid-to-low luminance before blending.
// Blending 40% toward white clears 4.5:1 for every type/tone with margin
// while keeping each color's hue identity intact.
export function badgeTint(hex: string): string {
  return blend(hex, "#FFFFFF", 0.6);
}

// Shared type-gradient look (primary type -> softer secondary-type stop ->
// surface) - originally local to PokemonHeroCard.tsx (ARCHITECTURE.md §68),
// moved here so other composites (PokemonGridCard, §69) can reuse the exact
// same gradient instead of re-deriving it.
export function typeGradientColors(types?: readonly PokemonType[]): readonly [string, string, string] {
  if (!types || types.length === 0) {
    return [elementalColors.raisedSurface, elementalColors.raisedSurface, elementalColors.surface];
  }
  const primary = muteWithNavy(TYPE_COLORS[types[0]], 0.55);
  const secondary = types[1] ? muteWithNavy(TYPE_COLORS[types[1]], 0.4) : muteWithNavy(TYPE_COLORS[types[0]], 0.25);
  return [primary, secondary, elementalColors.surface];
}
