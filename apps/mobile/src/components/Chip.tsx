import { Pressable, StyleSheet, Text } from "react-native";
import { elementalColors } from "../constants/elementalTheme";
import { colors, radius } from "../constants/theme";

// `theme="dark"` opts into the Elemental Pokédex palette - see
// Dropdown.tsx's header comment for why this pattern exists. Defaults to
// the original light styling so unmigrated call sites (both Calculators)
// are unaffected.
export function Chip({
  label,
  selected,
  onPress,
  theme = "light",
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  theme?: "light" | "dark";
}) {
  const dark = theme === "dark";
  return (
    <Pressable
      style={[styles.chip, dark && darkStyles.chip, selected && (dark ? darkStyles.chipSelected : styles.chipSelected)]}
      onPress={onPress}
    >
      <Text
        style={[
          styles.chipText,
          dark && darkStyles.chipText,
          selected && (dark ? darkStyles.chipTextSelected : styles.chipTextSelected),
        ]}
      >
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
    backgroundColor: colors.surface,
    marginRight: 8,
  },
  chipSelected: { backgroundColor: colors.primary },
  chipText: { fontSize: 13, color: colors.textPrimary },
  chipTextSelected: { color: colors.onPrimary, fontWeight: "600" },
});

const darkStyles = StyleSheet.create({
  chip: { backgroundColor: elementalColors.raisedSurface, borderWidth: 1, borderColor: elementalColors.border },
  chipSelected: { backgroundColor: elementalColors.primary, borderColor: elementalColors.primary },
  chipText: { color: elementalColors.text },
  chipTextSelected: { color: elementalColors.onPrimary, fontWeight: "600" },
});
