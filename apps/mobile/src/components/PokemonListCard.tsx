// Pokédex list row (UI_UX_Redesign.txt §6/§11; ARCHITECTURE.md §69) - §66's
// remaining deferred composite, built for real. Larger type-tinted portrait,
// name+dex on one row, TypeBadgeRow on its own line below (never squeezed
// inline next to the name, per the brief's explicit instruction), trailing
// sort-metric value + chevron. No card border, same precedent as §63/§67's
// "drop border on repeated card lists".
import Feather from "@expo/vector-icons/Feather";
import type { ImageSourcePropType } from "react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { PokemonType } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";
import { PokemonPortrait } from "./PokemonPortrait";
import { TypeBadgeRow } from "./TypeBadge";

export interface PokemonListCardProps {
  dexNumber: number;
  name: string;
  sprite?: ImageSourcePropType;
  types: readonly PokemonType[];
  trailingValue?: string;
  onPress: () => void;
}

export function PokemonListCard({ dexNumber, name, sprite, types, trailingValue, onPress }: PokemonListCardProps) {
  return (
    <Pressable style={styles.row} onPress={onPress} accessibilityRole="button" accessibilityLabel={`View ${name} details`}>
      <PokemonPortrait sprite={sprite} tintType={types[0]} size="md" />
      <View style={styles.body}>
        <View style={styles.nameRow}>
          <Text style={styles.dexNumber}>#{String(dexNumber).padStart(3, "0")}</Text>
          <Text style={styles.name} numberOfLines={1}>
            {name}
          </Text>
        </View>
        <TypeBadgeRow types={types} size="sm" style={styles.typeBadgeRow} />
      </View>
      {trailingValue && <Text style={styles.trailingValue}>{trailingValue}</Text>}
      <Feather name="chevron-right" size={18} color={elementalColors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
  },
  body: { flex: 1, minWidth: 0 },
  nameRow: { flexDirection: "row", alignItems: "baseline", gap: 8 },
  dexNumber: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  name: { flex: 1, fontSize: 16, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  typeBadgeRow: { marginTop: 6 },
  trailingValue: { fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
});
