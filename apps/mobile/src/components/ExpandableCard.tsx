// Generic collapse/expand card (UI_UX_Redesign.txt §10/§11; ARCHITECTURE.md
// §71) - §11's last never-built shared component. Deliberately
// screen-agnostic (unlike RankingCard/PokemonListCard): `header` always
// renders, `children` renders only when expanded, and the component owns
// its own toggle state independently per card rather than a parent-managed
// accordion - same standalone-state precedent as InfoDisclosure, so a
// screen can render a list of these with zero coordination code.
import Feather from "@expo/vector-icons/Feather";
import type { ReactNode } from "react";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { elementalColors, radius, spacing } from "../constants/elementalTheme";

export interface ExpandableCardProps {
  header: ReactNode;
  children: ReactNode;
}

export function ExpandableCard({ header, children }: ExpandableCardProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable
      style={styles.card}
      onPress={() => setExpanded((prev) => !prev)}
      accessibilityRole="button"
      aria-expanded={expanded}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerContent}>{header}</View>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={elementalColors.textMuted}
          style={styles.chevron}
        />
      </View>
      {expanded && <View style={styles.expandedContent}>{children}</View>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    padding: spacing.md,
  },
  headerRow: { flexDirection: "row", alignItems: "flex-start", gap: spacing.sm },
  headerContent: { flex: 1, minWidth: 0 },
  chevron: { marginTop: 2 },
  expandedContent: {
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
  },
});
