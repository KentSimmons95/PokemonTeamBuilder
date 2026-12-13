// Illustrated scenic banner for a top-level screen (design doc §02/§05):
// a wide background scene, an optional Pokémon portrait layered on the
// right, a dark scrim so the title stays readable, and the title itself as
// a live text node (never baked into the image). Shortened and made more
// subtle per user feedback (2026-12-12): a smaller banner with dimmer
// artwork reads as "chrome with a hint of theming" rather than competing
// with the screen's own content for attention.
//
// Height = insets.top + CONTENT_HEIGHT (ARCHITECTURE.md §65): the brief
// calls for "~100-120dp excluding the status-bar safe area" - the earlier
// flat HEADER_HEIGHT didn't add insets.top at all, so on devices with a
// tall status bar the actual visible band below it was shorter than
// intended. The art/gradients still bleed under the status bar (cover the
// full height) so there's no hard seam at y=insets.top; only the
// bottom-anchored title and Pokémon overlay are sized/positioned off
// CONTENT_HEIGHT, since that's the portion actually visible as "header".
import { LinearGradient } from "expo-linear-gradient";
import type { ImageSourcePropType } from "react-native";
import { Image, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { elementalColors, elementalType, spacing } from "../constants/elementalTheme";

// Exported so screens with a fixed bottom element below a KeyboardAvoidingView
// (e.g. the Assistant composer) can offset for this header's height - it sits
// above the KeyboardAvoidingView as an AppShell sibling, not inside it.
export const SCREEN_HEADER_CONTENT_HEIGHT = 112;
const CONTENT_HEIGHT = SCREEN_HEADER_CONTENT_HEIGHT;
const OVERLAY_SIZE = CONTENT_HEIGHT * 0.78;
// Caps the banner's own width at desktop viewports (same pattern as
// ResponsiveScreen's content cap) so the background art's cover-crop never
// has to stretch across an arbitrarily wide sidebar-adjacent column -
// without this, the same image crops dramatically differently on a narrow
// phone vs. a wide desktop window.
const MAX_WIDTH = 900;

export interface ScreenHeaderProps {
  title: string;
  backgroundImage: ImageSourcePropType;
  pokemonOverlay?: ImageSourcePropType;
}

export function ScreenHeader({ title, backgroundImage, pokemonOverlay }: ScreenHeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.root, { height: insets.top + CONTENT_HEIGHT }]} accessible={false}>
      <View style={styles.inner}>
        <Image
          source={backgroundImage}
          style={styles.art}
          resizeMode="cover"
          accessibilityIgnoresInvertColors
          importantForAccessibility="no"
        />
        <View style={styles.artDim} />
        <LinearGradient
          colors={["rgba(11,18,32,0.88)", "rgba(11,18,32,0.5)", "rgba(11,18,32,0.05)"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
        {/* Fades the landscape into the solid app background right at the
            bottom seam - the last stop is the literal background hex (not
            a translucent navy) so the pixel row at the header's bottom
            edge matches the screen content below exactly, with no hard
            clip. Drawn *under* the Pokémon overlay (added below) so the
            character itself stays crisp instead of dissolving with the
            landscape. */}
        <LinearGradient
          colors={["rgba(11,18,32,0)", "rgba(11,18,32,0.18)", elementalColors.background]}
          locations={[0, 0.72, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        {pokemonOverlay && (
          <Image
            source={pokemonOverlay}
            style={styles.overlay}
            resizeMode="contain"
            importantForAccessibility="no"
          />
        )}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: "100%", overflow: "hidden", backgroundColor: elementalColors.background, alignItems: "center" },
  inner: { width: "100%", maxWidth: MAX_WIDTH, flex: 1, overflow: "hidden" },
  art: { position: "absolute", top: 0, left: 0, width: "100%", height: "100%" },
  // Dims the artwork itself (separate from the title-legibility scrim above
  // it) so the illustration reads as a subtle backdrop rather than the
  // focal point of the banner.
  artDim: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(11,18,32,0.35)" },
  overlay: {
    position: "absolute",
    right: spacing.md,
    bottom: 0,
    width: OVERLAY_SIZE,
    height: OVERLAY_SIZE,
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
