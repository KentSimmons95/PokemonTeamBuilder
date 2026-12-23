import { useLocalSearchParams } from "expo-router";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import type { LadderUsageShare } from "@pokemon-champions/schemas";
import { DESKTOP_BREAKPOINT } from "../../../src/components/AppShell";
import { ResponsiveScreen } from "../../../src/components/ResponsiveScreen";
import { SectionCard } from "../../../src/components/SectionCard";
import { TypeBadgeRow } from "../../../src/components/TypeBadge";
import { elementalColors, fontFamily, radius } from "../../../src/constants/elementalTheme";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES } from "../../../src/constants/sprites";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { useTournamentUsage } from "../../../src/state/tournamentUsageContext";
import { ABILITIES_BY_ID, ITEMS_BY_ID, MOVES_BY_ID, resolvePokemonOrFormDisplay } from "../../../src/state/lookups";

function UsageRow({ label, percent }: { label: string; percent: number }) {
  return (
    <View style={styles.usageRow}>
      <Text style={styles.usageLabel}>{label}</Text>
      <View style={styles.usageBarTrack}>
        <View style={[styles.usageBarFill, { width: `${Math.min(100, percent)}%` }]} />
      </View>
      <Text style={styles.usagePercent}>{Math.round(percent)}%</Text>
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
    <SectionCard title={title}>
      {shares.map((share) => (
        <UsageRow key={share.id} label={nameOf(share.id)} percent={share.percent} />
      ))}
    </SectionCard>
  );
}

export default function TournamentMetaDetailScreen() {
  const { pokemonId } = useLocalSearchParams<{ pokemonId: string }>();
  const { snapshot, lastUpdatedAt } = useTournamentUsage();
  const bottomSafePadding = useBottomSafePadding();
  const entry = snapshot.entries.find((e) => e.pokemonId === pokemonId);
  const display = pokemonId ? resolvePokemonOrFormDisplay(pokemonId) : null;
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  if (!entry || !display) {
    return (
      <ResponsiveScreen maxWidth={820}>
        <View style={styles.container}>
          <Text style={styles.empty}>No tournament data for this Pokémon.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const artwork = MEGA_FORM_ARTWORK_SPRITES[pokemonId ?? ""] ?? POKEMON_ARTWORK_SPRITES[display.iconId];

  return (
    <ResponsiveScreen maxWidth={820}>
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}>
      <View style={styles.header}>
        {artwork && <Image source={artwork} style={styles.artwork} resizeMode="contain" />}
        <Text style={styles.name}>{display.name}</Text>
        <TypeBadgeRow types={display.types} />
        <Text style={styles.rankText}>
          #{entry.usageRank} in {snapshot.tournamentName} · {Math.round(entry.usagePercent)}% of all{" "}
          {snapshot.publishedTeamCount} published teams
        </Text>
      </View>

      <View style={isDesktop ? styles.usageGridDesktop : undefined}>
        <View style={isDesktop && styles.usageGridItemDesktop}>
          <UsageSection title="Moves" shares={entry.moveUsage} nameOf={(id) => MOVES_BY_ID[id]?.name ?? id} />
        </View>
        <View style={isDesktop && styles.usageGridItemDesktop}>
          <UsageSection title="Held items" shares={entry.itemUsage} nameOf={(id) => ITEMS_BY_ID[id]?.name ?? id} />
        </View>
        <View style={isDesktop && styles.usageGridItemDesktop}>
          <UsageSection title="Abilities" shares={entry.abilityUsage} nameOf={(id) => ABILITIES_BY_ID[id]?.name ?? id} />
        </View>
        <View style={isDesktop && styles.usageGridItemDesktop}>
          <UsageSection
            title="Common teammates"
            shares={entry.teammateUsage}
            nameOf={(id) => resolvePokemonOrFormDisplay(id)?.name ?? id}
          />
        </View>
      </View>

      <SectionCard title="Source">
        <Text style={styles.note}>
          {snapshot.source} tournament, {snapshot.playerCount} players
          {snapshot.date ? `, ${snapshot.date}` : ""}, last updated {lastUpdatedAt}. {snapshot.provenance.notes}
        </Text>
        <Pressable
          onPress={() => Linking.openURL(snapshot.provenance.sourceUrl)}
          accessibilityRole="link"
          accessibilityLabel="Pikalytics (pikalytics.com)"
        >
          <Text style={styles.link}>Pikalytics (pikalytics.com)</Text>
        </Pressable>
      </SectionCard>
    </ScrollView>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: 16, paddingBottom: 40 },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
  header: { marginBottom: 12, gap: 6, alignItems: "center" },
  artwork: { width: 150, height: 150 },
  name: { fontSize: 22, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  rankText: { fontSize: 13, color: elementalColors.textMuted, textAlign: "center" },
  // Desktop only (see isDesktop in the component) - same reasoning as
  // meta/[pokemonId].tsx's ladder equivalent: a 2x2 grid instead of 4
  // stacked single-column usage breakdowns.
  usageGridDesktop: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  usageGridItemDesktop: { width: "48%" },
  note: { fontSize: 11, color: elementalColors.textFaint, lineHeight: 16 },
  usageRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingVertical: 3 },
  usageLabel: { width: 110, fontSize: 12, color: elementalColors.text },
  usageBarTrack: {
    flex: 1,
    height: 6,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    overflow: "hidden",
  },
  usageBarFill: { height: 6, borderRadius: radius.sm, backgroundColor: elementalColors.primary },
  usagePercent: {
    width: 44,
    fontSize: 12,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    textAlign: "right",
  },
  link: { fontSize: 12, color: elementalColors.primary, textDecorationLine: "underline", marginTop: 6 },
});
