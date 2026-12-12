import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, spacing } from "../constants/elementalTheme";
import { Button, type ButtonProps } from "./Button";

export interface EmptyStateProps {
  title: string;
  message?: string;
  action?: Pick<ButtonProps, "label" | "onPress">;
}

export function EmptyState({ title, message, action }: EmptyStateProps) {
  return (
    <View style={styles.root}>
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
      {action && (
        <View style={styles.action}>
          <Button label={action.label} onPress={action.onPress} variant="secondary" />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignItems: "center", paddingVertical: spacing.xxl, paddingHorizontal: spacing.lg, gap: spacing.xs },
  title: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, textAlign: "center" },
  message: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted, textAlign: "center" },
  action: { marginTop: spacing.md },
});
