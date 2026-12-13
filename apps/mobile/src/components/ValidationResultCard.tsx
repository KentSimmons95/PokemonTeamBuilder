// Renders a validate_team tool result as a pass/fail banner + the same
// severity-colored issue list team/[teamId]/index.tsx already uses
// (ARCHITECTURE.md §72) - the assistant's "Team legality" suggested prompt
// answers into this instead of leaving the model to restate every issue as
// prose.
import type { ValidationIssue, ValidationResult } from "@pokemon-champions/schemas";
import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { countBySeverity } from "../state/validate";
import { StatusBadge } from "./StatusBadge";

const SEVERITY_COLOR: Record<ValidationIssue["severity"], string> = {
  error: elementalColors.danger,
  warning: elementalColors.warning,
  info: elementalColors.primary,
};

function isValidationResult(value: unknown): value is ValidationResult {
  return !!value && typeof value === "object" && Array.isArray((value as ValidationResult).issues);
}

export function ValidationResultCard({ result }: { result: unknown }) {
  if (!isValidationResult(result)) return null;
  const { errors, warnings } = countBySeverity(result);

  return (
    <View style={styles.card}>
      {errors > 0 ? (
        <StatusBadge tone="danger" label={`${errors} error${errors === 1 ? "" : "s"}`} size="sm" />
      ) : warnings > 0 ? (
        <StatusBadge tone="warning" label={`${warnings} warning${warnings === 1 ? "" : "s"}`} size="sm" />
      ) : (
        <StatusBadge tone="success" label="Legal" size="sm" />
      )}
      {result.issues.length > 0 && (
        <View style={styles.issues}>
          {result.issues.map((issue, index) => (
            <Text key={index} style={[styles.issueText, { color: SEVERITY_COLOR[issue.severity] }]}>
              • {issue.message}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: elementalColors.raisedSurface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: spacing.md,
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  issues: { gap: 4 },
  issueText: { fontSize: 12, fontFamily: fontFamily.regular, lineHeight: 16 },
});
