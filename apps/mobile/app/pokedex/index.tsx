import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ALL_POKEMON_TYPES, type Pokemon, type PokemonType } from "@pokemon-champions/schemas";
import { AppShell } from "../../src/components/AppShell";
import { Dropdown } from "../../src/components/Dropdown";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { TypeBadgeRow } from "../../src/components/TypeBadge";
import { POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../src/constants/sprites";
import { TYPE_COLORS } from "../../src/constants/typeColors";
import { TYPE_ICON_SPRITES } from "../../src/constants/typeIcons";
import { elementalColors, radius } from "../../src/constants/elementalTheme";
import { useLadderUsage } from "../../src/state/ladderUsageContext";
import { FORMS_BY_POKEMON_ID, POKEMON } from "../../src/state/lookups";

const header = (
  <ScreenHeader
    title="Pokédex"
    backgroundImage={require("../../assets/headers/pokedex-forest.webp")}
    pokemonOverlay={POKEMON_ARTWORK_SPRITES["venusaur"]}
  />
);

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

type SortMode = "dex" | "total" | "speed" | "usage";

const SORT_OPTIONS: Array<{ id: SortMode; label: string }> = [
  { id: "dex", label: "Dex #" },
  { id: "total", label: "Base stat total" },
  { id: "speed", label: "Speed" },
  { id: "usage", label: "Ladder usage" },
];

function statTotal(pokemon: Pokemon): number {
  const stats = FORMS_BY_POKEMON_ID[pokemon.id]?.[0]?.baseStats;
  if (!stats) return 0;
  return stats.hp + stats.attack + stats.defense + stats.specialAttack + stats.specialDefense + stats.speed;
}

function speedStat(pokemon: Pokemon): number {
  return FORMS_BY_POKEMON_ID[pokemon.id]?.[0]?.baseStats.speed ?? 0;
}

export default function PokedexListScreen() {
  const router = useRouter();
  const { snapshot: ladderSnapshot } = useLadderUsage();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<PokemonType | null>(null);
  const [megaOnly, setMegaOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("dex");

  const usageRankByPokemonId = useMemo(() => {
    const map = new Map<string, number>();
    for (const entry of ladderSnapshot.entries) map.set(entry.pokemonId, entry.usageRank);
    return map;
  }, [ladderSnapshot]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = POKEMON.filter((pokemon) => {
      if (q && !pokemon.name.toLowerCase().includes(q)) return false;
      const forms = FORMS_BY_POKEMON_ID[pokemon.id] ?? [];
      if (typeFilter && !forms[0]?.types.includes(typeFilter)) return false;
      if (megaOnly && !forms.some((form) => form.isMega)) return false;
      return true;
    });

    switch (sortMode) {
      case "total":
        return matches.sort((a, b) => statTotal(b) - statTotal(a));
      case "speed":
        return matches.sort((a, b) => speedStat(b) - speedStat(a));
      case "usage":
        return matches.sort((a, b) => {
          const rankA = usageRankByPokemonId.get(a.id) ?? Number.POSITIVE_INFINITY;
          const rankB = usageRankByPokemonId.get(b.id) ?? Number.POSITIVE_INFINITY;
          return rankA !== rankB ? rankA - rankB : a.dexNumber - b.dexNumber;
        });
      case "dex":
      default:
        return matches.sort((a, b) => a.dexNumber - b.dexNumber);
    }
  }, [query, typeFilter, megaOnly, sortMode, usageRankByPokemonId]);

  return (
    <AppShell active="pokedex" header={header}>
      <View style={styles.container}>
        <View style={styles.filters}>
          <TextInput
            style={styles.search}
            placeholder="Search Pokémon…"
            placeholderTextColor={elementalColors.textMuted}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
          <View style={styles.filterRow}>
            <View style={styles.filterItem}>
              <Dropdown
                label="Type"
                options={[...ALL_POKEMON_TYPES]}
                selectedId={typeFilter}
                getId={(t) => t}
                getLabel={(t) => capitalize(t)}
                getAccentColor={(t) => TYPE_COLORS[t]}
                getIcon={(t) => TYPE_ICON_SPRITES[t]}
                allowNone
                noneLabel="All"
                onSelect={(t) => setTypeFilter(t as PokemonType | null)}
                theme="dark"
              />
            </View>
            <View style={styles.filterItem}>
              <Dropdown
                label="Mega"
                options={[{ id: "mega", label: "Mega-capable only" }]}
                selectedId={megaOnly ? "mega" : null}
                getId={(o) => o.id}
                getLabel={(o) => o.label}
                searchable={false}
                allowNone
                noneLabel="All"
                onSelect={(id) => setMegaOnly(id === "mega")}
                theme="dark"
              />
            </View>
            <View style={styles.filterItem}>
              <Dropdown
                label="Sort by"
                options={SORT_OPTIONS}
                selectedId={sortMode}
                getId={(o) => o.id}
                getLabel={(o) => o.label}
                searchable={false}
                onSelect={(id) => setSortMode((id as SortMode) ?? "dex")}
                theme="dark"
              />
            </View>
          </View>
        </View>
        <FlatList
          data={filtered}
          keyExtractor={(pokemon) => pokemon.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item: pokemon }) => {
            const form = FORMS_BY_POKEMON_ID[pokemon.id]?.[0];
            const usageRank = usageRankByPokemonId.get(pokemon.id);
            return (
              <Pressable style={styles.row} onPress={() => router.push(`/pokedex/${pokemon.id}`)}>
                {POKEMON_ICON_SPRITES[pokemon.id] && (
                  <Image source={POKEMON_ICON_SPRITES[pokemon.id]} style={styles.icon} resizeMode="contain" />
                )}
                <Text style={styles.dexNumber}>#{String(pokemon.dexNumber).padStart(3, "0")}</Text>
                <Text style={styles.speciesName}>{pokemon.name}</Text>
                {sortMode === "total" && <Text style={styles.sortValue}>{statTotal(pokemon)}</Text>}
                {sortMode === "speed" && <Text style={styles.sortValue}>{speedStat(pokemon)}</Text>}
                {sortMode === "usage" && usageRank && <Text style={styles.sortValue}>#{usageRank}</Text>}
                {form && <TypeBadgeRow types={form.types} size="sm" />}
              </Pressable>
            );
          }}
          ListEmptyComponent={<Text style={styles.empty}>No Pokémon match.</Text>}
        />
      </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  filters: { padding: 16, paddingBottom: 4, gap: 8 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterItem: { flex: 1 },
  search: {
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: elementalColors.text,
  },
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
  icon: { width: 32, height: 32 },
  dexNumber: { fontSize: 12, color: elementalColors.textMuted, width: 36 },
  speciesName: { fontSize: 14, fontWeight: "600", flex: 1, color: elementalColors.text },
  sortValue: { fontSize: 12, fontWeight: "700", color: elementalColors.primary, marginRight: 4 },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40 },
});
