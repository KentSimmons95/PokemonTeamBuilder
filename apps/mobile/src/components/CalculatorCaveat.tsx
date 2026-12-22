// Calculator screen's data-caveat text, rendered through the shared
// InfoDisclosure collapse/expand component (ARCHITECTURE.md §63/§70) - kept
// as its own named component (rather than inlining InfoDisclosure directly
// in calculator.tsx) so this screen's specific SUMMARY/DETAIL wording has
// one owner. Collapsed by default: "large blocks of explanatory text ->
// concise summaries and expandable details" (2026-12-12 UI feedback pass).
import { StyleSheet, View } from "react-native";
import { InfoDisclosure } from "./InfoDisclosure";

const SUMMARY = "Manual-only calculator - some mechanics (stat stages, held items, abilities) are modeled, others aren't yet.";

const DETAIL =
  "Held items, abilities, and stat stages are modeled for the mechanics that affect this single-hit formula - " +
  "stat-boosting items/abilities (Choice items, Assault Vest, Light Ball, Huge Power/Pure Power), type/category/" +
  "all-move power boosts (type-boosting items, Gems, Life Orb), Expert Belt, type-resist Berries, Tough Claws, " +
  "and the Aerilate/Pixilate/Refrigerate family. Auto-weather abilities (Drought/Drizzle/Sand Stream/Snow " +
  "Warning) only suggest the Weather toggle, since there's no turn-counter to apply/expire it automatically; " +
  "Metronome's streak boost is a manual selector for the same reason. Reflect/Light Screen/Aurora Veil " +
  "(doubles-format 2732/4096, ignored on a crit), a spread move's flat 25% power cut, and the exact crit rule " +
  "(ignoring stat-stage changes unfavorable to the attacker) are also manual toggles. The attacker's status " +
  "condition is its own manual selector too, since this calculator has no turn-based status-infliction " +
  "mechanic: burn halves physical damage, and Guts' Attack x1.5 boost plus its own burn-halving exception are " +
  "both modeled - but no other status-dependent ability or move (Facade, Hex, Quick Feet, Marvel Scale, or " +
  "poison/paralysis/sleep/freeze's own non-damage effects) is yet. Still unmodeled: move redirection " +
  "(Lightning Rod/Storm Drain's damage immunity is modeled, but not the doubles-only redirect), most other " +
  "Mega abilities, Weakness Policy's follow-up stat boost " +
  "(simulate it by hand via Stat Stages instead), and Tera (Terastallization exists in this format, but isn't " +
  "modeled yet). All modifiers above are combined and rounded once rather than " +
  "per-stage like the exact in-game algorithm - expect results within ~1 HP of a cartridge-accurate calculator, " +
  "not bit-for-bit identical. KO-chance percentages are a single hit's 16 damage rolls repeated N times from " +
  "full HP - they don't account for residual damage (Leftovers, hazards, weather chip, recoil) across turns, " +
  "since this calculator deliberately has no turn/battle-state concept.";

export function CalculatorCaveat() {
  return (
    <View style={styles.container}>
      <InfoDisclosure summary={SUMMARY} detail={DETAIL} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 24 },
});
