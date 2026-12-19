import Feather from "@expo/vector-icons/Feather";
import type { Move, MoveCategory } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";

// Icon per move category for the small indicator under a move's name -
// deliberately not reusing CategoryBadge's colored pill here, since the
// pill's job (a scannable color block) is redundant once this row already
// sits under a collapsible type-colored group header (brief: "remove
// redundant coloured dots when the type is already communicated by the
// group header" - extended to category once it's spelled out in words).
const CATEGORY_ICON: Record<MoveCategory, keyof typeof Feather.glyphMap> = {
  physical: "crosshair",
  special: "zap",
  status: "shield",
};

const CATEGORY_LABEL: Record<MoveCategory, string> = {
  physical: "Physical",
  special: "Special",
  status: "Status",
};

// Fixed width for POW/ACC/PP columns - shared with MoveColumnHeader so the
// header labels and every row's numbers line up in consistent columns.
export const MOVE_STAT_COL_WIDTH = 40;

function StatCell({ value, emphasize }: { value: number | null; emphasize?: boolean }) {
  return (
    <Text style={[styles.statCell, emphasize && styles.statCellEmphasis]} allowFontScaling>
      {value ?? "—"}
    </Text>
  );
}

export function MoveColumnHeader() {
  return (
    <View style={styles.headerRow}>
      <Text style={styles.headerName}>Move</Text>
      <Text style={styles.headerStat}>POW</Text>
      <Text style={styles.headerStat}>ACC</Text>
      <Text style={styles.headerStat}>PP</Text>
    </View>
  );
}

// A single learnset move: collapsed shows name, category and the POW/ACC/PP
// columns; tapping expands in place to reveal the move's full effect text
// and contact flag. Owns its own expand state (same standalone-state
// precedent as ExpandableCard/InfoDisclosure elsewhere in this app) so the
// parent list doesn't need to track which rows are open.
//
// Priority and targeting (single/spread/self/field) aren't part of this
// app's Move data model (see packages/schemas/src/move.ts) - rather than
// fabricate plausible-looking values, this row simply doesn't show them.
export function MoveRow({ move, isLast }: { move: Move; isLast?: boolean }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable
      style={[styles.row, !isLast && styles.rowDivider]}
      onPress={() => setExpanded((prev) => !prev)}
      accessibilityRole="button"
      accessibilityLabel={`${move.name}, ${CATEGORY_LABEL[move.category]} move`}
      aria-expanded={expanded}
    >
      <View style={styles.rowHeader}>
        <View style={styles.nameColumn}>
          <Text style={styles.name}>{move.name}</Text>
          <View style={styles.categoryRow}>
            <Feather name={CATEGORY_ICON[move.category]} size={11} color={elementalColors.textMuted} />
            <Text style={styles.categoryLabel}>{CATEGORY_LABEL[move.category]}</Text>
          </View>
        </View>
        <StatCell value={move.power} emphasize />
        <StatCell value={move.accuracy} />
        <StatCell value={move.pp} />
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={16}
          color={elementalColors.textMuted}
          style={styles.chevron}
        />
      </View>

      {expanded && (
        <View style={styles.detail}>
          <View style={styles.statTileRow}>
            <View style={styles.statTile}>
              <Text style={styles.statTileLabel}>Power</Text>
              <Text style={styles.statTileValue}>{move.power ?? "—"}</Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statTileLabel}>Accuracy</Text>
              <Text style={styles.statTileValue}>{move.accuracy ?? "—"}</Text>
            </View>
            <View style={styles.statTile}>
              <Text style={styles.statTileLabel}>PP</Text>
              <Text style={styles.statTileValue}>{move.pp}</Text>
            </View>
          </View>
          <Text style={styles.effectText}>{move.effectText}</Text>
          <View style={styles.contactRow}>
            <Text style={styles.contactLabel}>Makes contact</Text>
            <Text style={styles.contactValue}>{move.makesContact ? "Yes" : "No"}</Text>
          </View>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: spacing.sm,
    paddingBottom: 6,
  },
  headerName: { flex: 1, fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  headerStat: {
    width: MOVE_STAT_COL_WIDTH,
    fontSize: 11,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    textAlign: "right",
  },
  row: { paddingHorizontal: spacing.sm, paddingVertical: 10 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: elementalColors.border },
  rowHeader: { flexDirection: "row", alignItems: "center", gap: 8 },
  nameColumn: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontSize: 14, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.text },
  categoryRow: { flexDirection: "row", alignItems: "center", gap: 4 },
  categoryLabel: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  statCell: {
    width: MOVE_STAT_COL_WIDTH,
    fontSize: 13,
    fontFamily: fontFamily.regular,
    color: elementalColors.textMuted,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  statCellEmphasis: { fontFamily: fontFamily.bold, fontWeight: "700", color: elementalColors.text },
  chevron: { marginLeft: 2 },
  detail: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
    gap: 10,
  },
  statTileRow: { flexDirection: "row", gap: 8 },
  statTile: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
  },
  statTileLabel: { fontSize: 10, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginBottom: 2 },
  statTileValue: {
    fontSize: 15,
    fontFamily: fontFamily.bold,
    fontWeight: "700",
    color: elementalColors.text,
    fontVariant: ["tabular-nums"],
  },
  effectText: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text, lineHeight: 18 },
  contactRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
  },
  contactLabel: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  contactValue: { fontSize: 12, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.text },
});
