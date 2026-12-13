// Active-filter indicator with a one-tap clear (UI_UX_Redesign.txt §6/§11;
// ARCHITECTURE.md §69) - §66's remaining deferred component. Distinct from
// Chip.tsx: Chip is a selectable control (tap to toggle on/off), FilterChip
// only ever renders for a filter that's already active, surfacing it as a
// removable pill rather than doubling as the control itself.
import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { badgeTint, elementalColors, fontFamily, radius } from "../constants/elementalTheme";

export function FilterChip({ label, onClear, accentColor }: { label: string; onClear: () => void; accentColor?: string }) {
  const tint = accentColor ?? elementalColors.primary;
  const textTint = badgeTint(tint);
  return (
    <View style={[styles.chip, { backgroundColor: elementalColors.primarySoft, borderColor: tint }]}>
      <Text style={[styles.label, { color: textTint }]}>{label}</Text>
      <Pressable onPress={onClear} hitSlop={8} accessibilityLabel={`Clear ${label} filter`} accessibilityRole="button">
        <Feather name="x" size={13} color={textTint} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.lg,
    borderWidth: 1,
  },
  label: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold },
});
