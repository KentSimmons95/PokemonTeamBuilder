// Generic collapse/expand disclaimer row (UI_UX_Redesign.txt §9's "concise
// summary + information button that reveals the full explanation") -
// generalizes CalculatorCaveat's pre-existing useState+Pressable pattern
// (ARCHITECTURE.md §63) so Ladder/Tournaments' near-duplicate disclaimer
// blocks and Calculator's caveat all share one implementation instead of
// three copies of the same toggle logic. Collapsed by default, same as
// the original - the full text is never dropped, just not forced onto the
// screen.
import Feather from "@expo/vector-icons/Feather";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily } from "../constants/elementalTheme";

export interface InfoDisclosureProps {
  summary: string;
  detail: string;
}

export function InfoDisclosure({ summary, detail }: InfoDisclosureProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable
      onPress={() => setExpanded((prev) => !prev)}
      style={styles.container}
      accessibilityRole="button"
      aria-expanded={expanded}
      accessibilityLabel={expanded ? "Hide details" : "Show details"}
    >
      <View style={styles.summaryRow}>
        <Feather name="info" size={12} color={elementalColors.textFaint} style={styles.icon} />
        <Text style={styles.summary}>
          {summary} <Text style={styles.link}>{expanded ? "Hide details" : "Show details"}</Text>
        </Text>
      </View>
      {expanded && <Text style={styles.detail}>{detail}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 8 },
  summaryRow: { flexDirection: "row", alignItems: "flex-start", gap: 5 },
  icon: { marginTop: 2 },
  summary: { flex: 1, fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, lineHeight: 16 },
  link: { color: elementalColors.primary, fontWeight: "700", fontFamily: fontFamily.bold },
  detail: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, lineHeight: 16, marginTop: 8 },
});
