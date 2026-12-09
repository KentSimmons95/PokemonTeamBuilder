import { StyleSheet, Text } from "react-native";
import { colors } from "../constants/theme";

export function CalculatorCaveat() {
  return (
    <Text style={styles.caveat}>
      Manual-only calculator: held items, abilities, and stat stages are modeled for the mechanics that affect
      this single-hit formula - stat-boosting items/abilities (Choice items, Assault Vest, Light Ball, Huge
      Power/Pure Power), type/category/all-move power boosts (type-boosting items, Gems, Life Orb), Expert
      Belt, type-resist Berries, Tough Claws, and the Aerilate/Pixilate/Refrigerate family. Auto-weather
      abilities (Drought/Drizzle/Sand Stream/Snow Warning) only suggest the Weather toggle, since there's no
      turn-counter to apply/expire it automatically; Metronome's streak boost is a manual selector for the
      same reason. Still unmodeled: move redirection (Lightning Rod/Storm Drain's damage immunity is modeled,
      but not the doubles-only redirect), most other Mega abilities, status conditions, screens, Weakness
      Policy's follow-up stat boost (simulate it by hand via Stat Stages instead), spread-move reduction,
      Tera/Z-moves, and the real crit rule that ignores stat-stage changes unfavorable to the attacker. All
      modifiers above are combined and rounded once rather than per-stage like the exact in-game algorithm -
      expect results within ~1 HP of a cartridge-accurate calculator, not bit-for-bit identical.
    </Text>
  );
}

const styles = StyleSheet.create({
  caveat: { fontSize: 11, color: colors.textMuted, marginTop: 24 },
});
