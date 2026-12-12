import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { AppShell } from "../../../src/components/AppShell";
import { ScreenHeader } from "../../../src/components/ScreenHeader";
import { SegmentedControl } from "../../../src/components/SegmentedControl";
import { TypeBadgeRow } from "../../../src/components/TypeBadge";
import { elementalColors, fontFamily, radius } from "../../../src/constants/elementalTheme";
import { POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../../src/constants/sprites";
import { useTournamentUsage } from "../../../src/state/tournamentUsageContext";
import { resolvePokemonOrFormDisplay } from "../../../src/state/lookups";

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
            {snapshot.date ? ` · ${snapshot.date}` : ""} · last updated {lastUpdatedAt}
          </Text>
          {isRefreshing && (
            <ActivityIndicator size="small" color={elementalColors.primary} style={styles.updatingSpinner} />
          )}
        </View>
        <Text style={styles.disclaimer}>
          Auto-tracks the current largest completed tournament, refreshed weekly. Usage % is the real share of all{" "}
          {snapshot.publishedTeamCount} published teams that ran each Pokémon - no nature/Stat Point data is
          published by this source.
        </Text>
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
          contentContainerStyle={styles.listContent}
          renderItem={({ item: entry }) => {
            const display = resolvePokemonOrFormDisplay(entry.pokemonId);
            if (!display) return null;
            return (
              <Pressable style={styles.row} onPress={() => router.push(`/meta/tournaments/${entry.pokemonId}`)}>
                <Text style={styles.rank}>{entry.usageRank}</Text>
                {POKEMON_ICON_SPRITES[display.iconId] && (
                  <Image source={POKEMON_ICON_SPRITES[display.iconId]} style={styles.icon} resizeMode="contain" />
                )}
                <View style={styles.rowMain}>
                  <Text style={styles.formName}>{display.name}</Text>
                  <TypeBadgeRow types={display.types} size="sm" />
                </View>
                <Text style={styles.usagePercent}>{entry.usagePercent}%</Text>
              </Pressable>
            );
          }}
          ListFooterComponent={<AttributionFooter sourceUrl={snapshot.provenance.sourceUrl} />}
        />
      ) : (
        <FlatList
          data={snapshot.publishedTeams}
          keyExtractor={(team, i) => `${team.player}-${i}`}
          contentContainerStyle={styles.listContent}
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
                    >
                      {POKEMON_ICON_SPRITES[display.iconId] && (
                        <Image
                          source={POKEMON_ICON_SPRITES[display.iconId]}
                          style={styles.teamMemberIcon}
                          resizeMode="contain"
                        />
                      )}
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
    <Pressable onPress={() => Linking.openURL(sourceUrl)} style={styles.attribution}>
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
  disclaimer: { fontSize: 11, color: elementalColors.textFaint, marginTop: 4, lineHeight: 15 },
  subTabRow: { marginTop: 10 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: elementalColors.surface,
    borderWidth: 1,
    borderColor: elementalColors.border,
  },
  rank: { width: 20, fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, textAlign: "center" },
  icon: { width: 32, height: 32 },
  rowMain: { flex: 1, gap: 4 },
  formName: { fontSize: 14, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  usagePercent: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted },
  teamCard: {
    backgroundColor: elementalColors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    padding: 12,
    gap: 8,
  },
  teamHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  teamPlayer: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  teamRecord: { fontSize: 12, color: elementalColors.textMuted },
  teamRosterRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  teamMemberChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: elementalColors.raisedSurface,
  },
  teamMemberIcon: { width: 20, height: 20 },
  teamMemberText: { fontSize: 11, color: elementalColors.text },
  attribution: { paddingVertical: 16, alignItems: "center" },
  attributionText: { fontSize: 11, color: elementalColors.textFaint, textDecorationLine: "underline" },
});
