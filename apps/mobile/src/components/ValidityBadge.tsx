import { StyleSheet, Text, View } from "react-native";
import type { ValidationResult } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily } from "../constants/elementalTheme";
import { countBySeverity } from "../state/validate";

export function ValidityBadge({ result }: { result: ValidationResult }) {
  const { errors, warnings } = countBySeverity(result);

  if (errors > 0) {
    return (
      <View style={[styles.badge, styles.error]}>
        <Text style={styles.text}>{errors} error{errors === 1 ? "" : "s"}</Text>
      </View>
    );
  }
  if (warnings > 0) {
    return (
      <View style={[styles.badge, styles.warning]}>
        <Text style={styles.text}>{warnings} warning{warnings === 1 ? "" : "s"}</Text>
      </View>
    );
  }
  return (
    <View style={[styles.badge, styles.valid]}>
      <Text style={styles.text}>Valid</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  error: { backgroundColor: elementalColors.danger },
  warning: { backgroundColor: elementalColors.warning },
  valid: { backgroundColor: elementalColors.success },
  text: { color: elementalColors.background, fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold },
});
