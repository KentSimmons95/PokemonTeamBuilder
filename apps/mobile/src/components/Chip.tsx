import { Pressable, StyleSheet, Text } from "react-native";
import { colors, radius } from "../constants/theme";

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
    backgroundColor: colors.surface,
    marginRight: 8,
  },
  chipSelected: { backgroundColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textPrimary },
  chipTextSelected: { color: colors.onPrimary, fontWeight: "600" },
});
