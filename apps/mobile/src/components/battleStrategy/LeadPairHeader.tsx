import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, muteWithNavy, radius, spacing } from "../../constants/elementalTheme";
import { TYPE_COLORS } from "../../constants/typeColors";
import { PokemonPortrait } from "../PokemonPortrait";
import type { MemberDisplay } from "./memberDisplay";

export interface LeadPairHeaderMember {
  display: MemberDisplay;
  role: string;
}

// Two Pokémon side by side with a "+" between them, each with its name and
// individual role caption underneath - the visual anchor of every
// recommendation card (BattleStrat_Leads.png mockup). Columns are
// genuinely equal-width (flex: 1, not a fixed pixel width) so a long/Mega
// name has the same wrap budget on both sides; the name block has a fixed
// minHeight sized for 2 lines (rather than just "allow wrapping") so a
// one-line name on one side and a wrapped two-line name on the other don't
// push that column's role label to a different vertical offset than its
// neighbor - `row`'s alignItems: "flex-start" keeps both columns anchored
// at the same top edge regardless of how tall either one's content gets.
export function LeadPairHeader({ members, size = "lg" }: { members: LeadPairHeaderMember[]; size?: "md" | "lg" }) {
  return (
    <View style={styles.row}>
      {members.map((entry, index) => {
        const tint = muteWithNavy(TYPE_COLORS[entry.display.types[0]], 0.3);
        const border = muteWithNavy(TYPE_COLORS[entry.display.types[0]], 0.55);
        return (
          <View key={entry.display.formId} style={[styles.memberColumn, { backgroundColor: tint, borderColor: border }]}>
            <PokemonPortrait sprite={entry.display.artwork} tintType={entry.display.types[0]} size={size} />
            <Text style={styles.name} numberOfLines={2}>
              {entry.display.name}
            </Text>
            <Text style={styles.role} numberOfLines={1}>
              {entry.role}
            </Text>
            {index === 0 && members.length > 1 && <Text style={styles.plus}>+</Text>}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", justifyContent: "center", gap: spacing.sm },
  memberColumn: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    position: "relative",
    borderWidth: 1,
    borderRadius: radius.lg,
    paddingVertical: spacing.sm,
    paddingHorizontal: 4,
  },
  plus: {
    position: "absolute",
    right: -(spacing.sm / 2 + 6),
    top: "40%",
    fontSize: 18,
    fontFamily: fontFamily.bold,
    fontWeight: "700",
    color: elementalColors.textMuted,
  },
  name: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 16,
    minHeight: 32,
    fontFamily: fontFamily.semiBold,
    fontWeight: "600",
    color: elementalColors.text,
    textAlign: "center",
  },
  role: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
});
