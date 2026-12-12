// Shared hero card for the Pokémon Editor and both Calculator screens
// (UI_UX_Redesign.txt §5/§7/§11; ARCHITECTURE.md §68) - §66's first
// deferred composite built for this redesign pass. Owns only layout/
// visuals (gradient header, artwork, name/dex/types); each caller keeps
// its own Pokémon/Form Dropdown JSX and handlers, passed in as children,
// since the surrounding selection logic (move-slot resets, team mutation,
// mega-stone side effects) differs too much between call sites to merge.
import Feather from "@expo/vector-icons/Feather";
import { LinearGradient } from "expo-linear-gradient";
import type { ReactNode } from "react";
import type { ImageSourcePropType } from "react-native";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { PokemonType } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily, muteWithNavy, radius, spacing } from "../constants/elementalTheme";
import { TYPE_COLORS } from "../constants/typeColors";
import { TypeBadgeRow } from "./TypeBadge";

const BAND_HEIGHT = 132;
const ARTWORK_SIZE = 104;

function heroGradientColors(types?: readonly PokemonType[]): readonly [string, string, string] {
  if (!types || types.length === 0) {
    return [elementalColors.raisedSurface, elementalColors.raisedSurface, elementalColors.surface];
  }
  const primary = muteWithNavy(TYPE_COLORS[types[0]], 0.55);
  const secondary = types[1] ? muteWithNavy(TYPE_COLORS[types[1]], 0.4) : muteWithNavy(TYPE_COLORS[types[0]], 0.25);
  return [primary, secondary, elementalColors.surface];
}

export interface PokemonHeroCardProps {
  name: string | null;
  dexNumber?: number;
  types?: readonly PokemonType[];
  artwork?: ImageSourcePropType;
  onOpenCalculator?: () => void;
  children?: ReactNode;
}

export function PokemonHeroCard({ name, dexNumber, types, artwork, onOpenCalculator, children }: PokemonHeroCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.band}>
        <LinearGradient
          colors={heroGradientColors(types)}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {artwork ? (
          <Image source={artwork} style={styles.artwork} resizeMode="contain" />
        ) : (
          <View style={styles.artworkPlaceholder} />
        )}
        {onOpenCalculator && (
          <Pressable
            style={styles.calcButton}
            onPress={onOpenCalculator}
            hitSlop={8}
            accessibilityLabel="Open Calculator"
            accessibilityRole="button"
          >
            <Feather name="grid" size={18} color={elementalColors.text} />
          </Pressable>
        )}
      </View>
      <View style={styles.body}>
        {name ? (
          <>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>
                {name}
              </Text>
              {dexNumber !== undefined && <Text style={styles.dexNumber}>#{String(dexNumber).padStart(3, "0")}</Text>}
            </View>
            {types && types.length > 0 && <TypeBadgeRow types={types} style={styles.typeBadgeRow} />}
          </>
        ) : (
          <Text style={styles.placeholder}>Pick a Pokémon</Text>
        )}
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: elementalColors.surface, borderRadius: radius.lg, overflow: "hidden", marginBottom: spacing.lg },
  band: { height: BAND_HEIGHT, alignItems: "center", justifyContent: "center" },
  artwork: { width: ARTWORK_SIZE, height: ARTWORK_SIZE },
  artworkPlaceholder: {
    width: ARTWORK_SIZE - 16,
    height: ARTWORK_SIZE - 16,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderStyle: "dashed",
  },
  calcButton: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: elementalColors.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  body: { padding: spacing.md },
  nameRow: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: spacing.sm },
  name: { flex: 1, fontSize: 20, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  dexNumber: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  typeBadgeRow: { marginTop: spacing.sm, marginBottom: spacing.sm },
  placeholder: { fontSize: 14, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginBottom: spacing.sm },
});
