// Phase H: caps and centers content width at desktop widths for nested/
// detail routes (team/[teamId]/..., pokedex/[pokemonId], meta/[pokemonId],
// the Calculator's team-context route) that stay full-screen stack pushes
// with a back arrow rather than AppShell's sidebar/tab-bar split - that
// split is deliberately reserved for the 5 primary destinations only (see
// AppShell.tsx), so these routes need their own, lighter-weight treatment:
// keep the existing back-arrow navigation exactly as-is, just stop content
// from stretching edge-to-edge on a wide viewport.
//
// Below DESKTOP_BREAKPOINT this is a no-op passthrough - every one of
// these screens' existing mobile layout is untouched below that width.
import type { ReactNode } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { elementalColors } from "../constants/elementalTheme";
import { DESKTOP_BREAKPOINT } from "./AppShell";

export interface ResponsiveScreenProps {
  children: ReactNode;
  // Different screens read best at different widths (a short form vs. a
  // wide type-effectiveness matrix) - callers pick their own rather than
  // one global constant forcing every screen to the same cap.
  maxWidth: number;
}

export function ResponsiveScreen({ children, maxWidth }: ResponsiveScreenProps) {
  const { width } = useWindowDimensions();
  if (width < DESKTOP_BREAKPOINT) return <>{children}</>;

  return (
    <View style={styles.outer}>
      <View style={[styles.inner, { maxWidth }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { flex: 1, alignItems: "center", backgroundColor: elementalColors.background },
  inner: { flex: 1, width: "100%" },
});
