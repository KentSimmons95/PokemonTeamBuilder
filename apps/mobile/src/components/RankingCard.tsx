// Meta screen's ranking row (UI_UX_Redesign.txt §9/§11; ARCHITECTURE.md
// §70) - §11's last deferred composite, built for real like §6 built
// PokemonListCard/SearchField. Larger type-tinted portrait (was a plain
// 32px icon), a labelled top-item usage bar (conditional %, same shape as
// meta/[pokemonId].tsx's own UsageRow - never relabel this as overall
// usage, per the brief's explicit caution), an optional trailing value
// chip for a source that *does* publish a real overall usage % (e.g.
// tournaments), and a chevron since tapping always navigates to the
// existing detail route rather than expanding inline.
import Feather from "@expo/vector-icons/Feather";
import type { ImageSourcePropType } from "react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { PokemonType } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";
import { PokemonPortrait } from "./PokemonPortrait";
import { TypeBadgeRow } from "./TypeBadge";

export interface RankingCardProps {
  rank: number;
  sprite?: ImageSourcePropType;
  name: string;
  types: readonly PokemonType[];
  topItemLabel?: string;
  topItemPercent?: number;
  trailingValue?: string;
  onPress: () => void;
}

export function RankingCard({
  rank,
  sprite,
  name,
  types,
  topItemLabel,
  topItemPercent,
  trailingValue,
  onPress,
}: RankingCardProps) {
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={`View ${name} ranking details`}>
      <Text style={styles.rank}>{rank}</Text>
      <PokemonPortrait sprite={sprite} tintType={types[0]} size="md" />
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <TypeBadgeRow types={types} size="sm" />
        {topItemLabel && topItemPercent !== undefined && (
          <View style={styles.itemRow}>
            <Text style={styles.itemLabel} numberOfLines={1}>
              Top item: {topItemLabel}
            </Text>
            <View style={styles.itemBarTrack}>
              <View style={[styles.itemBarFill, { width: `${Math.min(100, topItemPercent)}%` }]} />
            </View>
            <Text style={styles.itemPercent} numberOfLines={1}>
              {Math.round(topItemPercent)}%
            </Text>
          </View>
        )}
      </View>
      {trailingValue && (
        <Text style={styles.trailingValue} numberOfLines={1}>
          {trailingValue}
        </Text>
      )}
      <Feather name="chevron-right" size={18} color={elementalColors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
  },
  rank: { width: 20, fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, textAlign: "center" },
  body: { flex: 1, minWidth: 0, gap: 5 },
  name: { fontSize: 15, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  itemRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  itemLabel: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted, flexShrink: 1 },
  itemBarTrack: {
    flex: 1,
    height: 5,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    overflow: "hidden",
  },
  itemBarFill: { height: 5, borderRadius: radius.sm, backgroundColor: elementalColors.primary },
  itemPercent: { width: 32, fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, textAlign: "right" },
  trailingValue: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
});
