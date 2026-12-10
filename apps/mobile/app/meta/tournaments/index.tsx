import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { AppShell } from "../../../src/components/AppShell";
import { TypeBadgeRow } from "../../../src/components/TypeBadge";
import { POKEMON_ICON_SPRITES } from "../../../src/constants/sprites";
import { colors, radius } from "../../../src/constants/theme";
import { useTournamentUsage } from "../../../src/state/tournamentUsageContext";
import { resolvePokemonOrFormDisplay } from "../../../src/state/lookups";

type ViewMode = "usage" | "teams";

export default function TournamentMetaListScreen() {
  const router = useRouter();
  const { snapshot, lastUpdatedAt, isRefreshing } = useTournamentUsage();
  const [viewMode, setViewMode] = useState<ViewMode>("usage");

  const ranked = useMemo(() => [...snapshot.entries].sort((a, b) => a.usageRank - b.usageRank), [snapshot]);

  return (
    <AppShell active="meta">
      <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.tabRow}>
          <Pressable style={styles.tab} onPress={() => router.replace("/meta")}>
            <Text style={styles.tabText}>Ladder</Text>
          </Pressable>
          <View style={[styles.tab, styles.tabActive]}>
            <Text style={[styles.tabText, styles.tabTextActive]}>Tournaments</Text>
          </View>
        </View>
        <Text style={styles.title}>{snapshot.tournamentName}</Text>
        <View style={styles.updatedRow}>
          <Text style={styles.subtitle}>
            {snapshot.source} · {snapshot.playerCount} players
            {snapshot.date ? ` · ${snapshot.date}` : ""} · last updated {lastUpdatedAt}
          </Text>
          {isRefreshing && <ActivityIndicator size="small" style={styles.updatingSpinner} />}
        </View>
        <Text style={styles.disclaimer}>
          Auto-tracks the current largest completed tournament, refreshed weekly. Usage % is the real share of all{" "}
          {snapshot.publishedTeamCount} published teams that ran each Pokémon - no nature/Stat Point data is
          published by this source.
        </Text>
        <View style={styles.subTabRow}>
          <Pressable
            style={[styles.subTab, viewMode === "usage" && styles.subTabActive]}
            onPress={() => setViewMode("usage")}
          >
            <Text style={[styles.subTabText, viewMode === "usage" && styles.subTabTextActive]}>By Pokémon</Text>
          </Pressable>
          <Pressable
            style={[styles.subTab, viewMode === "teams" && styles.subTabActive]}
            onPress={() => setViewMode("teams")}
          >
            <Text style={[styles.subTabText, viewMode === "teams" && styles.subTabTextActive]}>
              Full Teams ({snapshot.publishedTeams.length})
            </Text>
          </Pressable>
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
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: 16, paddingBottom: 8, gap: 4 },
  tabRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: radius.md, backgroundColor: colors.surface },
  tabActive: { backgroundColor: colors.primary },
  tabText: { fontSize: 13, fontWeight: "700", color: colors.textPrimary },
  tabTextActive: { color: colors.onPrimary },
  title: { fontSize: 18, fontWeight: "700", color: colors.textPrimary },
  updatedRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  subtitle: { fontSize: 12, color: colors.textSecondary },
  updatingSpinner: { marginLeft: 2 },
  disclaimer: { fontSize: 11, color: colors.textMuted, marginTop: 4, lineHeight: 15 },
  subTabRow: { flexDirection: "row", gap: 8, marginTop: 10 },
  subTab: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: radius.md, backgroundColor: colors.surface },
  subTabActive: { backgroundColor: colors.border },
  subTabText: { fontSize: 12, fontWeight: "700", color: colors.textSecondary },
  subTabTextActive: { color: colors.textPrimary },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  rank: { width: 20, fontSize: 13, fontWeight: "700", color: colors.textMuted, textAlign: "center" },
  icon: { width: 32, height: 32 },
  rowMain: { flex: 1, gap: 4 },
  formName: { fontSize: 14, fontWeight: "600", color: colors.textPrimary },
  usagePercent: { fontSize: 13, fontWeight: "700", color: colors.textSecondary },
  teamCard: { backgroundColor: colors.surface, borderRadius: radius.md, padding: 12, gap: 8 },
  teamHeaderRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  teamPlayer: { fontSize: 14, fontWeight: "700", color: colors.textPrimary },
  teamRecord: { fontSize: 12, color: colors.textSecondary },
  teamRosterRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  teamMemberChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: colors.background,
  },
  teamMemberIcon: { width: 20, height: 20 },
  teamMemberText: { fontSize: 11, color: colors.textPrimary },
  attribution: { paddingVertical: 16, alignItems: "center" },
  attributionText: { fontSize: 11, color: colors.textMuted, textDecorationLine: "underline" },
});
