// Sprite-labeled horizontal bar chart for the Analysis screen's speed
// tiers (previously a plain ranked list of numbers) - per the product
// spec's "graph team members... with sprites, calculated Speed, rankings,
// ties" direction. Bars are sized relative to the fastest entry in the
// list passed in; this component doesn't know about meta-opponent
// benchmarks yet (that needs the meta-data wiring in roadmap Phase B/C),
// so for now it only ever renders the current team's own members.
import type { SpeedTierEntry } from "@pokemon-champions/rules-engine";
import { Image, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../constants/sprites";
import { FORMS_BY_ID } from "../state/lookups";

export interface SpeedTierChartProps {
  entries: SpeedTierEntry[];
}

export function SpeedTierChart({ entries }: SpeedTierChartProps) {
  const maxSpeed = Math.max(1, ...entries.map((entry) => entry.speed));

  return (
    <View style={styles.container}>
      {entries.map((entry, rank) => {
        const form = entry.formId ? FORMS_BY_ID[entry.formId] : undefined;
        const sprite = form ? POKEMON_ICON_SPRITES[form.pokemonId] : undefined;
        const isTied =
          entries[rank - 1]?.speed === entry.speed || entries[rank + 1]?.speed === entry.speed;
        const barWidthPercent = Math.max(2, (entry.speed / maxSpeed) * 100);

        return (
          <View key={entry.memberIndex} style={styles.row}>
            <Text style={styles.rank}>{rank + 1}</Text>
            {sprite ? (
              <Image source={sprite} style={styles.icon} resizeMode="contain" />
            ) : (
              <View style={styles.iconPlaceholder} />
            )}
            <View style={styles.barArea}>
              <View style={styles.nameRow}>
                <Text style={styles.name} numberOfLines={1}>
                  {form?.name ?? "Empty slot"}
                </Text>
                {isTied && (
                  <View style={styles.tieBadge}>
                    <Text style={styles.tieBadgeText}>TIE</Text>
                  </View>
                )}
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${barWidthPercent}%` }]} />
              </View>
            </View>
            <Text style={styles.speedValue}>{entry.speed}</Text>
          </View>
        );
      })}
    </View>
  );
}

const ICON_SIZE = 32;

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  row: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  rank: { width: 16, fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, textAlign: "center" },
  icon: { width: ICON_SIZE, height: ICON_SIZE },
  iconPlaceholder: { width: ICON_SIZE, height: ICON_SIZE },
  barArea: { flex: 1, gap: 3 },
  nameRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  name: { fontSize: 12, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text, flexShrink: 1 },
  tieBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: radius.pill,
    backgroundColor: elementalColors.warning,
  },
  tieBadgeText: { fontSize: 9, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.background },
  barTrack: { height: 10, borderRadius: radius.pill, backgroundColor: elementalColors.raisedSurface, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: radius.pill, backgroundColor: elementalColors.primary },
  speedValue: { width: 36, fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary, textAlign: "right" },
});
