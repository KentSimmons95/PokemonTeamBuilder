import { useLocalSearchParams } from "expo-router";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { LadderUsageShare } from "@pokemon-champions/schemas";
import { TypeBadgeRow } from "../../../src/components/TypeBadge";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES } from "../../../src/constants/sprites";
import { colors, radius } from "../../../src/constants/theme";
import { useTournamentUsage } from "../../../src/state/tournamentUsageContext";
import { ABILITIES_BY_ID, ITEMS_BY_ID, MOVES_BY_ID, resolvePokemonOrFormDisplay } from "../../../src/state/lookups";

function UsageRow({ label, percent }: { label: string; percent: number }) {
  return (
    <View style={styles.usageRow}>
      <Text style={styles.usageLabel}>{label}</Text>
      <View style={styles.usageBarTrack}>
        <View style={[styles.usageBarFill, { width: `${Math.min(100, percent)}%` }]} />
      </View>
      <Text style={styles.usagePercent}>{percent}%</Text>
    </View>
  );
}

function UsageSection({
  title,
  shares,
  nameOf,
}: {
  title: string;
  shares: LadderUsageShare[];
  nameOf: (id: string) => string;
}) {
  if (shares.length === 0) return null;
  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      {shares.map((share) => (
        <UsageRow key={share.id} label={nameOf(share.id)} percent={share.percent} />
      ))}
    </View>
  );
}

export default function TournamentMetaDetailScreen() {
  const { pokemonId } = useLocalSearchParams<{ pokemonId: string }>();
  const { snapshot, lastUpdatedAt } = useTournamentUsage();
  const entry = snapshot.entries.find((e) => e.pokemonId === pokemonId);
  const display = pokemonId ? resolvePokemonOrFormDisplay(pokemonId) : null;

  if (!entry || !display) {
    return (
      <View style={styles.container}>
        <Text style={styles.empty}>No tournament data for this Pokémon.</Text>
      </View>
    );
  }

  const artwork = MEGA_FORM_ARTWORK_SPRITES[pokemonId ?? ""] ?? POKEMON_ARTWORK_SPRITES[display.iconId];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        {artwork && <Image source={artwork} style={styles.artwork} resizeMode="contain" />}
        <Text style={styles.name}>{display.name}</Text>
        <TypeBadgeRow types={display.types} />
        <Text style={styles.rankText}>
          #{entry.usageRank} in {snapshot.tournamentName} · {entry.usagePercent}% of all{" "}
          {snapshot.publishedTeamCount} published teams
        </Text>
      </View>

      <UsageSection title="Moves" shares={entry.moveUsage} nameOf={(id) => MOVES_BY_ID[id]?.name ?? id} />
      <UsageSection title="Held items" shares={entry.itemUsage} nameOf={(id) => ITEMS_BY_ID[id]?.name ?? id} />
      <UsageSection title="Abilities" shares={entry.abilityUsage} nameOf={(id) => ABILITIES_BY_ID[id]?.name ?? id} />
      <UsageSection
        title="Common teammates"
        shares={entry.teammateUsage}
        nameOf={(id) => resolvePokemonOrFormDisplay(id)?.name ?? id}
      />

      <Text style={styles.sectionTitle}>Source</Text>
      <Text style={styles.note}>
        {snapshot.source} tournament, {snapshot.playerCount} players
        {snapshot.date ? `, ${snapshot.date}` : ""}, last updated {lastUpdatedAt}. {snapshot.provenance.notes}
      </Text>
      <Pressable onPress={() => Linking.openURL(snapshot.provenance.sourceUrl)}>
        <Text style={styles.link}>Pikalytics (pikalytics.com)</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
  header: { marginBottom: 12, gap: 6, alignItems: "center" },
  artwork: { width: 150, height: 150 },
  name: { fontSize: 22, fontWeight: "700", color: colors.textPrimary },
  rankText: { fontSize: 13, color: colors.textSecondary, textAlign: "center" },
  sectionTitle: { fontSize: 14, fontWeight: "700", color: colors.textPrimary, marginTop: 20, marginBottom: 8 },
  note: { fontSize: 11, color: colors.textMuted, lineHeight: 16 },
  usageRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 3 },
  usageLabel: { width: 110, fontSize: 12, color: colors.textPrimary },
  usageBarTrack: { flex: 1, height: 6, borderRadius: radius.sm, backgroundColor: colors.border, overflow: "hidden" },
  usageBarFill: { height: 6, borderRadius: radius.sm, backgroundColor: colors.primary },
  usagePercent: { width: 44, fontSize: 12, fontWeight: "700", color: colors.textSecondary, textAlign: "right" },
  link: { fontSize: 12, color: colors.primary, textDecorationLine: "underline", marginTop: 6 },
});
