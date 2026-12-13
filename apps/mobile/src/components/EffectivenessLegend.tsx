// Shared legend for the defensive type-effectiveness matrix (Analysis
// screen + the AI Assistant's analyze_team result card) - maps each
// swatch color back to its meaning so the matrix doesn't rely on color
// alone (brief: "do not rely on colour alone... a legend").
import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { effectivenessColors } from "../constants/theme";

const ENTRIES = [
  { label: "Immune", color: effectivenessColors.immune },
  { label: "Resist", color: effectivenessColors.resist05x },
  { label: "Neutral", color: effectivenessColors.neutral },
  { label: "Weak", color: effectivenessColors.weak2x },
  { label: "4× Weak", color: effectivenessColors.weak4x },
] as const;

export function EffectivenessLegend({ compact = false }: { compact?: boolean }) {
  return (
    <View style={styles.row}>
      {ENTRIES.map((entry) => (
        <View key={entry.label} style={styles.item}>
          <View style={[styles.swatch, compact && styles.swatchCompact, { backgroundColor: entry.color }]} />
          <Text style={[styles.label, compact && styles.labelCompact]}>{entry.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md, rowGap: spacing.xs },
  item: { flexDirection: "row", alignItems: "center", gap: 4 },
  swatch: { width: 12, height: 12, borderRadius: radius.sm },
  swatchCompact: { width: 9, height: 9 },
  label: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  labelCompact: { fontSize: 9 },
});
