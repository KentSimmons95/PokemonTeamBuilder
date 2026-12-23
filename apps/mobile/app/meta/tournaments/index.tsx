import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { AppShell } from "../../../src/components/AppShell";
import { InfoDisclosure } from "../../../src/components/InfoDisclosure";
import { PokemonPortrait } from "../../../src/components/PokemonPortrait";
import { RankingCard } from "../../../src/components/RankingCard";
import { ScreenHeader } from "../../../src/components/ScreenHeader";
import { SegmentedControl } from "../../../src/components/SegmentedControl";
import { elementalColors, fontFamily, radius } from "../../../src/constants/elementalTheme";
import { POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../../src/constants/sprites";
import { useBottomSafePadding } from "../../../src/hooks/useBottomSafePadding";
import { useTournamentUsage } from "../../../src/state/tournamentUsageContext";
import { ITEMS_BY_ID, resolvePokemonOrFormDisplay } from "../../../src/state/lookups";

const SOURCE_NAME = "Pikalytics";

const header = (
  <ScreenHeader
    title="Meta"
    backgroundImage={require("../../../assets/headers/meta-arena.webp")}
    pokemonOverlay={POKEMON_ARTWORK_SPRITES["lucario"]}
  />
);

type ViewMode = "usage" | "teams";

export default function TournamentMetaListScreen() {
  const router = useRouter();
  const { snapshot, lastUpdatedAt, isRefreshing } = useTournamentUsage();
  const [viewMode, setViewMode] = useState<ViewMode>("usage");
  const listBottomPadding = useBottomSafePadding();

  const ranked = useMemo(() => [...snapshot.entries].sort((a, b) => a.usageRank - b.usageRank), [snapshot]);

  return (
    <AppShell active="meta" header={header}>
      <View style={styles.container}>
      <View style={styles.header}>
        <SegmentedControl
          options={[
            { id: "ladder", label: "Ladder" },
            { id: "tournaments", label: "Tournaments" },
          ]}
          selectedId="tournaments"
          onSelect={(id) => {
            if (id === "ladder") router.replace("/meta");
          }}
        />
        <Text style={styles.title}>{snapshot.tournamentName}</Text>
        <View style={styles.updatedRow}>
          <Text style={styles.subtitle}>
            {snapshot.source} · {snapshot.playerCount} players
            {snapshot.date ? ` · ${snapshot.date}` : ""} · updated {lastUpdatedAt} · stats via {SOURCE_NAME}
          </Text>
          {isRefreshing && (
            <ActivityIndicator size="small" color={elementalColors.primary} style={styles.updatingSpinner} />
          )}
        </View>
        <InfoDisclosure
          summary="Auto-tracks the current largest completed tournament, refreshed weekly."
          detail={
            `Usage % is the real share of all ${snapshot.publishedTeamCount} published teams that ran each ` +
            "Pokémon - no nature/Stat Point data is published by this source."
          }
        />
        <View style={styles.subTabRow}>
          <SegmentedControl
            variant="subtle"
            options={[
              { id: "usage", label: "By Pokémon" },
              { id: "teams", label: `Full Teams (${snapshot.publishedTeams.length})` },
            ]}
            selectedId={viewMode}
            onSelect={setViewMode}
          />
        </View>
      </View>

      {viewMode === "usage" ? (
        <FlatList
          data={ranked}
          keyExtractor={(entry) => entry.pokemonId}
          contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
          renderItem={({ item: entry }) => {
            const display = resolvePokemonOrFormDisplay(entry.pokemonId);
            if (!display) return null;
            const topItem = [...entry.itemUsage].sort((a, b) => b.percent - a.percent)[0];
            return (
              <RankingCard
                rank={entry.usageRank}
                sprite={POKEMON_ICON_SPRITES[display.iconId]}
                name={display.name}
                types={display.types}
                topItemLabel={topItem ? ITEMS_BY_ID[topItem.id]?.name ?? topItem.id : undefined}
                topItemPercent={topItem?.percent}
                trailingValue={`${Math.round(entry.usagePercent)}%`}
                onPress={() => router.push(`/meta/tournaments/${entry.pokemonId}`)}
              />
            );
          }}
          ListFooterComponent={<AttributionFooter sourceUrl={snapshot.provenance.sourceUrl} />}
        />
      ) : (
        <FlatList
          data={snapshot.publishedTeams}
          keyExtractor={(team, i) => `${team.player}-${i}`}
          contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
          renderItem={({ item: team }) => (
            <View style={styles.teamCard}>
              <View style={styles.teamHeaderRow}>
                <Text style={styles.teamPlayer}>{team.player}</Text>
                {team.record && <Text style={styles.teamRecord}>{team.record}</Text>}
              </View>
              <View style={styles.teamRosterRow}>
                {team.pokemonIds.map((id) => {
                  const display = resolvePokemonOrFormDisplay(id);
                  if (!display) return null;
                  return (
                    <Pressable
                      key={id}
                      style={styles.teamMemberChip}
                      onPress={() => router.push(`/meta/tournaments/${id}`)}
                      accessibilityRole="button"
                      accessibilityLabel={`View ${display.name} tournament usage`}
                    >
                      <PokemonPortrait sprite={POKEMON_ICON_SPRITES[display.iconId]} tintType={display.types[0]} size="sm" />
                      <Text style={styles.teamMemberText}>{display.name}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          )}
          ListFooterComponent={<AttributionFooter sourceUrl={snapshot.provenance.sourceUrl} />}
        />
      )}
      </View>
    </AppShell>
  );
}

function AttributionFooter({ sourceUrl }: { sourceUrl: string }) {
  return (
    <Pressable
      onPress={() => Linking.openURL(sourceUrl)}
      style={styles.attribution}
      accessibilityRole="link"
      accessibilityLabel="Tournament data via Pikalytics (pikalytics.com)"
    >
      <Text style={styles.attributionText}>Tournament data via Pikalytics (pikalytics.com)</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  header: { padding: 16, paddingBottom: 8, gap: 4 },
  title: { fontSize: 18, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginTop: 8 },
  updatedRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  subtitle: { fontSize: 12, color: elementalColors.textMuted },
  updatingSpinner: { marginLeft: 2 },
  subTabRow: { marginTop: 10 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 8 },
  teamCard: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.md,
    padding: 12,
    gap: 8,
  },
  teamHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  teamPlayer: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  teamRecord: { fontSize: 12, color: elementalColors.textMuted },
  teamRosterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  teamMemberChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: elementalColors.raisedSurface,
  },
  teamMemberText: { fontSize: 11, color: elementalColors.text },
  attribution: { paddingVertical: 16, alignItems: "center" },
  attributionText: { fontSize: 11, color: elementalColors.textFaint, textDecorationLine: "underline" },
});
