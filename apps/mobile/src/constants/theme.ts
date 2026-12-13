// theme.ts previously held two palettes: "Red/White, Victory Road" (the
// original light theme) and the data-visualization palettes below. Every
// screen is now on the "Elemental Night" dark theme (elementalTheme.ts), so
// the light `colors` palette was removed as dead code once its last
// consumer was migrated (ARCHITECTURE.md §64) - only `spacing`/`radius`
// (reused as-is by elementalTheme.ts) and the type/move/effectiveness
// data-visualization palettes below remain.
//
// Out of scope deliberately: TYPE_COLORS (typeColors.ts) and
// MOVE_CATEGORY_COLORS (moveCategoryColors.ts) are Pokémon-type/move-
// category data visualizations (the standard Bulbapedia/Serebii fan-
// tooling palette), not app chrome - they stay their own modules,
// unaffected by this theme.

// Shared across the Pokédex detail screen's effectiveness list and the
// Analysis screen's defensive matrix - both render the same "how
// effective is this attacking type" concept, just as a single-column list
// vs. a full type×member grid.
export const effectivenessColors = {
  weak: "#D32F2F",
  weak2x: "#EF9A9A",
  weak4x: "#B71C1C",
  resist: "#2E7D32",
  resist05x: "#A5D6A7",
  resist025x: "#2E7D32",
  immune: "#BDBDBD",
  // Neutral (1x) cell fill - distinct from both the page background and
  // every other pastel bucket, so a known-neutral cell is never confused
  // with an unstyled/blank one (brief: show 0x-4x "explicitly when known").
  neutral: "#2B3748",
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 16,
  pill: 999,
} as const;
