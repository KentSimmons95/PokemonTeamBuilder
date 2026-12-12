import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Image, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { AppShell } from "../../src/components/AppShell";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { TypeBadgeRow } from "../../src/components/TypeBadge";
import { elementalColors, fontFamily, radius } from "../../src/constants/elementalTheme";
import { POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../src/constants/sprites";
import { useLadderUsage } from "../../src/state/ladderUsageContext";
import { FORMS_BY_POKEMON_ID, ITEMS_BY_ID, POKEMON_BY_ID } from "../../src/state/lookups";

const header = (
  <ScreenHeader
    title="Meta"
    backgroundImage={require("../../assets/headers/meta-arena.webp")}
    pokemonOverlay={POKEMON_ARTWORK_SPRITES["lucario"]}
  />
);

const PAGE_SIZE = 50;

export default function LadderMetaListScreen() {
  const router = useRouter();
  const { snapshot, lastUpdatedAt, isRefreshing } = useLadderUsage();
  const [page, setPage] = useState(0);

  const ranked = useMemo(() => [...snapshot.entries].sort((a, b) => a.usageRank - b.usageRank), [snapshot]);
  const pageCount = Math.max(1, Math.ceil(ranked.length / PAGE_SIZE));
  const clampedPage = Math.min(page, pageCount - 1);
  const pageItems = ranked.slice(clampedPage * PAGE_SIZE, clampedPage * PAGE_SIZE + PAGE_SIZE);

  return (
    <AppShell active="meta" header={header}>
      <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.tabRow}>
          <View style={[styles.tab, styles.tabActive]}>
            <Text style={[styles.tabText, styles.tabTextActive]}>Ladder</Text>
          </View>
          <Pressable style={styles.tab} onPress={() => router.replace("/meta/tournaments")}>
            <Text style={styles.tabText}>Tournaments</Text>
          </Pressable>
        </View>
        <Text style={styles.title}>Ladder Meta</Text>
        <View style={styles.updatedRow}>
          <Text style={styles.subtitle}>
            {snapshot.format}, {snapshot.season} season · last updated {lastUpdatedAt}
          </Text>
          {isRefreshing && (
            <ActivityIndicator size="small" color={elementalColors.primary} style={styles.updatingSpinner} />
          )}
        </View>
        <Text style={styles.disclaimer}>
          Ranked by the source's own ladder ordering. Each item/ability/move/nature percentage is conditional on that
          Pokémon already being on the team (e.g. "of teams running it, X% gave it this item") - not an overall
          team-inclusion rate, which this source doesn't publish.
        </Text>
      </View>
      <View style={styles.pagerRow}>
        <Pressable
          style={[styles.pagerButton, clampedPage === 0 && styles.pagerButtonDisabled]}
          onPress={() => setPage((p) => Math.max(0, p - 1))}
          disabled={clampedPage === 0}
        >
          <Text style={styles.pagerButtonText}>◀ Prev</Text>
        </Pressable>
        <Text style={styles.pagerLabel}>
          {clampedPage * PAGE_SIZE + 1}-{Math.min(ranked.length, clampedPage * PAGE_SIZE + PAGE_SIZE)} of{" "}
          {ranked.length}
        </Text>
        <Pressable
          style={[styles.pagerButton, clampedPage >= pageCount - 1 && styles.pagerButtonDisabled]}
          onPress={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
          disabled={clampedPage >= pageCount - 1}
        >
          <Text style={styles.pagerButtonText}>Next ▶</Text>
        </Pressable>
      </View>
      <FlatList
        data={pageItems}
        keyExtractor={(entry) => entry.pokemonId}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: entry }) => {
          const pokemon = POKEMON_BY_ID[entry.pokemonId];
          const form = FORMS_BY_POKEMON_ID[entry.pokemonId]?.[0];
          if (!pokemon || !form) return null;
          const topItem = entry.itemUsage[0];
          return (
            <Pressable style={styles.row} onPress={() => router.push(`/meta/${entry.pokemonId}`)}>
              <Text style={styles.rank}>{entry.usageRank}</Text>
              {POKEMON_ICON_SPRITES[pokemon.id] && (
                <Image source={POKEMON_ICON_SPRITES[pokemon.id]} style={styles.icon} resizeMode="contain" />
              )}
              <View style={styles.rowMain}>
                <Text style={styles.formName}>{pokemon.name}</Text>
                <TypeBadgeRow types={form.types} size="sm" />
              </View>
              {topItem && (
                <Text style={styles.topItem}>
                  {ITEMS_BY_ID[topItem.id]?.name ?? topItem.id} {topItem.percent}%
                </Text>
              )}
            </Pressable>
          );
        }}
        ListFooterComponent={
          <Pressable onPress={() => Linking.openURL(snapshot.provenance.sourceUrl)} style={styles.attribution}>
            <Text style={styles.attributionText}>
              Ladder usage data via Pokemon Champions Battle Data (championsbattledata.com)
            </Text>
          </Pressable>
        }
      />
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  header: { padding: 16, paddingBottom: 8, gap: 4 },
  tabRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  tab: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: radius.md, backgroundColor: elementalColors.raisedSurface },
  tabActive: { backgroundColor: elementalColors.primary },
  tabText: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  tabTextActive: { color: elementalColors.onPrimary },
  title: { fontSize: 20, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  updatedRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  subtitle: { fontSize: 12, color: elementalColors.textMuted },
  updatingSpinner: { marginLeft: 2 },
  disclaimer: { fontSize: 11, color: elementalColors.textFaint, marginTop: 4, lineHeight: 15 },
  pagerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  pagerButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
  },
  pagerButtonDisabled: { opacity: 0.4 },
  pagerButtonText: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  pagerLabel: { fontSize: 12, color: elementalColors.textMuted },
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
  topItem: {
    fontSize: 11,
    fontWeight: "600",
    fontFamily: fontFamily.semiBold,
    color: elementalColors.textMuted,
    maxWidth: 110,
    textAlign: "right",
  },
  attribution: { paddingVertical: 16, alignItems: "center" },
  attributionText: { fontSize: 11, color: elementalColors.textFaint, textDecorationLine: "underline" },
});
