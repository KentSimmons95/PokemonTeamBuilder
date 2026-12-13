import type { Move } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { CategoryBadge } from "./CategoryBadge";
import { elementalColors, fontFamily } from "../constants/elementalTheme";
import { TYPE_COLORS } from "../constants/typeColors";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// A small (i) button next to a move slot's dropdown trigger, shown only once
// a move is picked. Opens a focused card with that move's full known detail
// (type/category/power/accuracy/pp/effect text).
export function MoveInfoButton({ move }: { move: Move | undefined }) {
  const [open, setOpen] = useState(false);
  if (!move) return null;

  const color = TYPE_COLORS[move.type];

  return (
    <>
      <Pressable
        style={styles.button}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${move.name} move details`}
      >
        <Text style={styles.buttonText}>ⓘ</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.card} onPress={() => {}}>
            <View style={[styles.cardHeader, { backgroundColor: color }]}>
              <View style={styles.cardTitleRow}>
                <Text style={styles.cardTitle}>{move.name}</Text>
                <CategoryBadge category={move.category} />
              </View>
              <Text style={styles.cardSubtitle}>{capitalize(move.type)}</Text>
            </View>
            <View style={styles.cardBody}>
              <DetailRow label="Power" value={move.power === null ? "—" : String(move.power)} />
              <DetailRow label="Accuracy" value={move.accuracy === null ? "—" : `${move.accuracy}%`} />
              <DetailRow label="PP" value={String(move.pp)} />
            </View>
            <View style={styles.effectText}>
              <Text style={styles.effectTextBody}>{move.effectText}</Text>
            </View>
            <Pressable style={styles.closeButton} onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel="Close">
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: elementalColors.raisedSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 16, color: elementalColors.textMuted, fontWeight: "700", fontFamily: fontFamily.bold },
  backdrop: {
    flex: 1,
    backgroundColor: elementalColors.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: 260,
    borderRadius: 14,
    backgroundColor: elementalColors.surface,
    overflow: "hidden",
  },
  cardHeader: { paddingHorizontal: 16, paddingVertical: 14 },
  cardTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  // elementalColors.text (near-white), not onPrimary - the header fill here
  // is a saturated move-type color (TYPE_COLORS), not the lavender primary
  // onPrimary is tuned for.
  cardTitle: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  cardSubtitle: { fontSize: 12, color: elementalColors.text, opacity: 0.9, marginTop: 2, fontFamily: fontFamily.regular },
  cardBody: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  detailRow: { flexDirection: "row", justifyContent: "space-between" },
  detailLabel: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  detailValue: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  effectText: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: elementalColors.border,
    paddingTop: 10,
  },
  effectTextBody: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text, lineHeight: 18 },
  closeButton: { alignItems: "center", paddingVertical: 12, borderTopWidth: 1, borderTopColor: elementalColors.border },
  closeButtonText: { fontSize: 14, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },
});
