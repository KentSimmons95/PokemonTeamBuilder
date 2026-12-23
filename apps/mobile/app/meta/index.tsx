import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ActivityIndicator, FlatList, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { AppShell } from "../../src/components/AppShell";
import { InfoDisclosure } from "../../src/components/InfoDisclosure";
import { RankingCard } from "../../src/components/RankingCard";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { SegmentedControl } from "../../src/components/SegmentedControl";
import { elementalColors, fontFamily, radius } from "../../src/constants/elementalTheme";
import { POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../src/constants/sprites";
import { useBottomSafePadding } from "../../src/hooks/useBottomSafePadding";
import { useLadderUsage } from "../../src/state/ladderUsageContext";
import { FORMS_BY_POKEMON_ID, ITEMS_BY_ID, POKEMON_BY_ID } from "../../src/state/lookups";

const SOURCE_NAME = "Pokemon Champions Battle Data";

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
  const listBottomPadding = useBottomSafePadding();
  const [page, setPage] = useState(0);

  const ranked = useMemo(() => [...snapshot.entries].sort((a, b) => a.usageRank - b.usageRank), [snapshot]);
  const pageCount = Math.max(1, Math.ceil(ranked.length / PAGE_SIZE));
  const clampedPage = Math.min(page, pageCount - 1);
  const pageItems = ranked.slice(clampedPage * PAGE_SIZE, clampedPage * PAGE_SIZE + PAGE_SIZE);

  return (
    <AppShell active="meta" header={header}>
      <View style={styles.container}>
      <View style={styles.header}>
        <SegmentedControl
          options={[
            { id: "ladder", label: "Ladder" },
            { id: "tournaments", label: "Tournaments" },
          ]}
          selectedId="ladder"
          onSelect={(id) => {
            if (id === "tournaments") router.replace("/meta/tournaments");
          }}
        />
        <View style={styles.updatedRow}>
          <Text style={styles.subtitle}>
            {snapshot.format}, {snapshot.season} season · updated {lastUpdatedAt} · {SOURCE_NAME}
          </Text>
          {isRefreshing && (
            <ActivityIndicator size="small" color={elementalColors.primary} style={styles.updatingSpinner} />
          )}
        </View>
        <InfoDisclosure
          summary="Ranked by the source's own ladder ordering; item/ability/move/nature %s are conditional on usage, not overall inclusion."
          detail={
            'Each item/ability/move/nature percentage is conditional on that Pokémon already being on the team ' +
            '(e.g. "of teams running it, X% gave it this item") - not an overall team-inclusion rate, which this ' +
            "source doesn't publish."
          }
        />
      </View>
      <View style={styles.pagerRow}>
        <Pressable
          style={[styles.pagerButton, clampedPage === 0 && styles.pagerButtonDisabled]}
          onPress={() => setPage((p) => Math.max(0, p - 1))}
          disabled={clampedPage === 0}
          accessibilityRole="button"
          accessibilityLabel="Previous page"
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
          accessibilityRole="button"
          accessibilityLabel="Next page"
        >
          <Text style={styles.pagerButtonText}>Next ▶</Text>
        </Pressable>
      </View>
      <FlatList
        data={pageItems}
        keyExtractor={(entry) => entry.pokemonId}
        contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
        renderItem={({ item: entry }) => {
          const pokemon = POKEMON_BY_ID[entry.pokemonId];
          const form = FORMS_BY_POKEMON_ID[entry.pokemonId]?.[0];
          if (!pokemon || !form) return null;
          const topItem = [...entry.itemUsage].sort((a, b) => b.percent - a.percent)[0];
          return (
            <RankingCard
              rank={entry.usageRank}
              sprite={POKEMON_ICON_SPRITES[pokemon.id]}
              name={pokemon.name}
              types={form.types}
              topItemLabel={topItem ? ITEMS_BY_ID[topItem.id]?.name ?? topItem.id : undefined}
              topItemPercent={topItem?.percent}
              onPress={() => router.push(`/meta/${entry.pokemonId}`)}
            />
          );
        }}
        ListFooterComponent={
          <Pressable
            onPress={() => Linking.openURL(snapshot.provenance.sourceUrl)}
            style={styles.attribution}
            accessibilityRole="link"
            accessibilityLabel="Ladder usage data via Pokemon Champions Battle Data (championsbattledata.com)"
          >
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
  updatedRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 8 },
  subtitle: { fontSize: 12, color: elementalColors.textMuted },
  updatingSpinner: { marginLeft: 2 },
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
  attribution: { paddingVertical: 16, alignItems: "center" },
  attributionText: { fontSize: 11, color: elementalColors.textFaint, textDecorationLine: "underline" },
});
