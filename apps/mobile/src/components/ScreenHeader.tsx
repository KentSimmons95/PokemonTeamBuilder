// Illustrated scenic banner for a top-level screen (design doc §02/§05):
// a wide background scene, an optional Pokémon portrait layered on the
// right, a dark scrim so the title stays readable, and the title itself as
// a live text node (never baked into the image). `expo-linear-gradient`
// isn't installed yet (elementalTheme.ts's header comment), so the scrim
// is approximated with a few stacked semi-transparent views instead of a
// true gradient - swappable later without changing this component's
// props.
import type { ImageSourcePropType } from "react-native";
import { Image, StyleSheet, Text, View } from "react-native";
import { elementalColors, elementalType, spacing } from "../constants/elementalTheme";

const HEADER_HEIGHT = 136;

// Non-overlapping, adjacent bands stepping from darkest (title edge) to
// clear (art edge) - see the scrim comment below for why they must not
// overlap.
const SCRIM_STEPS = [
  { left: 0, width: 14, opacity: 0.82 },
  { left: 14, width: 14, opacity: 0.72 },
  { left: 28, width: 14, opacity: 0.6 },
  { left: 42, width: 14, opacity: 0.46 },
  { left: 56, width: 13, opacity: 0.32 },
  { left: 69, width: 13, opacity: 0.18 },
  { left: 82, width: 18, opacity: 0.06 },
];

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
      {pokemonOverlay && (
        <Image
          source={pokemonOverlay}
          style={styles.overlay}
          resizeMode="contain"
          importantForAccessibility="no"
        />
      )}
      {/* Left-to-right scrim fade, darkest at the title edge. Adjacent
          (non-overlapping) bands of falling opacity approximate a smooth
          gradient - overlapping bands would stack and create a visible
          seam where they cross. */}
      {SCRIM_STEPS.map((step) => (
        <View
          key={step.left}
          style={[
            styles.scrimBand,
            { left: `${step.left}%`, width: `${step.width}%`, backgroundColor: `rgba(11,18,32,${step.opacity})` },
          ]}
        />
      ))}
      <View style={styles.bottomScrim} />
      <View style={styles.titleRow}>
        <Text style={styles.title}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { height: HEADER_HEIGHT, width: "100%", overflow: "hidden", backgroundColor: elementalColors.background },
  art: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  overlay: {
    position: "absolute",
    right: spacing.md,
    bottom: 0,
    width: HEADER_HEIGHT * 0.95,
    height: HEADER_HEIGHT * 0.95,
  },
  scrimBand: { position: "absolute", top: 0, bottom: 0 },
  bottomScrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: HEADER_HEIGHT * 0.45,
    backgroundColor: "rgba(11,18,32,0.4)",
  },
  titleRow: { position: "absolute", left: spacing.lg, bottom: spacing.md, right: spacing.lg },
  title: {
    fontSize: elementalType.pageHeading.fontSize,
    fontWeight: elementalType.pageHeading.fontWeight,
    color: elementalColors.text,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});
