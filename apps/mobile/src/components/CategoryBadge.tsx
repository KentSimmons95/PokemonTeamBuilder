import { StyleSheet, Text, View } from "react-native";
import type { MoveCategory } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily } from "../constants/elementalTheme";
import { MOVE_CATEGORY_ABBREVIATIONS, MOVE_CATEGORY_COLORS } from "../constants/moveCategoryColors";

// Small colored pill for a move's category (Physical/Special/Status) -
// separate from TypeBadgeRow's type pill, since type and category are
// independent properties of a move. Mirrors TypeBadgeRow's badge/badgeSm
// sizing convention.
export function CategoryBadge({ category, size = "md" }: { category: MoveCategory; size?: "sm" | "md" }) {
  return (
    <View style={[styles.badge, size === "sm" && styles.badgeSm, { backgroundColor: MOVE_CATEGORY_COLORS[category] }]}>
      <Text style={[styles.text, size === "sm" && styles.textSm]}>{MOVE_CATEGORY_ABBREVIATIONS[category]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 7, paddingVertical: 3, borderRadius: 5 },
  badgeSm: { paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4 },
  // elementalColors.text (near-white), not onPrimary - onPrimary is tuned
  // for the light lavender primary fill, not these saturated category reds/
  // blues/grays, where a light label needs the opposite contrast pairing.
  text: { fontSize: 10, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  textSm: { fontSize: 9 },
});
