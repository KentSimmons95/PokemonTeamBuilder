import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ALL_POKEMON_TYPES, type PokemonType } from "@pokemon-champions/schemas";
import { ChipRow } from "../../src/components/ChipRow";
import { TypeBadgeRow } from "../../src/components/TypeBadge";
import { POKEMON_ICON_SPRITES } from "../../src/constants/sprites";
import { colors, radius } from "../../src/constants/theme";
import { FORMS_BY_POKEMON_ID, POKEMON } from "../../src/state/lookups";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const POKEMON_BY_DEX_NUMBER = [...POKEMON].sort((a, b) => a.dexNumber - b.dexNumber);

export default function PokedexListScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<PokemonType | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POKEMON_BY_DEX_NUMBER.filter((pokemon) => {
      if (q && !pokemon.name.toLowerCase().includes(q)) return false;
      if (typeFilter) {
        const baseForm = FORMS_BY_POKEMON_ID[pokemon.id]?.[0];
        if (!baseForm?.types.includes(typeFilter)) return false;
      }
      return true;
    });
  }, [query, typeFilter]);

  return (
    <View style={styles.container}>
      <View style={styles.filters}>
        <TextInput
          style={styles.search}
          placeholder="Search Pokémon…"
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
        <ChipRow
          label="Type"
          options={[...ALL_POKEMON_TYPES]}
          selectedId={typeFilter}
          getId={(t) => t}
          getLabel={(t) => capitalize(t)}
          allowNone
          noneLabel="All"
          onSelect={(t) => setTypeFilter(t as PokemonType | null)}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(pokemon) => pokemon.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: pokemon }) => {
          const form = FORMS_BY_POKEMON_ID[pokemon.id]?.[0];
          return (
            <Pressable style={styles.row} onPress={() => router.push(`/pokedex/${pokemon.id}`)}>
              {POKEMON_ICON_SPRITES[pokemon.id] && (
                <Image source={POKEMON_ICON_SPRITES[pokemon.id]} style={styles.icon} resizeMode="contain" />
              )}
              <Text style={styles.dexNumber}>#{String(pokemon.dexNumber).padStart(3, "0")}</Text>
              <Text style={styles.speciesName}>{pokemon.name}</Text>
              {form && <TypeBadgeRow types={form.types} size="sm" />}
            </Pressable>
          );
        }}
        ListEmptyComponent={<Text style={styles.empty}>No Pokémon match.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  filters: { padding: 16, paddingBottom: 4, gap: 8 },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: colors.textPrimary,
  },
  listContent: { paddingHorizontal: 16, paddingBottom: 24, gap: 8 },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  icon: { width: 32, height: 32 },
  dexNumber: { fontSize: 12, color: colors.textMuted, width: 36 },
  speciesName: { fontSize: 14, fontWeight: "600", flex: 1, color: colors.textPrimary },
  empty: { textAlign: "center", color: colors.textMuted, marginTop: 40 },
});
