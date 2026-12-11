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
import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing } from "../constants/theme";

// Exported for reuse by ResponsiveScreen.tsx, which applies the same
// breakpoint to nested/detail routes this shell deliberately doesn't wrap.
export const DESKTOP_BREAKPOINT = 768;

export type AppDestinationKey = "teams" | "pokedex" | "calculator" | "assistant" | "meta" | "mechanics";

interface Destination {
  key: AppDestinationKey;
  label: string;
  path: string;
}

const DESTINATIONS: Destination[] = [
  { key: "teams", label: "My Teams", path: "/" },
  { key: "pokedex", label: "Pokédex", path: "/pokedex" },
  { key: "calculator", label: "Calculator", path: "/calculator" },
  { key: "assistant", label: "AI Assistant", path: "/assistant" },
  { key: "meta", label: "Meta", path: "/meta" },
  { key: "mechanics", label: "Mechanics", path: "/mechanics" },
];

export interface AppShellProps {
  active: AppDestinationKey;
  children: ReactNode;
}

export function AppShell({ active, children }: AppShellProps) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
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
            return (
              <Pressable
                key={destination.key}
                style={[styles.sidebarItem, isActive && styles.sidebarItemActive]}
                onPress={() => navigate(destination)}
              >
                <Text style={[styles.sidebarItemText, isActive && styles.sidebarItemTextActive]}>
                  {destination.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
        <View style={styles.desktopContent}>
          <View style={[styles.screenHeader, { paddingTop: insets.top + spacing.lg }]}>
            <Text style={styles.screenHeaderTitle}>{activeLabel}</Text>
          </View>
          {children}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mobileRoot}>
      <View style={styles.mobileContent}>
        <View style={[styles.screenHeader, { paddingTop: insets.top + spacing.sm }]}>
          <Text style={styles.screenHeaderTitle}>{activeLabel}</Text>
        </View>
        {children}
      </View>
      <View style={[styles.tabBar, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        {DESTINATIONS.map((destination) => {
          const isActive = destination.key === active;
          return (
            <Pressable key={destination.key} style={styles.tabItem} onPress={() => navigate(destination)}>
              <View style={[styles.tabIndicator, isActive && styles.tabIndicatorActive]} />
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
  mobileRoot: { flex: 1, backgroundColor: colors.background },
  mobileContent: { flex: 1 },
  screenHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
  },
  screenHeaderTitle: { fontSize: 20, fontWeight: "700", color: colors.textPrimary },
  tabBar: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surfaceSubtle,
    paddingTop: spacing.sm,
  },
  tabItem: { flex: 1, alignItems: "center", gap: 4, paddingHorizontal: 4 },
  tabIndicator: { width: 24, height: 3, borderRadius: radius.pill, backgroundColor: "transparent" },
  tabIndicatorActive: { backgroundColor: colors.primary },
  tabItemText: { fontSize: 11, fontWeight: "600", color: colors.textSecondary },
  tabItemTextActive: { color: colors.primary, fontWeight: "700" },

  desktopRoot: { flex: 1, flexDirection: "row", backgroundColor: colors.background },
  sidebar: {
    width: 220,
    backgroundColor: colors.surfaceSubtle,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    paddingHorizontal: spacing.md,
    gap: 4,
  },
  sidebarTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: spacing.lg,
    paddingHorizontal: spacing.sm,
  },
  sidebarItem: { paddingVertical: 10, paddingHorizontal: spacing.sm, borderRadius: radius.md },
  sidebarItemActive: { backgroundColor: colors.primarySoft },
  sidebarItemText: { fontSize: 14, fontWeight: "600", color: colors.textSecondary },
  sidebarItemTextActive: { color: colors.primary },
  desktopContent: { flex: 1 },
});
