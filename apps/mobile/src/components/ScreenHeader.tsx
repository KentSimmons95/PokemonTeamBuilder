// Illustrated scenic banner for a top-level screen (design doc §02/§05):
// a wide background scene, an optional Pokémon portrait layered on the
// right, a dark scrim so the title stays readable, and the title itself as
// a live text node (never baked into the image). Shortened and made more
// subtle per user feedback (2026-12-12): a smaller banner with dimmer
// artwork reads as "chrome with a hint of theming" rather than competing
// with the screen's own content for attention.
import { LinearGradient } from "expo-linear-gradient";
import type { ImageSourcePropType } from "react-native";
import { Image, StyleSheet, Text, View } from "react-native";
import { elementalColors, elementalType, spacing } from "../constants/elementalTheme";

const HEADER_HEIGHT = 92;

export interface ScreenHeaderProps {
  title: string;
  backgroundImage: ImageSourcePropType;
  pokemonOverlay?: ImageSourcePropType;
}

export function ScreenHeader({ title, backgroundImage, pokemonOverlay }: ScreenHeaderProps) {
  return (
    <View style={styles.root} accessible={false}>
      <Image
        source={backgroundImage}
        style={styles.art}
        resizeMode="cover"
        accessibilityIgnoresInvertColors
        importantForAccessibility="no"
      />
      <View style={styles.artDim} />
      {pokemonOverlay && (
        <Image
          source={pokemonOverlay}
          style={styles.overlay}
          resizeMode="contain"
          importantForAccessibility="no"
        />
      )}
      <LinearGradient
        colors={["rgba(11,18,32,0.88)", "rgba(11,18,32,0.5)", "rgba(11,18,32,0.05)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={["rgba(11,18,32,0)", "rgba(11,18,32,0.55)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.titleRow}>
        <Text style={styles.title}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { height: HEADER_HEIGHT, width: "100%", overflow: "hidden", backgroundColor: elementalColors.background },
  art: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  // Dims the artwork itself (separate from the title-legibility scrim above
  // it) so the illustration reads as a subtle backdrop rather than the
  // focal point of the banner.
  artDim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(11,18,32,0.35)" },
  overlay: {
    position: "absolute",
    right: spacing.md,
    bottom: 0,
    width: HEADER_HEIGHT * 0.78,
    height: HEADER_HEIGHT * 0.78,
    opacity: 0.8,
  },
  titleRow: { position: "absolute", left: spacing.lg, bottom: spacing.sm, right: spacing.lg },
  title: {
    fontSize: elementalType.sectionHeading.fontSize + 2,
    fontWeight: elementalType.pageHeading.fontWeight,
    fontFamily: elementalType.pageHeading.fontFamily,
    color: elementalColors.text,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
