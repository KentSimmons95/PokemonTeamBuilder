import type { LeadRecommendation } from "@pokemon-champions/rules-engine";
import type { Team } from "@pokemon-champions/schemas";
import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, spacing } from "../../constants/elementalTheme";
import { LeadRecommendationCard } from "./LeadRecommendationCard";

// Shared by all three tabs (Best Leads/Matchups/Opponent Scout) - same
// engine output, same card, same "first one expanded as the default,
// everything else a collapsed alternative" presentation, per "reuse the
// same recommendation engine across all three tabs" rather than a
// different list layout per tab.
export function RecommendationList({
  recommendations,
  team,
  emptyText,
}: {
  recommendations: LeadRecommendation[];
  team: Team;
  emptyText: string;
}) {
  if (recommendations.length === 0) {
    return <Text style={styles.empty}>{emptyText}</Text>;
  }

  return (
    <View style={styles.list}>
      {recommendations.map((rec, index) => (
        <LeadRecommendationCard
          key={`${rec.memberIndexes[0]}-${rec.memberIndexes[1]}`}
          recommendation={rec}
          team={team}
          badgeLabel={index === 0 ? "Recommended default" : "Alternative lead"}
          badgeTone={index === 0 ? "primary" : "neutral"}
          defaultExpanded={index === 0}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm },
  empty: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted, textAlign: "center", paddingVertical: spacing.lg },
});
