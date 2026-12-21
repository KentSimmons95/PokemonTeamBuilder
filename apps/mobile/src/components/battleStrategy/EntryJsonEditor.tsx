import { useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../../constants/elementalTheme";
import { Button } from "../Button";

export interface EntryJsonEditorProps {
  title: string;
  initialValue: string;
  // Returns an error message to show (and keep editing), or null on success.
  onSave: (text: string) => string | null;
  onCancel: () => void;
}

// A single-entry JSON editor used for "create"/"edit" on any one array
// entry in a BattleStrategyDocument (one lead combination, matchup,
// threat, or variation) - deliberately per-entry, never a whole-document
// blob edit, so saving one entry can only ever touch that entry's own
// data (see battleStrategyEditing.ts).
export function EntryJsonEditor({ title, initialValue, onSave, onCancel }: EntryJsonEditorProps) {
  const [text, setText] = useState(initialValue);
  const [error, setError] = useState<string | null>(null);

  const handleSave = () => {
    const err = onSave(text);
    if (err) setError(err);
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <TextInput
        style={styles.textArea}
        value={text}
        onChangeText={setText}
        multiline
        autoCorrect={false}
        autoCapitalize="none"
        textAlignVertical="top"
      />
      {error && <Text style={styles.error}>{error}</Text>}
      <View style={styles.row}>
        <View style={styles.rowItem}>
          <Button label="Cancel" variant="secondary" onPress={onCancel} />
        </View>
        <View style={styles.rowItem}>
          <Button label="Save" onPress={handleSave} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  title: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  textArea: {
    minHeight: 220,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    backgroundColor: elementalColors.surface,
    color: elementalColors.text,
    padding: spacing.sm,
    fontSize: 12,
    fontFamily: "monospace",
  },
  error: { fontSize: 12, color: elementalColors.danger },
  row: { flexDirection: "row", gap: spacing.sm },
  rowItem: { flex: 1 },
});
