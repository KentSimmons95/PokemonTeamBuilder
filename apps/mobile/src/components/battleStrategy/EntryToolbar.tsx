import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, View } from "react-native";
import { elementalColors, spacing } from "../../constants/elementalTheme";

export interface EntryToolbarProps {
  onEdit: () => void;
  onRemove: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

// Small manual create/edit/remove/reorder affordances for one array entry
// in a BattleStrategyDocument - rendered above its card rather than built
// into each card component, so LeadCombinationCard/MatchupCard stay
// display-focused.
export function EntryToolbar({ onEdit, onRemove, onMoveUp, onMoveDown }: EntryToolbarProps) {
  return (
    <View style={styles.row}>
      {onMoveUp && (
        <Pressable onPress={onMoveUp} accessibilityRole="button" accessibilityLabel="Move up" style={styles.button}>
          <Feather name="arrow-up" size={15} color={elementalColors.textMuted} />
        </Pressable>
      )}
      {onMoveDown && (
        <Pressable onPress={onMoveDown} accessibilityRole="button" accessibilityLabel="Move down" style={styles.button}>
          <Feather name="arrow-down" size={15} color={elementalColors.textMuted} />
        </Pressable>
      )}
      <Pressable onPress={onEdit} accessibilityRole="button" accessibilityLabel="Edit" style={styles.button}>
        <Feather name="edit-2" size={15} color={elementalColors.primary} />
      </Pressable>
      <Pressable onPress={onRemove} accessibilityRole="button" accessibilityLabel="Remove" style={styles.button}>
        <Feather name="trash-2" size={15} color={elementalColors.danger} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", gap: spacing.sm, justifyContent: "flex-end" },
  button: { padding: 4 },
});
