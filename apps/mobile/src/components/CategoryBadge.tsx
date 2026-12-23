import { StyleSheet, Text } from "react-native";
import type { MoveCategory } from "@pokemon-champions/schemas";
import { fontFamily } from "../constants/elementalTheme";
import { MOVE_CATEGORY_COLORS, MOVE_CATEGORY_LABELS } from "../constants/moveCategoryColors";

// A move's category (Physical/Special/Status) as a secondary, muted label -
// not a prominent pill, since it's secondary to the move's name (brief:
// "make the category a secondary visual element rather than a prominent
// badge", matching moveSelector.png's plain tinted text under the name).
export function CategoryBadge({ category, size = "md" }: { category: MoveCategory; size?: "sm" | "md" }) {
  return (
    <Text style={[styles.text, size === "sm" && styles.textSm, { color: MOVE_CATEGORY_COLORS[category] }]}>
      {MOVE_CATEGORY_LABELS[category]}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: { fontSize: 12, fontFamily: fontFamily.regular },
  textSm: { fontSize: 11 },
});
