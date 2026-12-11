// Minimal glyph set for AppShell's nav, drawn from plain Views. No vector
// icon library is installed yet (see elementalTheme.ts's header comment) -
// these are swappable for real icons later without changing AppShell's
// call sites, since the component's only contract is `key` + `color`.
import { StyleSheet, View } from "react-native";
import type { AppDestinationKey } from "./AppShell";

export function NavIcon({ destination, color }: { destination: AppDestinationKey; color: string }) {
  switch (destination) {
    case "teams":
      return (
        <View style={styles.box}>
          <View style={[styles.circleOutline, { borderColor: color, left: 1 }]} />
          <View style={[styles.circleOutline, { borderColor: color, left: 7 }]} />
        </View>
      );
    case "pokedex":
      // A Poké Ball silhouette: outlined circle, horizontal band through
      // its center, small center button - doubles as both the "Pokédex"
      // nav icon and a nod to the app's subject matter.
      return (
        <View style={styles.box}>
          <View style={[styles.circleOutline, { borderColor: color, left: 3, top: 3 }]} />
          <View style={[styles.pokedexLine, { backgroundColor: color }]} />
          <View style={[styles.pokedexDot, { backgroundColor: color }]} />
        </View>
      );
    case "calculator":
      return (
        <View style={[styles.box, styles.grid]}>
          {[0, 1, 2, 3].map((index) => (
            <View key={index} style={[styles.gridCell, { backgroundColor: color }]} />
          ))}
        </View>
      );
    case "assistant":
      return (
        <View style={styles.box}>
          <View style={[styles.sparkleBar, { backgroundColor: color }]} />
          <View style={[styles.sparkleBar, styles.sparkleBarRotated, { backgroundColor: color }]} />
        </View>
      );
    case "meta":
      return (
        <View style={[styles.box, styles.bars]}>
          <View style={[styles.bar, { height: 7, backgroundColor: color }]} />
          <View style={[styles.bar, { height: 11, backgroundColor: color }]} />
          <View style={[styles.bar, { height: 15, backgroundColor: color }]} />
        </View>
      );
    case "mechanics":
      return (
        <View style={[styles.box, styles.bars]}>
          <View style={[styles.bar, { height: 14, backgroundColor: color }]} />
          <View style={[styles.bar, { height: 14, backgroundColor: color }]} />
          <View style={[styles.bar, { height: 14, backgroundColor: color }]} />
        </View>
      );
    default:
      return null;
  }
}

const SIZE = 18;

const styles = StyleSheet.create({
  box: { width: SIZE, height: SIZE, alignItems: "center", justifyContent: "center" },
  circleOutline: {
    position: "absolute",
    width: 11,
    height: 11,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  pokedexLine: { position: "absolute", width: 11, height: 1.5, left: 3, top: 8 },
  pokedexDot: { position: "absolute", width: 4, height: 4, borderRadius: 2, left: 7, top: 6.5 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 2, width: 14, height: 14 },
  gridCell: { width: 6, height: 6, borderRadius: 1.5 },
  sparkleBar: { position: "absolute", width: 14, height: 2, borderRadius: 1 },
  sparkleBarRotated: { transform: [{ rotate: "90deg" }] },
  bars: { flexDirection: "row", alignItems: "flex-end", gap: 2.5 },
  bar: { width: 3.5, borderRadius: 1 },
});
