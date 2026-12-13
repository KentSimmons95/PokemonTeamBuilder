import type { ReactNode } from "react";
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
  wrap = false,
  trailingAccessory,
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
  // Wraps chips onto multiple lines instead of horizontally scrolling -
  // for rows where every option must stay visible without swiping (the
  // brief's "field conditions must wrap without clipped choices"). Default
  // keeps the existing horizontal-scroll behavior so other ChipRow call
  // sites (Pokédex form selector, mechanics filters, ...) are unaffected.
  wrap?: boolean;
  // Rendered beside the label, e.g. an info button for the currently
  // selected option (mirrors Dropdown's own trailingAccessory, same
  // pattern as MoveInfoButton beside the Move dropdown).
  trailingAccessory?: ReactNode;
}) {
  const chips = (
    <>
      {allowNone && <Chip label={noneLabel} selected={selectedId === null} onPress={() => onSelect(null)} size={size} />}
      {options.map((option) => {
        const id = getId(option);
        return (
          <Chip key={id} label={getLabel(option)} selected={selectedId === id} onPress={() => onSelect(id)} size={size} />
        );
      })}
    </>
  );

  return (
    <View style={[styles.section, size === "sm" && styles.sectionSm]}>
      <View style={styles.labelRow}>
        <Text style={[styles.label, size === "sm" && styles.labelSm]}>{label}</Text>
        {trailingAccessory}
      </View>
      {wrap ? (
        <View style={[styles.row, styles.rowWrap]}>{chips}</View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.row}>{chips}</View>
        </ScrollView>
      )}
      {note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 12 },
  sectionSm: { marginBottom: 6 },
  labelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, marginBottom: 6 },
  labelSm: { fontSize: 11, marginBottom: 4 },
  row: { flexDirection: "row" },
  // Chip already supplies its own horizontal marginRight; wrapping only
  // needs an added vertical gap between lines.
  rowWrap: { flexWrap: "wrap", rowGap: 8 },
  note: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 4 },
});
