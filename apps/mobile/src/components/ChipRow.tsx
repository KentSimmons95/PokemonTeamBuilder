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
}) {
  return (
    <View style={styles.section}>
      <Text style={styles.label}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={styles.row}>
          {allowNone && <Chip label={noneLabel} selected={selectedId === null} onPress={() => onSelect(null)} />}
          {options.map((option) => {
            const id = getId(option);
            return (
              <Chip key={id} label={getLabel(option)} selected={selectedId === id} onPress={() => onSelect(id)} />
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
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, marginBottom: 6 },
  row: { flexDirection: "row" },
  note: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 4 },
});
