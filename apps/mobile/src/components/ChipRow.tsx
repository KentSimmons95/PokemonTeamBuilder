import { ScrollView, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily } from "../constants/elementalTheme";
import { Chip } from "./Chip";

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
  size = "md",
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
  size?: "sm" | "md";
}) {
  return (
    <View style={[styles.section, size === "sm" && styles.sectionSm]}>
      <Text style={[styles.label, size === "sm" && styles.labelSm]}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          {allowNone && (
            <Chip label={noneLabel} selected={selectedId === null} onPress={() => onSelect(null)} size={size} />
          )}
          {options.map((option) => {
            const id = getId(option);
            return (
              <Chip
                key={id}
                label={getLabel(option)}
                selected={selectedId === id}
                onPress={() => onSelect(id)}
                size={size}
              />
            );
          })}
        </View>
      </ScrollView>
      {note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 12 },
  sectionSm: { marginBottom: 6 },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, marginBottom: 6 },
  labelSm: { fontSize: 11, marginBottom: 4 },
  row: { flexDirection: "row" },
  note: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 4 },
});
