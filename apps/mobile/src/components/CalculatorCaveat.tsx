import { useState } from "react";
import { Pressable, StyleSheet, Text } from "react-native";
import { elementalColors, fontFamily } from "../constants/elementalTheme";

// Collapsed by default (2026-12-12 UI feedback pass: "large blocks of
// explanatory text -> concise summaries and expandable details") - the
// full caveat text is unchanged and still reachable via "Show details",
// never dropped, just not forced onto the screen by default.
const SUMMARY = "Manual-only calculator - some mechanics (stat stages, held items, abilities) are modeled, others aren't yet.";

const DETAIL =
  "Held items, abilities, and stat stages are modeled for the mechanics that affect this single-hit formula - " +
  "stat-boosting items/abilities (Choice items, Assault Vest, Light Ball, Huge Power/Pure Power), type/category/" +
  "all-move power boosts (type-boosting items, Gems, Life Orb), Expert Belt, type-resist Berries, Tough Claws, " +
  "and the Aerilate/Pixilate/Refrigerate family. Auto-weather abilities (Drought/Drizzle/Sand Stream/Snow " +
  "Warning) only suggest the Weather toggle, since there's no turn-counter to apply/expire it automatically; " +
  "Metronome's streak boost is a manual selector for the same reason. Reflect/Light Screen/Aurora Veil " +
  "(doubles-format 2732/4096, ignored on a crit), a spread move's flat 25% power cut, a burned attacker's " +
  "physical-damage halving (Guts' exception isn't modeled - no ability effect for it yet), and the exact crit " +
  "rule (ignoring stat-stage changes unfavorable to the attacker) are also manual toggles. Still unmodeled: move " +
  "redirection (Lightning Rod/Storm Drain's damage immunity is modeled, but not the doubles-only redirect), most " +
  "other Mega abilities, status conditions besides burn's damage halving, Weakness Policy's follow-up stat boost " +
  "(simulate it by hand via Stat Stages instead), and Tera (Terastallization exists in this format per " +
  "ARCHITECTURE.md §9, but isn't modeled yet). All modifiers above are combined and rounded once rather than " +
  "per-stage like the exact in-game algorithm - expect results within ~1 HP of a cartridge-accurate calculator, " +
  "not bit-for-bit identical. KO-chance percentages are a single hit's 16 damage rolls repeated N times from " +
  "full HP - they don't account for residual damage (Leftovers, hazards, weather chip, recoil) across turns, " +
  "since this calculator deliberately has no turn/battle-state concept (see ARCHITECTURE.md §49/§50).";

export function CalculatorCaveat() {
  const [expanded, setExpanded] = useState(false);

  return (
    <Pressable onPress={() => setExpanded((prev) => !prev)} style={styles.container}>
      <Text style={styles.summary}>
        {SUMMARY} <Text style={styles.link}>{expanded ? "Hide details" : "Show details"}</Text>
      </Text>
      {expanded && <Text style={styles.detail}>{DETAIL}</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 24 },
  summary: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, lineHeight: 16 },
  link: { color: elementalColors.primary, fontWeight: "700", fontFamily: fontFamily.bold },
  detail: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, lineHeight: 16, marginTop: 8 },
});
