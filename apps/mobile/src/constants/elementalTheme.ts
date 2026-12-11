// "Elemental Pokédex" dark theme - a self-contained palette used only by
// the screens/components that have been migrated to the new visual
// language (see UI_Design/Elemental_Pokedex_UI_Design_Guide.pdf). Kept
// deliberately separate from theme.ts (the "Red/White, Victory Road"
// light palette every other screen still uses) rather than overwriting it
// in place: theme.ts is imported by all 31 component/screen files in this
// app, so swapping its values would re-skin every screen at once, not just
// the ones being piloted. Once every screen has been migrated to the
// Elemental look, this module can replace theme.ts outright.
//
// No new fonts/icon libraries/gradient libraries are available in this
// environment yet (a Windows Defender-related `node_modules` install
// blocker - see conversation), so this pass approximates the illustrated
// header's gradient scrim with stacked semi-transparent views instead of a
// real linear-gradient, and nav icons are drawn from plain Views rather
// than a vector icon set. Both are swappable for the real thing later
// without changing any call sites' props.
import { radius, spacing } from "./theme";

export const elementalColors = {
  background: "#0B1220",
  surface: "#141C2E",
  raisedSurface: "#1E293B",
  border: "#303A52",

  text: "#F1F5F9",
  textMuted: "#94A3B8",
  textFaint: "#64748B",

  primary: "#8B5CF6",
  primaryPressed: "#7C3AED",
  primarySoft: "#2B2250",
  onPrimary: "#F8FAFF",

  accent: "#22D3EE",

  success: "#34D399",
  successSoft: "#15302A",
  warning: "#FBBF24",
  danger: "#F87171",
  dangerSoft: "#3B1E1E",

  overlay: "rgba(3, 7, 18, 0.65)",
} as const;

// Doc spec: "page heading 24-28, section 16-18, body 14-16,
// supporting/labels 12-13", tabular numerals for stats. No custom font
// loaded yet, so these are system-font size/weight tokens only.
export const elementalType = {
  pageHeading: { fontSize: 26, fontWeight: "700" as const },
  sectionHeading: { fontSize: 17, fontWeight: "700" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  label: { fontSize: 12, fontWeight: "600" as const },
};

// Existing spacing/radius scale already matches the design doc's spec
// (16dp gutters = spacing.lg, 12dp card gaps = spacing.md, 8dp rhythm =
// spacing.sm, 12-16dp card radii = radius.md/lg) - reused as-is rather
// than duplicated.
export { radius, spacing };

function clamp8(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

// Blends a hex color (e.g. a Pokémon type's accent) with the theme's navy
// background at low opacity - the doc's "derive muted surfaces by blending
// with neutral navy, not opaque bright fills" rule for type-tinted tiles.
export function muteWithNavy(hex: string, amount = 0.28): string {
  const r1 = parseInt(hex.slice(1, 3), 16);
  const g1 = parseInt(hex.slice(3, 5), 16);
  const b1 = parseInt(hex.slice(5, 7), 16);
  const r2 = parseInt(elementalColors.background.slice(1, 3), 16);
  const g2 = parseInt(elementalColors.background.slice(3, 5), 16);
  const b2 = parseInt(elementalColors.background.slice(5, 7), 16);
  const mix = (a: number, b: number) => clamp8(b + (a - b) * amount);
  const toHex = (value: number) => value.toString(16).padStart(2, "0");
  return `#${toHex(mix(r1, r2))}${toHex(mix(g1, g2))}${toHex(mix(b1, b2))}`;
}
