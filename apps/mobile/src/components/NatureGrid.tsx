import type { BoostableStatKey, StatAlignment } from "@pokemon-champions/schemas";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily } from "../constants/elementalTheme";

// The 25 Stat Alignments laid out as the same 5x5 grid Champions itself
// shows: rows = the stat it increases, columns = the stat it decreases,
// in Atk/Def/SpA/SpD/Spe order on both axes (Speed last, not third - the
// generic mainline nature-grid convention orders it Atk/Def/Spe/SpA/SpD
// instead, confirmed different from Champions' own layout by direct
// user description of the real in-game grid). The diagonal (increase and
// decrease would be the same stat) is where the 5 neutral alignments go
// instead - that positioning isn't recoverable from the data alone (every
// neutral alignment has increasedStat/decreasedStat both null), so it's
// fixed here to match Champions' own layout.
const AXIS_STATS: BoostableStatKey[] = ["attack", "defense", "specialAttack", "specialDefense", "speed"];
const AXIS_LABELS: Record<BoostableStatKey, string> = {
  attack: "Atk",
  defense: "Def",
  specialAttack: "SpA",
  specialDefense: "SpD",
  speed: "Spe",
};

const GRID_IDS: string[][] = [
  ["hardy", "lonely", "adamant", "naughty", "brave"],
  ["bold", "docile", "impish", "lax", "relaxed"],
  ["modest", "mild", "bashful", "rash", "quiet"],
  ["calm", "gentle", "careful", "quirky", "sassy"],
  ["timid", "hasty", "jolly", "naive", "serious"],
];

export function NatureGrid({
  label,
  alignments,
  selectedId,
  onSelect,
  note,
}: {
  label: string;
  alignments: StatAlignment[];
  selectedId: string;
  onSelect: (id: string) => void;
  note?: string;
}) {
  const byId: Record<string, StatAlignment> = Object.fromEntries(alignments.map((a) => [a.id, a]));
  const selected = byId[selectedId];

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.label}>{label}</Text>
        {selected && <Text style={styles.selectedName}>{selected.name}</Text>}
      </View>
      <Text style={styles.axisCaption}>Rows raise a stat 10%, columns lower a stat 10%.</Text>

      <View style={styles.grid}>
        <View style={styles.row}>
          <View style={styles.cornerCell} />
          {AXIS_STATS.map((colStat) => (
            <View key={colStat} style={styles.headerCell}>
              <Text style={styles.headerCellText}>{AXIS_LABELS[colStat]}</Text>
            </View>
          ))}
        </View>
        {AXIS_STATS.map((rowStat, rowIndex) => (
          <View key={rowStat} style={styles.row}>
            <View style={styles.headerCell}>
              <Text style={styles.headerCellText}>{AXIS_LABELS[rowStat]}</Text>
            </View>
            {GRID_IDS[rowIndex].map((id, colIndex) => {
              const alignment = byId[id];
              const isNeutral = rowIndex === colIndex;
              const isSelected = id === selectedId;
              if (!alignment) return <View key={id} style={styles.cell} />;
              return (
                <Pressable
                  key={id}
                  style={[styles.cell, isNeutral && styles.cellNeutral, isSelected && styles.cellSelected]}
                  onPress={() => onSelect(id)}
                  accessibilityRole="button"
                  accessibilityLabel={alignment.name}
                  aria-selected={isSelected}
                >
                  <Text
                    style={[
                      styles.cellText,
                      isNeutral && styles.cellTextNeutral,
                      isSelected && styles.cellTextSelected,
                    ]}
                  >
                    {alignment.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>
      {note && <Text style={styles.note}>{note}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 12 },
  headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "baseline" },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginBottom: 2 },
  selectedName: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
  axisCaption: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginBottom: 6 },
  note: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 6 },
  grid: { gap: 3 },
  row: { flexDirection: "row", gap: 3 },
  cornerCell: { width: 32 },
  headerCell: { width: 32, alignItems: "center", justifyContent: "center" },
  headerCellText: { fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  cell: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    backgroundColor: elementalColors.raisedSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  cellNeutral: { backgroundColor: elementalColors.surface },
  cellSelected: { backgroundColor: elementalColors.primary },
  cellText: { fontSize: 10.5, color: elementalColors.text, fontWeight: "600", fontFamily: fontFamily.semiBold },
  cellTextNeutral: { color: elementalColors.textMuted, fontWeight: "500", fontFamily: fontFamily.medium },
  cellTextSelected: { color: elementalColors.onPrimary, fontWeight: "700", fontFamily: fontFamily.bold },
});
