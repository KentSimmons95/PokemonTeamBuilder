// Centralized UI theme tokens - "Red/White, Victory Road" (a warm-white/
// stone-cave neutral palette with a Poké-Ball-red brand accent, replacing
// the ad hoc hex literals every screen/component used to hardcode
// individually). Kept as a plain static object, not a React context/
// provider - nothing today needs runtime theme switching, and a future
// switcher only has to turn this single export into a context-provided
// value, not hunt down scattered hex codes across the app.
//
// Out of scope deliberately: TYPE_COLORS (typeColors.ts) and
// MOVE_CATEGORY_COLORS (moveCategoryColors.ts) are Pokémon-type/move-
// category data visualizations (the standard Bulbapedia/Serebii fan-
// tooling palette), not app chrome - they stay their own modules,
// unaffected by this theme.
export const colors = {
  background: "#FFFFFF",
  surface: "#F4F1EC",
  surfaceAlt: "#EAE3D8",
  surfaceSubtle: "#FAF8F4",
  border: "#E6DED0",

  textPrimary: "#241B1D",
  textSecondary: "#79706A",
  textMuted: "#A79E94",

  primary: "#CC1E2C",
  primaryPressed: "#A3172A",
  primarySoft: "#F8DEDD",
  onPrimary: "#FFFFFF",

  success: "#2E7D32",
  successSoft: "#C8E6C9",
  warning: "#ED6C02",
  danger: "#D32F2F",
  dangerSoft: "#FBE2DF",

  overlay: "rgba(36, 27, 29, 0.45)",
} as const;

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
