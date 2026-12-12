import { ScrollView, StyleSheet, Text, View } from "react-native";
import { elementalColors } from "../constants/elementalTheme";
import { colors } from "../constants/theme";
import { Chip } from "./Chip";

// `theme="dark"` opts into the Elemental Pokédex palette for this row's own
// label/note text - see Dropdown.tsx's header comment for why this exists
// (colors.textPrimary is a dark color meant for a light background).
export function ChipRow<T>({
  label,
  options,
  selectedId,
  getId,
  getLabel,
  onSelect,
  allowNone,
  noneLabel = "None",
  note,
  theme = "light",
}: {
  label: string;
  options: T[];
  selectedId: string | null;
  getId: (option: T) => string;
  getLabel: (option: T) => string;
  onSelect: (id: string | null) => void;
  allowNone?: boolean;
  noneLabel?: string;
  note?: string;
  theme?: "light" | "dark";
}) {
  const dark = theme === "dark";
  return (
    <View style={styles.section}>
      <Text style={[styles.label, dark && darkStyles.label]}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          {allowNone && (
            <Chip label={noneLabel} selected={selectedId === null} onPress={() => onSelect(null)} theme={theme} />
          )}
          {options.map((option) => {
            const id = getId(option);
            return (
              <Chip
                key={id}
                label={getLabel(option)}
                selected={selectedId === id}
                onPress={() => onSelect(id)}
                theme={theme}
              />
            );
          })}
        </View>
      </ScrollView>
      {note && <Text style={[styles.note, dark && darkStyles.note]}>{note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", color: colors.textPrimary, marginBottom: 6 },
  row: { flexDirection: "row" },
  note: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
});

const darkStyles = StyleSheet.create({
  label: { color: elementalColors.textMuted },
  note: { color: elementalColors.textFaint },
});
