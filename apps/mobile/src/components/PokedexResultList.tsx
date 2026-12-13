// Renders a search_pokedex tool result as real artwork + type badges
// (UI_UX_Redesign.txt §8's "display Pokémon recommendations using existing
// artwork and type badges"; ARCHITECTURE.md §72), for any assistant reply
// backed by a real pokedex lookup rather than an unverified name-drop.
import type { PokemonType } from "@pokemon-champions/schemas";
import { StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../constants/sprites";
import { PokemonPortrait } from "./PokemonPortrait";
import { TypeBadgeRow } from "./TypeBadge";

interface PokedexForm {
  formId: string;
  name: string;
  isMega: boolean;
  types: PokemonType[];
}

interface PokedexMatch {
  pokemonId: string;
  name: string;
  dexNumber: number;
  forms: PokedexForm[];
}

function isPokedexMatches(value: unknown): value is PokedexMatch[] {
  return Array.isArray(value) && value.every((entry) => entry && typeof entry === "object" && Array.isArray((entry as PokedexMatch).forms));
}

export function PokedexResultList({ result }: { result: unknown }) {
  if (!isPokedexMatches(result) || result.length === 0) return null;

  return (
    <View style={styles.list}>
      {result.flatMap((pokemon) =>
        pokemon.forms.map((form) => (
          <View key={form.formId} style={styles.row}>
            <PokemonPortrait sprite={POKEMON_ICON_SPRITES[pokemon.pokemonId]} tintType={form.types[0]} size="md" />
            <View style={styles.body}>
              <Text style={styles.name} numberOfLines={1}>
                {form.name}
                {form.isMega ? " (Mega)" : ""}
              </Text>
              <TypeBadgeRow types={form.types} size="sm" />
            </View>
          </View>
        )),
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: spacing.sm, marginTop: spacing.sm },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
  },
  body: { flex: 1, gap: 4 },
  name: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
});
