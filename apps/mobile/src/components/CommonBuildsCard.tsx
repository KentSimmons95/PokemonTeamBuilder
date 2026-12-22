// Pokédex detail's "common builds" section (roadmap Phase B, §33) - pure
// presentation over the ladder usage data the Meta screen already fetches
// and caches (apps/mobile/src/state/ladderUsageContext.tsx). No new data
// model: if a Pokémon has no ladder usage entry, this renders nothing
// rather than a misleading "no data" placeholder for species real players
// never run. Tournament usage (tournamentUsageContext.tsx) used to have its
// own block here too, but the user found it redundant clutter on this
// screen - it's still shown on its own Meta > Tournaments tab, just not
// duplicated here.
import type { ImageSourcePropType } from "react-native";
import { useRouter } from "expo-router";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { LadderUsageShare } from "@pokemon-champions/schemas";
import { badgeTint, elementalColors, fontFamily, muteWithNavy, radius, spacing } from "../constants/elementalTheme";
import { ITEM_ICON_SPRITES } from "../constants/itemSprites";
import { TYPE_COLORS } from "../constants/typeColors";
import { TYPE_ICON_SPRITES } from "../constants/typeIcons";
import { useLadderUsage } from "../state/ladderUsageContext";
import { ABILITIES_BY_ID, ITEMS_BY_ID, MOVES_BY_ID } from "../state/lookups";

const TOP_N = 3;
// Moves get a deeper cut than items/abilities - the user found 3 too shallow
// once these rendered as scannable rows instead of a truncated text blob.
const MOVE_TOP_N = 5;

function topShares(shares: LadderUsageShare[], count = TOP_N): LadderUsageShare[] {
  return [...shares].sort((a, b) => b.percent - a.percent).slice(0, count);
}

// Shared bar row for items/abilities - a label, an icon when one exists, a
// proportional fill bar, and the raw percent, replacing the old
// "Name 42% · Name 31%" inline text list (hard to scan at a glance).
function UsageBarRow({
  icon,
  label,
  percent,
  barColor,
}: {
  icon?: ImageSourcePropType;
  label: string;
  percent: number;
  barColor: string;
}) {
  return (
    <View style={styles.usageRow}>
      {icon ? (
        <Image source={icon} style={styles.usageIcon} resizeMode="contain" />
      ) : (
        <View style={styles.usageIconPlaceholder} />
      )}
      <Text style={styles.usageLabel} numberOfLines={1}>
        {label}
      </Text>
      <View style={styles.usageBarTrack}>
        <View style={[styles.usageBarFill, { width: `${Math.min(100, percent)}%`, backgroundColor: barColor }]} />
      </View>
      <Text style={styles.usagePercent}>{percent}%</Text>
    </View>
  );
}

export interface CommonBuildsCardProps {
  pokemonId: string;
}

export function CommonBuildsCard({ pokemonId }: CommonBuildsCardProps) {
  const router = useRouter();
  const { snapshot: ladderSnapshot } = useLadderUsage();
  const ladderEntry = ladderSnapshot.entries.find((entry) => entry.pokemonId === pokemonId);

  if (!ladderEntry) return null;

  const topItems = topShares(ladderEntry.itemUsage);
  const topAbilities = topShares(ladderEntry.abilityUsage);
  const topMoves = topShares(ladderEntry.moveUsage, MOVE_TOP_N);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Common builds</Text>
      <Text style={styles.sourceLabel}>
        Ladder · rank #{ladderEntry.usageRank} · {ladderSnapshot.format}, {ladderSnapshot.season} season
      </Text>

      {topItems.length > 0 && (
        <View style={styles.subsection}>
          <Text style={styles.subsectionLabel}>Top items</Text>
          {topItems.map((share) => {
            const item = ITEMS_BY_ID[share.id];
            return (
              <UsageBarRow
                key={share.id}
                icon={item ? ITEM_ICON_SPRITES[item.id] : undefined}
                label={item?.name ?? share.id}
                percent={share.percent}
                barColor={elementalColors.primary}
              />
            );
          })}
        </View>
      )}

      {topAbilities.length > 0 && (
        <View style={styles.subsection}>
          <Text style={styles.subsectionLabel}>Top abilities</Text>
          {topAbilities.map((share) => (
            <UsageBarRow
              key={share.id}
              label={ABILITIES_BY_ID[share.id]?.name ?? share.id}
              percent={share.percent}
              barColor={elementalColors.accent}
            />
          ))}
        </View>
      )}

      {topMoves.length > 0 && (
        <View style={styles.subsection}>
          <Text style={styles.subsectionLabel}>Top moves</Text>
          {topMoves.map((share) => {
            const move = MOVES_BY_ID[share.id];
            const typeColor = move ? TYPE_COLORS[move.type] : elementalColors.primary;
            const typeIcon = move ? TYPE_ICON_SPRITES[move.type] : undefined;
            return (
              <View key={share.id} style={styles.moveRow}>
                <View style={[styles.moveTypeChip, { backgroundColor: muteWithNavy(typeColor, 0.32) }]}>
                  {typeIcon && <Image source={typeIcon} style={styles.moveTypeIcon} resizeMode="contain" />}
                  <Text style={[styles.moveName, { color: badgeTint(typeColor) }]} numberOfLines={1}>
                    {move?.name ?? share.id}
                  </Text>
                </View>
                <View style={styles.usageBarTrack}>
                  <View style={[styles.usageBarFill, { width: `${Math.min(100, share.percent)}%`, backgroundColor: typeColor }]} />
                </View>
                <Text style={styles.usagePercent}>{share.percent}%</Text>
              </View>
            );
          })}
        </View>
      )}

      <Pressable
        onPress={() => router.push(`/meta/${pokemonId}`)}
        accessibilityRole="link"
        accessibilityLabel="View full ladder entry"
      >
        <Text style={styles.link}>View full ladder entry →</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: 12,
  },
  title: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  sourceLabel: { fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  subsection: { gap: 4 },
  subsectionLabel: { fontSize: 11, fontFamily: fontFamily.semiBold, fontWeight: "600", color: elementalColors.textMuted, textTransform: "uppercase" },

  usageRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2 },
  usageIcon: { width: 20, height: 20 },
  usageIconPlaceholder: { width: 20, height: 20 },
  usageLabel: { width: 92, fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.text },
  usageBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    overflow: "hidden",
  },
  usageBarFill: { height: 6, borderRadius: radius.sm },
  usagePercent: {
    width: 36,
    fontSize: 12,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    textAlign: "right",
  },

  moveRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 2 },
  moveTypeChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    width: 100,
    borderRadius: radius.sm,
    paddingVertical: 3,
    paddingHorizontal: 6,
  },
  moveTypeIcon: { width: 12, height: 12 },
  moveName: { flex: 1, fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold },

  link: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary, marginTop: 4 },
});
