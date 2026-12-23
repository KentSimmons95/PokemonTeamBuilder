// Shared responsive nav shell for the app's 6 primary destinations (My
// Teams, Pokédex, Calculator, AI Assistant, Meta, Mechanics). Deliberately a plain
// wrapper component, not an Expo Router Tabs group: nested routes
// (team/[teamId]/..., pokedex/[pokemonId], meta/[pokemonId], ...) stay
// exactly as they are today - full-screen stack pushes with no tab bar -
// so this only touches the 5 top-level screens that render it.
//
// Below DESKTOP_BREAKPOINT: a fixed bottom tab bar (the mobile pattern).
// At or above it: a left sidebar (the desktop pattern), per the product
// spec's "Desktop: sidebar... reuse logic and components" direction.
//
// The nav strip itself (tab bar / sidebar) has been migrated to the
// Elemental Pokédex dark theme + icons (design doc §02's "fixed safe-
// area-aware bottom bar with labelled icons") - this is shared foundation
// infrastructure all 6 screens get at once, unlike the per-screen
// illustrated-header/content redesign which is being piloted on My Teams
// only. The plain-text screenHeader row and screen background deliberately
// stay on the old light theme so screens not yet migrated don't get a
// jarring dark-header-over-light-content seam; a screen that has been
// migrated can pass `header` to replace that row with its own illustrated
// ScreenHeader instead.
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { elementalColors, fontFamily } from "../constants/elementalTheme";
import { radius, spacing } from "../constants/theme";
import { useBottomSafePadding } from "../hooks/useBottomSafePadding";
import { NavIcon } from "./NavIcon";

// Exported for reuse by ResponsiveScreen.tsx, which applies the same
// breakpoint to nested/detail routes this shell deliberately doesn't wrap.
export const DESKTOP_BREAKPOINT = 768;

export type AppDestinationKey = "teams" | "pokedex" | "calculator" | "assistant" | "meta" | "mechanics";

interface Destination {
  key: AppDestinationKey;
  label: string;
  path: string;
}

// Short labels per the Elemental Night brief (ARCHITECTURE.md §65) - the
// nav bar's labels only; each screen's own illustrated ScreenHeader title
// ("My Teams", "AI Assistant", ...) is unrelated and unchanged.
//
// "assistant" is deliberately left out of this list - the AI Assistant
// screen/route still exists (calls our own server's LLM-backed endpoint),
// it's just hidden from nav while unused, to avoid implying it's free to
// use. AppDestinationKey keeps "assistant" as a valid value so the screen's
// own `<AppShell active="assistant">` call still type-checks.
const DESTINATIONS: Destination[] = [
  { key: "teams", label: "Teams", path: "/" },
  { key: "pokedex", label: "Dex", path: "/pokedex" },
  { key: "calculator", label: "Calc", path: "/calculator" },
  { key: "meta", label: "Meta", path: "/meta" },
  { key: "mechanics", label: "Rules", path: "/mechanics" },
];

export interface AppShellProps {
  active: AppDestinationKey;
  children: ReactNode;
  // Replaces the plain text screenHeader row with a screen-supplied node
  // (e.g. the illustrated ScreenHeader banner) - opt-in per screen so
  // screens not yet migrated to the Elemental theme keep their current
  // plain-text header.
  header?: ReactNode;
}

export function AppShell({ active, children, header }: AppShellProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const tabBarBottomPadding = useBottomSafePadding();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  const navigate = (destination: Destination) => {
    if (destination.key !== active) router.push(destination.path);
  };

  const activeLabel = DESTINATIONS.find((destination) => destination.key === active)?.label ?? "";

  if (isDesktop) {
    return (
      <View style={styles.desktopRoot}>
        <View style={[styles.sidebar, { paddingTop: insets.top + spacing.lg }]}>
          <Text style={styles.sidebarTitle}>Pokémon Champions</Text>
          {DESTINATIONS.map((destination) => {
            const isActive = destination.key === active;
            const iconColor = isActive ? elementalColors.primary : elementalColors.textMuted;
            return (
              <Pressable
                key={destination.key}
                style={[styles.sidebarItem, isActive && styles.sidebarItemActive]}
                onPress={() => navigate(destination)}
                accessibilityRole="button"
                accessibilityLabel={destination.label}
                aria-selected={isActive}
              >
                <NavIcon destination={destination.key} color={iconColor} />
                <Text style={[styles.sidebarItemText, isActive && styles.sidebarItemTextActive]}>
                  {destination.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.desktopContent}>
          {header ?? (
            <View style={[styles.screenHeader, { paddingTop: insets.top + spacing.lg }]}>
              <Text style={styles.screenHeaderTitle}>{activeLabel}</Text>
            </View>
          )}
          {children}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mobileRoot}>
      <View style={styles.mobileContent}>
        {header ?? (
          <View style={[styles.screenHeader, { paddingTop: insets.top + spacing.sm }]}>
            <Text style={styles.screenHeaderTitle}>{activeLabel}</Text>
          </View>
        )}
        {children}
      </View>
      <View style={[styles.tabBar, { paddingBottom: tabBarBottomPadding }]}>
        {DESTINATIONS.map((destination) => {
          const isActive = destination.key === active;
          const iconColor = isActive ? elementalColors.primary : elementalColors.textMuted;
          return (
            <Pressable
              key={destination.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => navigate(destination)}
              accessibilityRole="button"
              accessibilityLabel={destination.label}
              aria-selected={isActive}
            >
              <NavIcon destination={destination.key} color={iconColor} />
              <Text style={[styles.tabItemText, isActive && styles.tabItemTextActive]} numberOfLines={1}>
                {destination.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mobileRoot: { flex: 1, backgroundColor: elementalColors.background },
  mobileContent: { flex: 1 },
  screenHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: elementalColors.background,
  },
  screenHeaderTitle: { fontSize: 20, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
    backgroundColor: elementalColors.surface,
    paddingTop: spacing.sm,
  },
  tabItem: { flex: 1, alignItems: "center", gap: 4, paddingVertical: 6, marginHorizontal: 3, borderRadius: radius.md },
  // Reuses the desktop sidebar's selected-item tint (primarySoft) so the
  // "active" treatment reads as one consistent pattern across both nav
  // surfaces, per the brief.
  tabItemActive: { backgroundColor: elementalColors.primarySoft },
  tabItemText: { fontSize: 11, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.textMuted },
  tabItemTextActive: { color: elementalColors.primary, fontWeight: "700", fontFamily: fontFamily.bold },

  desktopRoot: { flex: 1, flexDirection: "row", backgroundColor: elementalColors.background },
  sidebar: {
    width: 220,
    backgroundColor: elementalColors.surface,
    borderRightWidth: 1,
    borderRightColor: elementalColors.border,
    paddingHorizontal: spacing.md,
    gap: 4,
  },
  sidebarTitle: {
    fontSize: 15,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.text,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  sidebarItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  sidebarItemActive: { backgroundColor: elementalColors.primarySoft },
  sidebarItemText: { fontSize: 14, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.textMuted },
  sidebarItemTextActive: { color: elementalColors.primary },
  desktopContent: { flex: 1 },
});
