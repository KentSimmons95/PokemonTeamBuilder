// Pokédex grid cell (UI_UX_Redesign.txt §6; ARCHITECTURE.md §69) - the
// brief's artwork-focused browsing view. Reuses PokemonHeroCard's gradient
// look via the shared `typeGradientColors` helper (elementalTheme.ts) rather
// than re-deriving a new one. `flex: 1` so FlatList's columnWrapperStyle
// divides each row evenly. Dex-number/badge corner chips are absolutely
// positioned over the gradient band (same pattern as PokemonHeroCard's
// corner calculator button - avoids the §67 flex-shrink-without-minWidth
// bug class entirely rather than re-litigating it here).
import { LinearGradient } from "expo-linear-gradient";
import type { ImageSourcePropType } from "react-native";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { PokemonType } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily, radius, spacing, typeGradientColors } from "../constants/elementalTheme";
import { TypeBadgeRow } from "./TypeBadge";

const BAND_HEIGHT = 120;
const ARTWORK_SIZE = 96;

const BADGE_LABEL = { mega: "Mega", forms: "Forms" } as const;

export interface PokemonGridCardProps {
  dexNumber: number;
  name: string;
  types: readonly PokemonType[];
  artwork?: ImageSourcePropType;
  badge?: keyof typeof BADGE_LABEL | null;
  trailingValue?: string;
  onPress: () => void;
}

export function PokemonGridCard({ dexNumber, name, types, artwork, badge, trailingValue, onPress }: PokemonGridCardProps) {
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityRole="button" accessibilityLabel={`View ${name} details`}>
      <View style={styles.band}>
        <LinearGradient colors={typeGradientColors(types)} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        {artwork && <Image source={artwork} style={styles.artwork} resizeMode="contain" />}
        <View style={styles.dexChip}>
          <Text style={styles.dexChipText}>#{String(dexNumber).padStart(3, "0")}</Text>
        </View>
        {badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{BADGE_LABEL[badge]}</Text>
          </View>
        )}
      </View>
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <TypeBadgeRow types={types} size="sm" style={styles.typeBadgeRow} />
        {trailingValue && <Text style={styles.trailingValue}>{trailingValue}</Text>}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: elementalColors.surface, borderRadius: radius.lg, overflow: "hidden" },
  band: { height: BAND_HEIGHT, alignItems: "center", justifyContent: "center" },
  artwork: { width: ARTWORK_SIZE, height: ARTWORK_SIZE },
  dexChip: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: elementalColors.overlay,
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  dexChipText: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
  badge: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    backgroundColor: elementalColors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { fontSize: 11, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
  body: { padding: spacing.sm },
  name: { fontSize: 15, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  typeBadgeRow: { marginTop: 6 },
  trailingValue: { marginTop: 6, fontSize: 12, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
});
