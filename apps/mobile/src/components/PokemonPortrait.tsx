// Extracted from TeamCard.tsx's inline sprite-in-a-type-tinted-box pattern
// (UI_UX_Redesign.txt §11's shared-component list; ARCHITECTURE.md §66).
// `size` beyond "sm" is forward-looking for later per-screen passes
// (Pokédex list/grid §6, My Teams portraits §3 want larger ones) - only
// "sm" has a real consumer today (TeamCard, unchanged 40px).
import type { ImageSourcePropType } from "react-native";
import { Image, StyleSheet, View } from "react-native";
import type { PokemonType } from "@pokemon-champions/schemas";
import { elementalColors, muteWithNavy, radius } from "../constants/elementalTheme";
import { TYPE_COLORS } from "../constants/typeColors";

const BOX_SIZE = { sm: 40, md: 64, lg: 96 } as const;
const BOX_RADIUS = { sm: radius.md, md: radius.lg, lg: radius.lg } as const;

export interface PokemonPortraitProps {
  sprite?: ImageSourcePropType;
  tintType?: PokemonType;
  size?: keyof typeof BOX_SIZE;
}

export function PokemonPortrait({ sprite, tintType, size = "sm" }: PokemonPortraitProps) {
  const boxSize = BOX_SIZE[size];
  const tint = tintType ? muteWithNavy(TYPE_COLORS[tintType]) : undefined;

  return (
    <View
      style={[
        styles.slot,
        { width: boxSize, height: boxSize, borderRadius: BOX_RADIUS[size] },
        tint && { backgroundColor: tint },
      ]}
    >
      {sprite ? (
        <Image
          source={sprite}
          style={{ width: boxSize - boxSize * 0.15, height: boxSize - boxSize * 0.15 }}
          resizeMode="contain"
        />
      ) : (
        <View style={[styles.empty, { width: boxSize - 12, height: boxSize - 12 }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    backgroundColor: elementalColors.raisedSurface,
  },
  empty: { borderRadius: radius.sm, borderWidth: 1, borderColor: elementalColors.border, borderStyle: "dashed" },
});
