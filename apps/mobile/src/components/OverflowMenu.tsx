// Small anchored action menu for a card's destructive/secondary actions
// (design doc: "move destructive actions into a labelled overflow menu
// with confirmation"). Deliberately its own tiny modal rather than reusing
// Dropdown.tsx, which is built for searchable value pickers, not a short
// list of one-shot actions.
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";

export interface OverflowMenuAction {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

export function OverflowMenu({ actions }: { actions: OverflowMenuAction[] }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        onPress={(event) => {
          event.stopPropagation();
          setOpen(true);
        }}
        style={styles.trigger}
        hitSlop={8}
        accessibilityLabel="More actions"
        accessibilityRole="button"
      >
        <View style={styles.dot} />
        <View style={styles.dot} />
        <View style={styles.dot} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            {actions.map((action) => (
              <Pressable
                key={action.label}
                style={styles.actionRow}
                onPress={() => {
                  setOpen(false);
                  action.onPress();
                }}
                accessibilityRole="button"
                accessibilityLabel={action.label}
              >
                <Text style={[styles.actionText, action.destructive && styles.actionTextDestructive]}>
                  {action.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  trigger: { flexDirection: "row", gap: 3, padding: spacing.sm, alignItems: "center", justifyContent: "center" },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: elementalColors.textMuted },
  backdrop: { flex: 1, backgroundColor: elementalColors.overlay, justifyContent: "flex-end" },
  sheet: {
    backgroundColor: elementalColors.raisedSurface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    paddingVertical: spacing.sm,
    paddingBottom: spacing.xl,
  },
  actionRow: { paddingVertical: spacing.md, paddingHorizontal: spacing.lg },
  actionText: { fontSize: 15, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  actionTextDestructive: { color: elementalColors.danger },
});
