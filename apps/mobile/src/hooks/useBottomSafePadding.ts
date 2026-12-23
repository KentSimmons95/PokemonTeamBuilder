import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface BottomSafePaddingOptions {
  // Floor applied even when insets.bottom is 0 (desktop web, older
  // fixed-nav-bar devices) so there's still a visible gap.
  minimum?: number;
  // Buffer added on top of the real inset - `insets.bottom` alone is only
  // the minimum needed to clear the device's own system nav (gesture bar
  // or 3-button bar), not a comfortable gap. A plain `Math.max(inset, X)`
  // (the bug this replaces, see AppShell.tsx's old tab bar formula) does
  // nothing once the inset itself already exceeds X - this always adds
  // `buffer` on top instead.
  buffer?: number;
}

// Matches the formula already proven out in import-team.tsx/
// pokedex/[pokemonId].tsx before this sweep (`Math.max(40, insets.bottom +
// 24)`) - reused here as the one shared default so every screen's bottom
// clearance stays visually consistent rather than each picking its own
// numbers.
const DEFAULT_MINIMUM = 40;
const DEFAULT_BUFFER = 24;

export function useBottomSafePadding(options: BottomSafePaddingOptions = {}): number {
  const insets = useSafeAreaInsets();
  const minimum = options.minimum ?? DEFAULT_MINIMUM;
  const buffer = options.buffer ?? DEFAULT_BUFFER;
  return Math.max(minimum, insets.bottom + buffer);
}
