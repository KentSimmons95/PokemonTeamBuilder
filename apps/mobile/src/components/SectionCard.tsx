// Titled card wrapper for grouping related controls (UI_UX_Redesign.txt
// §11/§5; ARCHITECTURE.md §66) - `title` is optional since some sections
// (e.g. StatAllocationGroup) already render their own header content and
// only need the card chrome, not a duplicate label on top.
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";

export function SectionCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.card}>
      {title && <Text style={styles.title}>{title}</Text>}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 13,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    marginBottom: spacing.sm,
  },
});
