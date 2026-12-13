import { Pressable, StyleSheet, Text } from "react-native";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";

export function Chip({
  label,
  selected,
  onPress,
  size = "md",
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  size?: "sm" | "md";
}) {
  return (
    <Pressable
      style={[styles.chip, size === "sm" && styles.chipSm, selected && styles.chipSelected]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      aria-selected={selected}
    >
      <Text style={[styles.chipText, size === "sm" && styles.chipTextSm, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.lg,
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    marginRight: 8,
  },
  chipSm: { paddingHorizontal: 9, paddingVertical: 4, marginRight: 6 },
  chipSelected: { backgroundColor: elementalColors.primary, borderColor: elementalColors.primary },
  chipText: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text },
  chipTextSm: { fontSize: 11 },
  chipTextSelected: { color: elementalColors.onPrimary, fontWeight: "600", fontFamily: fontFamily.semiBold },
});
