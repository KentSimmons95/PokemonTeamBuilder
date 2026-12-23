import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { ALL_POKEMON_TYPES, type Pokemon, type PokemonType } from "@pokemon-champions/schemas";
import { AppShell, DESKTOP_BREAKPOINT } from "../../src/components/AppShell";
import { Chip } from "../../src/components/Chip";
import { Dropdown } from "../../src/components/Dropdown";
import { FilterChip } from "../../src/components/FilterChip";
import { PokemonGridCard } from "../../src/components/PokemonGridCard";
import { PokemonListCard } from "../../src/components/PokemonListCard";
import { ScreenHeader } from "../../src/components/ScreenHeader";
import { SearchField } from "../../src/components/SearchField";
import { SegmentedControl } from "../../src/components/SegmentedControl";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../../src/constants/sprites";
import { TYPE_COLORS } from "../../src/constants/typeColors";
import { TYPE_ICON_SPRITES } from "../../src/constants/typeIcons";
import { elementalColors, fontFamily } from "../../src/constants/elementalTheme";
import { useBottomSafePadding } from "../../src/hooks/useBottomSafePadding";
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
type ViewMode = "list" | "grid";

const SORT_OPTIONS: Array<{ id: SortMode; label: string }> = [
  { id: "dex", label: "Dex #" },
  { id: "total", label: "Base stat total" },
  { id: "speed", label: "Speed" },
  { id: "usage", label: "Ladder usage" },
];

const VIEW_OPTIONS: Array<{ id: ViewMode; label: string }> = [
  { id: "list", label: "List" },
  { id: "grid", label: "Grid" },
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
  const { width } = useWindowDimensions();
  const { snapshot: ladderSnapshot } = useLadderUsage();
  const listBottomPadding = useBottomSafePadding();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<PokemonType | null>(null);
  const [megaOnly, setMegaOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>("dex");
  const [viewMode, setViewMode] = useState<ViewMode>("list");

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

  function trailingValueFor(pokemon: Pokemon): string | undefined {
    if (sortMode === "total") return String(statTotal(pokemon));
    if (sortMode === "speed") return String(speedStat(pokemon));
    if (sortMode === "usage") {
      const rank = usageRankByPokemonId.get(pokemon.id);
      return rank ? `#${rank}` : undefined;
    }
    return undefined;
  }

  const hasActiveFilters = typeFilter !== null || megaOnly;
  const numColumns = viewMode === "grid" ? (width >= DESKTOP_BREAKPOINT ? 3 : 2) : 1;

  return (
    <AppShell active="pokedex" header={header}>
      <View style={styles.container}>
        <View style={styles.filters}>
          <SearchField placeholder="Search Pokémon…" value={query} onChangeText={setQuery} />
          <View style={styles.filterRow}>
            <View style={styles.filterItem}>
              <Dropdown
                label="Type"
                compact
                options={[...ALL_POKEMON_TYPES]}
                selectedId={typeFilter}
                getId={(t) => t}
                getLabel={(t) => capitalize(t)}
                getAccentColor={(t) => TYPE_COLORS[t]}
                getIcon={(t) => TYPE_ICON_SPRITES[t]}
                allowNone
                noneLabel="All"
                onSelect={(t) => setTypeFilter(t as PokemonType | null)}
              />
            </View>
            <View style={styles.filterItem}>
              <Dropdown
                label="Sort by"
                compact
                options={SORT_OPTIONS}
                selectedId={sortMode}
                getId={(o) => o.id}
                getLabel={(o) => o.label}
                searchable={false}
                onSelect={(id) => setSortMode((id as SortMode) ?? "dex")}
              />
            </View>
            <Chip label="Mega only" selected={megaOnly} onPress={() => setMegaOnly(!megaOnly)} />
          </View>
          {hasActiveFilters && (
            <View style={styles.activeFilterRow}>
              {typeFilter && (
                <FilterChip
                  label={capitalize(typeFilter)}
                  accentColor={TYPE_COLORS[typeFilter]}
                  onClear={() => setTypeFilter(null)}
                />
              )}
              {megaOnly && <FilterChip label="Mega only" onClear={() => setMegaOnly(false)} />}
            </View>
          )}
          <SegmentedControl options={VIEW_OPTIONS} selectedId={viewMode} onSelect={setViewMode} variant="subtle" />
        </View>
        <FlatList
          key={`${viewMode}-${numColumns}`}
          data={filtered}
          keyExtractor={(pokemon) => pokemon.id}
          numColumns={numColumns}
          columnWrapperStyle={numColumns > 1 ? styles.gridRow : undefined}
          contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
          renderItem={({ item: pokemon }) => {
            const form = FORMS_BY_POKEMON_ID[pokemon.id]?.[0];
            const forms = FORMS_BY_POKEMON_ID[pokemon.id] ?? [];
            if (!form) return null;
            const megaForm = forms.find((f) => f.isMega);
            const badge = megaForm ? "mega" : forms.length > 1 ? "forms" : null;
            // While "Mega only" is active, every visible row already has a
            // Mega form (that's the filter) - show it instead of the base
            // sprite so the list actually reflects what's being filtered on.
            // No dedicated small Mega icon spritesheet exists, so the list
            // view reuses the same full-artwork source the grid/hero cards
            // already fall back to elsewhere.
            const megaArtwork = megaOnly && megaForm ? MEGA_FORM_ARTWORK_SPRITES[megaForm.id] : undefined;

            if (viewMode === "grid") {
              return (
                <PokemonGridCard
                  dexNumber={pokemon.dexNumber}
                  name={pokemon.name}
                  types={form.types}
                  artwork={megaArtwork ?? POKEMON_ARTWORK_SPRITES[pokemon.id]}
                  badge={badge}
                  trailingValue={trailingValueFor(pokemon)}
                  onPress={() => router.push(`/pokedex/${pokemon.id}`)}
                />
              );
            }

            return (
              <PokemonListCard
                dexNumber={pokemon.dexNumber}
                name={pokemon.name}
                sprite={megaArtwork ?? POKEMON_ICON_SPRITES[pokemon.id]}
                types={form.types}
                trailingValue={trailingValueFor(pokemon)}
                onPress={() => router.push(`/pokedex/${pokemon.id}`)}
              />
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
  // "center", not "flex-end" - Dropdown's own root View carries a
  // marginBottom:12 (for vertical stacking elsewhere) that isn't part of
  // its visible content, so flex-end here was aligning the bare "Mega
  // only" Chip to that invisible trailing margin instead of to the
  // dropdowns' actual trigger boxes, making it sit ~12px too low.
  filterRow: { flexDirection: "row", flexWrap: "wrap", rowGap: 8, columnGap: 8, alignItems: "center" },
  filterItem: { minWidth: 100, flexGrow: 1 },
  activeFilterRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 8 },
  gridRow: { gap: 12 },
  empty: { textAlign: "center", color: elementalColors.textMuted, marginTop: 40, fontFamily: fontFamily.regular },
});
