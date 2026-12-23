import { useLocalSearchParams } from "expo-router";
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { DESKTOP_BREAKPOINT } from "../../src/components/AppShell";
import { ResponsiveScreen } from "../../src/components/ResponsiveScreen";
import { SectionCard } from "../../src/components/SectionCard";
import { TypeBadgeRow } from "../../src/components/TypeBadge";
import { elementalColors, fontFamily, radius } from "../../src/constants/elementalTheme";
import { POKEMON_ARTWORK_SPRITES } from "../../src/constants/sprites";
import { useBottomSafePadding } from "../../src/hooks/useBottomSafePadding";
import { useLadderUsage } from "../../src/state/ladderUsageContext";
import {
  ABILITIES_BY_ID,
  FORMS_BY_POKEMON_ID,
  ITEMS_BY_ID,
  MOVES_BY_ID,
  POKEMON_BY_ID,
  STAT_ALIGNMENTS_BY_ID,
} from "../../src/state/lookups";
import type { LadderUsageShare } from "@pokemon-champions/schemas";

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
  return (
    <SectionCard title={title}>
      {shares.map((share) => (
        <UsageRow key={share.id} label={nameOf(share.id)} percent={share.percent} />
      ))}
    </SectionCard>
  );
}

const STAT_ABBREVIATIONS = ["HP", "Atk", "Def", "SpA", "SpD", "Spe"] as const;

export default function LadderMetaDetailScreen() {
  const { pokemonId } = useLocalSearchParams<{ pokemonId: string }>();
  const { snapshot, lastUpdatedAt } = useLadderUsage();
  const bottomSafePadding = useBottomSafePadding();
  const entry = snapshot.entries.find((e) => e.pokemonId === pokemonId);
  const pokemon = POKEMON_BY_ID[pokemonId ?? ""];
  const form = FORMS_BY_POKEMON_ID[pokemonId ?? ""]?.[0];
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_BREAKPOINT;

  if (!entry || !pokemon || !form) {
    return (
      <ResponsiveScreen maxWidth={820}>
        <View style={styles.container}>
          <Text style={styles.empty}>No ladder data for this Pokémon.</Text>
        </View>
      </ResponsiveScreen>
    );
  }

  const artwork = POKEMON_ARTWORK_SPRITES[pokemon.id];

  return (
    <ResponsiveScreen maxWidth={820}>
    <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}>
      <View style={styles.header}>
        {artwork && <Image source={artwork} style={styles.artwork} resizeMode="contain" />}
        <Text style={styles.name}>{pokemon.name}</Text>
        <TypeBadgeRow types={form.types} />
        <Text style={styles.rankText}>Ladder rank #{entry.usageRank} · last updated {lastUpdatedAt}</Text>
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
            title="Natures"
            shares={entry.statAlignmentUsage}
            nameOf={(id) => STAT_ALIGNMENTS_BY_ID[id]?.name ?? id}
          />
        </View>
      </View>

      <SectionCard title="Stat Point spreads">
        {entry.statPointsUsage.map((spread, i) => {
          const values = [
            spread.points.hp,
            spread.points.attack,
            spread.points.defense,
            spread.points.specialAttack,
            spread.points.specialDefense,
            spread.points.speed,
          ];
          return (
            <View key={i} style={styles.spreadRow}>
              <Text style={styles.spreadText}>
                {values.map((v, j) => `${STAT_ABBREVIATIONS[j]} ${v}`).join(" / ")}
              </Text>
              <Text style={styles.usagePercent}>{spread.percent}%</Text>
            </View>
          );
        })}
      </SectionCard>

      {entry.teammatePokemonIds.length > 0 && (
        <SectionCard title="Common teammates">
          <View style={styles.teammateRow}>
            {entry.teammatePokemonIds.map((id) => (
              <Text key={id} style={styles.teammateChip}>
                {POKEMON_BY_ID[id]?.name ?? id}
              </Text>
            ))}
          </View>
          <Text style={styles.note}>Ranked by the source; no usage percentage is published for teammates.</Text>
        </SectionCard>
      )}

      <SectionCard title="Source">
        <Text style={styles.note}>
          {snapshot.format}, {snapshot.season} season, generated {snapshot.generatedAt}. {snapshot.provenance.notes}
        </Text>
        <Pressable
          onPress={() => Linking.openURL(snapshot.provenance.sourceUrl)}
          accessibilityRole="link"
          accessibilityLabel="Pokemon Champions Battle Data (championsbattledata.com)"
        >
          <Text style={styles.link}>Pokemon Champions Battle Data (championsbattledata.com)</Text>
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
  rankText: { fontSize: 13, color: elementalColors.textMuted },
  // Desktop only (see isDesktop in the component) - 4 single-column usage
  // breakdowns stacked top-to-bottom wastes the extra desktop width; a 2x2
  // grid reads better and keeps each section's own bars at a readable width.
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
  spreadRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 3 },
  spreadText: { fontSize: 12, color: elementalColors.text, flex: 1 },
  teammateRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  teammateChip: {
    fontSize: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: elementalColors.raisedSurface,
    color: elementalColors.text,
  },
  link: { fontSize: 12, color: elementalColors.primary, textDecorationLine: "underline", marginTop: 6 },
});
