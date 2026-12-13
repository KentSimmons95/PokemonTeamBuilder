// Deduplicates 3 near-identical 2-option toggle rows (UI_UX_Redesign.txt
// §11; ARCHITECTURE.md §66): meta/index.tsx and meta/tournaments/index.tsx
// each had their own copy of the Ladder/Tournaments nav-tab row, plus
// tournaments/index.tsx's own inner "By Pokémon / Teams" view-mode toggle.
// Those two had genuinely different visual treatments (bold primary-filled
// vs. a subtler border-tint highlight) - kept as `variant` rather than
// force one look, since picking a single visual is a Meta-screen redesign
// decision (§9), not something this extraction pass should decide.
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";

export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
}

const VARIANTS = {
  primary: {
    fontSize: 13,
    inactiveBg: elementalColors.raisedSurface,
    inactiveText: elementalColors.text,
    activeBg: elementalColors.primary,
    activeText: elementalColors.onPrimary,
  },
  subtle: {
    fontSize: 12,
    inactiveBg: elementalColors.raisedSurface,
    inactiveText: elementalColors.textMuted,
    activeBg: elementalColors.border,
    activeText: elementalColors.text,
  },
} as const;

export function SegmentedControl<T extends string>({
  options,
  selectedId,
  onSelect,
  variant = "primary",
}: {
  options: Array<SegmentedOption<T>>;
  selectedId: T;
  onSelect: (id: T) => void;
  variant?: keyof typeof VARIANTS;
}) {
  const tone = VARIANTS[variant];
  return (
    <View style={styles.row}>
      {options.map((option) => {
        const isActive = option.id === selectedId;
        return (
          <Pressable
            key={option.id}
            style={[styles.segment, { backgroundColor: isActive ? tone.activeBg : tone.inactiveBg }]}
            onPress={() => onSelect(option.id)}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            aria-selected={isActive}
          >
            <Text style={[styles.text, { fontSize: tone.fontSize, color: isActive ? tone.activeText : tone.inactiveText }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm },
  segment: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.md },
  text: { fontWeight: "700", fontFamily: fontFamily.bold },
});
