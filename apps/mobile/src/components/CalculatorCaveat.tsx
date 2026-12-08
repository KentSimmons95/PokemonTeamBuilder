import { StyleSheet, Text } from "react-native";
import { colors } from "../constants/theme";

export function CalculatorCaveat() {
  return (
    <Text style={styles.caveat}>
      Manual-only calculator: held items and stat stages are modeled for the mechanics that affect this
      single-hit formula (stat-boosting items, type/category/all-move power boosts, Expert Belt), but not
      auto-weather-setting abilities, move redirection, most Mega abilities, status conditions, screens,
      spread-move reduction, Tera/Z-moves, species-gated or single-use items (e.g. Light Ball, Gems, Berries),
      or the real crit rule that ignores stat-stage changes unfavorable to the attacker. All modifiers above
      are combined and rounded once rather than per-stage like the exact in-game algorithm - expect results
      within ~1 HP of a cartridge-accurate calculator, not bit-for-bit identical.
    </Text>
  );
}

const styles = StyleSheet.create({
  caveat: { fontSize: 11, color: colors.textMuted, marginTop: 24 },
});
