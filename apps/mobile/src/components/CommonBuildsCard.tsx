// Pokédex detail's "common builds" section (roadmap Phase B, §33) - pure
// presentation over the ladder/tournament usage data the Meta screens
// already fetch and cache (apps/mobile/src/state/ladderUsageContext.tsx /
// tournamentUsageContext.tsx). No new data model: if a Pokémon has no
// usage entry in either snapshot, this renders nothing rather than a
// misleading "no data" placeholder for species real players never run.
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { LadderUsageShare } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { useLadderUsage } from "../state/ladderUsageContext";
import { ABILITIES_BY_ID, ITEMS_BY_ID, MOVES_BY_ID } from "../state/lookups";
import { useTournamentUsage } from "../state/tournamentUsageContext";

const TOP_N = 3;

function topShares(shares: LadderUsageShare[], nameOf: (id: string) => string): string {
  return [...shares]
    .sort((a, b) => b.percent - a.percent)
    .slice(0, TOP_N)
    .map((share) => `${nameOf(share.id)} ${share.percent}%`)
    .join(" · ");
}

export interface CommonBuildsCardProps {
  pokemonId: string;
}

export function CommonBuildsCard({ pokemonId }: CommonBuildsCardProps) {
  const router = useRouter();
  const { snapshot: ladderSnapshot } = useLadderUsage();
  const { snapshot: tournamentSnapshot } = useTournamentUsage();

  const ladderEntry = ladderSnapshot.entries.find((entry) => entry.pokemonId === pokemonId);
  const tournamentEntry = tournamentSnapshot.entries.find((entry) => entry.pokemonId === pokemonId);

  if (!ladderEntry && !tournamentEntry) return null;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Common builds</Text>

      {ladderEntry && (
        <View style={styles.sourceBlock}>
          <Text style={styles.sourceLabel}>
            Ladder · rank #{ladderEntry.usageRank} · {ladderSnapshot.format}, {ladderSnapshot.season} season
          </Text>
          <Text style={styles.row}>Items: {topShares(ladderEntry.itemUsage, (id) => ITEMS_BY_ID[id]?.name ?? id)}</Text>
          <Text style={styles.row}>
            Abilities: {topShares(ladderEntry.abilityUsage, (id) => ABILITIES_BY_ID[id]?.name ?? id)}
          </Text>
          <Text style={styles.row}>Moves: {topShares(ladderEntry.moveUsage, (id) => MOVES_BY_ID[id]?.name ?? id)}</Text>
          <Pressable
            onPress={() => router.push(`/meta/${pokemonId}`)}
            accessibilityRole="link"
            accessibilityLabel="View full ladder entry"
          >
            <Text style={styles.link}>View full ladder entry →</Text>
          </Pressable>
        </View>
      )}

      {tournamentEntry && (
        <View style={styles.sourceBlock}>
          <Text style={styles.sourceLabel}>
            {tournamentSnapshot.tournamentName} · {tournamentEntry.usagePercent}% of published teams
            {tournamentSnapshot.date ? ` · ${tournamentSnapshot.date}` : ""}
          </Text>
          <Text style={styles.row}>
            Items: {topShares(tournamentEntry.itemUsage, (id) => ITEMS_BY_ID[id]?.name ?? id)}
          </Text>
          <Text style={styles.row}>
            Abilities: {topShares(tournamentEntry.abilityUsage, (id) => ABILITIES_BY_ID[id]?.name ?? id)}
          </Text>
          <Pressable
            onPress={() => router.push(`/meta/tournaments/${pokemonId}`)}
            accessibilityRole="link"
            accessibilityLabel="View full tournament entry"
          >
            <Text style={styles.link}>View full tournament entry →</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    padding: spacing.md,
    gap: spacing.sm,
    marginBottom: 12,
  },
  title: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  sourceBlock: { gap: 2 },
  sourceLabel: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    marginBottom: 2,
  },
  row: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.text },
  link: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary, marginTop: 4 },
});
