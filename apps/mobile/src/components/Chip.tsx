import { Pressable, StyleSheet, Text } from "react-native";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.chip, selected && styles.chipSelected]} onPress={onPress}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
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
  chipSelected: { backgroundColor: elementalColors.primary, borderColor: elementalColors.primary },
  chipText: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text },
  chipTextSelected: { color: elementalColors.onPrimary, fontWeight: "600", fontFamily: fontFamily.semiBold },
});
