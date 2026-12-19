import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, spacing } from "../../constants/elementalTheme";
import { PokemonPortrait } from "../PokemonPortrait";
import type { MemberDisplay } from "./memberDisplay";

export interface LeadPairHeaderMember {
  display: MemberDisplay;
  role: string;
}

// Two Pokémon side by side with a "+" between them, each with its name and
// individual role caption underneath - the visual anchor of every
// recommendation card (BattleStrat_Leads.png mockup).
export function LeadPairHeader({ members, size = "lg" }: { members: LeadPairHeaderMember[]; size?: "md" | "lg" }) {
  return (
    <View style={styles.row}>
      {members.map((entry, index) => (
        <View key={entry.display.formId} style={styles.memberColumn}>
          <View style={styles.portraitWrap}>
            <PokemonPortrait sprite={entry.display.artwork} tintType={entry.display.types[0]} size={size} />
          </View>
          <Text style={styles.name} numberOfLines={1}>
            {entry.display.name}
          </Text>
          <Text style={styles.role} numberOfLines={1}>
            {entry.role}
          </Text>
          {index === 0 && members.length > 1 && <Text style={styles.plus}>+</Text>}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start", justifyContent: "center", gap: spacing.sm },
  memberColumn: { alignItems: "center", width: 110 },
  portraitWrap: { position: "relative" },
  plus: {
    position: "absolute",
    right: -(spacing.sm + 10),
    top: "35%",
    fontSize: 18,
    fontFamily: fontFamily.bold,
    fontWeight: "700",
    color: elementalColors.textMuted,
  },
  name: { marginTop: 6, fontSize: 13, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.text },
  role: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
});
