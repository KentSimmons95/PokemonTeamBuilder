import type { Move } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { CategoryBadge } from "./CategoryBadge";
import { colors } from "../constants/theme";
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
      <Pressable style={styles.button} onPress={() => setOpen(true)}>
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
            <Pressable style={styles.closeButton} onPress={() => setOpen(false)}>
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
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 16, color: colors.textSecondary, fontWeight: "700" },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: 260,
    borderRadius: 14,
    backgroundColor: colors.background,
    overflow: "hidden",
  },
  cardHeader: { paddingHorizontal: 16, paddingVertical: 14 },
  cardTitleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  cardTitle: { fontSize: 16, fontWeight: "700", color: colors.onPrimary },
  cardSubtitle: { fontSize: 12, color: colors.onPrimary, opacity: 0.9, marginTop: 2 },
  cardBody: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  detailRow: { flexDirection: "row", justifyContent: "space-between" },
  detailLabel: { fontSize: 13, color: colors.textSecondary },
  detailValue: { fontSize: 13, fontWeight: "700", color: colors.textPrimary },
  effectText: {
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 10,
  },
  effectTextBody: { fontSize: 13, color: colors.textPrimary, lineHeight: 18 },
  closeButton: { alignItems: "center", paddingVertical: 12, borderTopWidth: 1, borderTopColor: colors.border },
  closeButtonText: { fontSize: 14, fontWeight: "600", color: colors.primary },
});
