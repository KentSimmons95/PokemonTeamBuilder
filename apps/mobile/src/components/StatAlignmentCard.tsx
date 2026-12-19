// Compact Stat Alignment picker (UI_DesignV2/Stats.png): replaces a
// permanently-visible 25-nature grid with a one-line summary of the current
// nature's effects, plus a bottom sheet for changing it (pick increase/
// decrease stat, see the resolved nature name, apply). The full NatureGrid
// matrix is retained inside the sheet as an optional expanded view, reusing
// the exact same component/data both the Editor and Calculator already share.
import { useState } from "react";
import Feather from "@expo/vector-icons/Feather";
import type { BoostableStatKey, StatAlignment } from "@pokemon-champions/schemas";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { AXIS_LABELS, AXIS_STATS, alignmentIdForStatPair, statPairForAlignmentId } from "../utils/statAlignmentGrid";
import { NatureGrid } from "./NatureGrid";

export function StatAlignmentCard({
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

  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [draftIncrease, setDraftIncrease] = useState<BoostableStatKey>("attack");
  const [draftDecrease, setDraftDecrease] = useState<BoostableStatKey>("attack");

  const openSheet = () => {
    const pair = statPairForAlignmentId(selectedId);
    setDraftIncrease(pair.increasedStat);
    setDraftDecrease(pair.decreasedStat);
    setExpanded(false);
    setOpen(true);
  };
  const close = () => setOpen(false);

  const previewId = alignmentIdForStatPair(draftIncrease, draftDecrease);
  const preview = byId[previewId];

  const apply = () => {
    onSelect(previewId);
    close();
  };

  return (
    <View style={styles.section}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.summaryCard}>
        <View style={styles.summaryHeader}>
          <Text style={styles.summaryName}>{selected?.name ?? "—"}</Text>
          <Pressable
            style={styles.changeButton}
            onPress={openSheet}
            accessibilityRole="button"
            accessibilityLabel={`Change ${label}`}
          >
            <Text style={styles.changeButtonText}>Change nature</Text>
            <Feather name="chevron-right" size={16} color={elementalColors.primary} />
          </Pressable>
        </View>

        {selected?.increasedStat && selected.decreasedStat ? (
          <View style={styles.effectRow}>
            <View style={[styles.effectChip, styles.effectChipUp]}>
              <Text style={styles.effectChipLabel}>↑ {AXIS_LABELS[selected.increasedStat]}</Text>
              <Text style={styles.effectChipValueUp}>+10%</Text>
            </View>
            <View style={[styles.effectChip, styles.effectChipDown]}>
              <Text style={styles.effectChipLabel}>↓ {AXIS_LABELS[selected.decreasedStat]}</Text>
              <Text style={styles.effectChipValueDown}>−10%</Text>
            </View>
          </View>
        ) : (
          <Text style={styles.neutralText}>Neutral — no stat changes</Text>
        )}
      </View>
      {note && <Text style={styles.note}>{note}</Text>}

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Choose nature</Text>
              <Pressable onPress={close} accessibilityRole="button" accessibilityLabel="Close">
                <Feather name="x" size={20} color={elementalColors.textMuted} />
              </Pressable>
            </View>

            <ScrollView keyboardShouldPersistTaps="handled">
              <Text style={[styles.axisLabel, styles.axisLabelUp]}>↑ Increase stat</Text>
              <View style={styles.statChipRow}>
                {AXIS_STATS.map((stat) => {
                  const isSelected = draftIncrease === stat;
                  return (
                    <Pressable
                      key={stat}
                      style={[styles.statChip, isSelected && styles.statChipSelectedUp]}
                      onPress={() => setDraftIncrease(stat)}
                      accessibilityRole="button"
                      accessibilityLabel={`Increase ${AXIS_LABELS[stat]}`}
                      aria-selected={isSelected}
                    >
                      <Text style={[styles.statChipText, isSelected && styles.statChipTextSelected]}>
                        {AXIS_LABELS[stat]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={[styles.axisLabel, styles.axisLabelDown]}>↓ Decrease stat</Text>
              <View style={styles.statChipRow}>
                {AXIS_STATS.map((stat) => {
                  const isSelected = draftDecrease === stat;
                  return (
                    <Pressable
                      key={stat}
                      style={[styles.statChip, isSelected && styles.statChipSelectedDown]}
                      onPress={() => setDraftDecrease(stat)}
                      accessibilityRole="button"
                      accessibilityLabel={`Decrease ${AXIS_LABELS[stat]}`}
                      aria-selected={isSelected}
                    >
                      <Text style={[styles.statChipText, isSelected && styles.statChipTextSelected]}>
                        {AXIS_LABELS[stat]}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <View style={styles.previewCard}>
                <Text style={styles.previewLabel}>Selected nature</Text>
                <Text style={styles.previewName}>{preview?.name}</Text>
                <Text style={styles.previewEffect}>
                  {preview?.increasedStat && preview.decreasedStat
                    ? `+ ${AXIS_LABELS[preview.increasedStat]} / − ${AXIS_LABELS[preview.decreasedStat]}`
                    : "No stat changes"}
                </Text>
              </View>

              <Pressable
                style={styles.expandToggle}
                onPress={() => setExpanded((v) => !v)}
                accessibilityRole="button"
                accessibilityLabel="Toggle full nature matrix"
              >
                <Text style={styles.expandToggleText}>{expanded ? "Hide all natures" : "View all natures"}</Text>
                <Feather name={expanded ? "chevron-up" : "chevron-down"} size={16} color={elementalColors.primary} />
              </Pressable>

              {expanded && (
                <NatureGrid
                  label="All natures"
                  alignments={alignments}
                  selectedId={previewId}
                  onSelect={(id) => {
                    const pair = statPairForAlignmentId(id);
                    setDraftIncrease(pair.increasedStat);
                    setDraftDecrease(pair.decreasedStat);
                  }}
                />
              )}
            </ScrollView>

            <Pressable style={styles.applyButton} onPress={apply} accessibilityRole="button" accessibilityLabel="Apply nature">
              <Text style={styles.applyButtonText}>Apply nature</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: spacing.md },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, marginBottom: 6 },

  summaryCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
  },
  summaryHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  summaryName: { fontSize: 17, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
  changeButton: { flexDirection: "row", alignItems: "center", gap: 2 },
  changeButtonText: { fontSize: 13, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.primary },

  effectRow: { flexDirection: "row", gap: spacing.sm, marginTop: spacing.sm },
  effectChip: { flex: 1, borderRadius: radius.sm, padding: spacing.sm },
  effectChipUp: { backgroundColor: elementalColors.successSoft },
  effectChipDown: { backgroundColor: elementalColors.dangerSoft },
  effectChipLabel: { fontSize: 12, fontFamily: fontFamily.medium, color: elementalColors.textMuted, marginBottom: 2 },
  effectChipValueUp: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.success },
  effectChipValueDown: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.danger },
  neutralText: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: spacing.sm },

  note: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 4 },

  backdrop: { flex: 1, backgroundColor: elementalColors.overlay, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: elementalColors.raisedSurface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    maxHeight: "85%",
    padding: 16,
  },
  sheetHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.md },
  sheetTitle: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },

  axisLabel: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, marginBottom: spacing.sm },
  axisLabelUp: { color: elementalColors.success },
  axisLabelDown: { color: elementalColors.danger, marginTop: spacing.md },
  statChipRow: { flexDirection: "row", gap: spacing.sm },
  statChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.surface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    alignItems: "center",
  },
  statChipSelectedUp: { backgroundColor: elementalColors.success, borderColor: elementalColors.success },
  statChipSelectedDown: { backgroundColor: elementalColors.danger, borderColor: elementalColors.danger },
  statChipText: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  statChipTextSelected: { color: elementalColors.onPrimary, fontWeight: "700", fontFamily: fontFamily.bold },

  previewCard: {
    marginTop: spacing.lg,
    backgroundColor: elementalColors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: "center",
  },
  previewLabel: { fontSize: 11, fontFamily: fontFamily.medium, color: elementalColors.textMuted },
  previewName: { fontSize: 20, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary, marginTop: 2 },
  previewEffect: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 2 },

  expandToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
    paddingVertical: spacing.md,
  },
  expandToggleText: { fontSize: 13, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },

  applyButton: {
    marginTop: spacing.md,
    backgroundColor: elementalColors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: "center",
  },
  applyButtonText: { fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.onPrimary },
});
