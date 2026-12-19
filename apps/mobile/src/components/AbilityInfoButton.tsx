import type { Ability, AbilityEffect } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { elementalColors, fontFamily } from "../constants/elementalTheme";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const STAT_LABELS: Record<string, string> = {
  hp: "HP",
  attack: "Attack",
  defense: "Defense",
  specialAttack: "Sp. Atk",
  specialDefense: "Sp. Def",
  speed: "Speed",
};

// Turns one modeled AbilityEffect into the plain-language line the popup
// shows (e.g. Levitate's type-immunity entry -> "Immune to Ground-type
// moves"). Every AbilityEffectSchema variant (ability.ts) has a case here -
// add one only when a new effect kind is added to the schema.
function describeEffect(effect: AbilityEffect): string {
  switch (effect.kind) {
    case "type-immunity":
      return `Immune to ${capitalize(effect.type)}-type moves.`;
    case "type-resistance":
      return `Takes ${effect.multiplier}× damage from ${capitalize(effect.type)}-type moves.`;
    case "type-weakness-multiplier":
      return `Takes ${effect.multiplier}× damage from ${capitalize(effect.type)}-type moves.`;
    case "resist-super-effective":
      return `Reduces super-effective damage taken by ${effect.multiplier}×.`;
    case "ignore-type-immunity":
      return `${effect.attackingTypes.map(capitalize).join("/")} moves ignore type immunities.`;
    case "weather-move-power-boost":
      return `${effect.moveTypes.map(capitalize).join("/")} moves are ${effect.multiplier}× stronger in ${effect.weather}.`;
    case "auto-weather":
      return `Suggests setting ${effect.weather} on switch-in (advisory only - not applied automatically).`;
    case "stat-multiplier":
      return `${STAT_LABELS[effect.stat] ?? capitalize(effect.stat)} is multiplied by ${effect.multiplier}×.`;
    case "contact-move-power-boost":
      return `Contact moves are ${effect.multiplier}× stronger.`;
    case "normal-type-override":
      return `Normal-type moves become ${capitalize(effect.toType)}-type and are ${effect.multiplier}× stronger.`;
    default:
      return "No modeled effect.";
  }
}

// A small (i) button next to an ability selector. The popup shows the
// ability's real game text (ability.description, scraped from Serebii's
// AbilityDex), then what this app actually models for it mechanically
// (type-chart/calc-relevant effects) - most seeded abilities have no
// modeled effect yet (see AbilitySchema's own doc comment); the popup says
// so honestly rather than fabricating one.
export function AbilityInfoButton({ ability }: { ability: Ability | undefined }) {
  const [open, setOpen] = useState(false);
  if (!ability) return null;

  const lines = ability.effects.map(describeEffect);

  return (
    <>
      <Pressable
        style={styles.button}
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={`${ability.name} ability details`}
      >
        <Text style={styles.buttonText}>ⓘ</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.card} onPress={() => {}}>
            <View style={styles.cardHeader}>
              <Text style={styles.cardTitle}>{ability.name}</Text>
            </View>
            <View style={styles.cardBody}>
              <Text style={styles.effectLine}>{ability.description}</Text>
              {lines.length > 0 ? (
                lines.map((line, index) => (
                  <Text key={index} style={styles.effectLine}>
                    • {line}
                  </Text>
                ))
              ) : (
                <Text style={styles.effectLine}>
                  No modeled effect in this app yet - it doesn't currently influence Calculator or Analysis results.
                </Text>
              )}
            </View>
            <Pressable style={styles.closeButton} onPress={() => setOpen(false)} accessibilityRole="button" accessibilityLabel="Close">
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: elementalColors.raisedSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 14, color: elementalColors.textMuted, fontWeight: "700", fontFamily: fontFamily.bold },
  backdrop: {
    flex: 1,
    backgroundColor: elementalColors.overlay,
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: 280,
    borderRadius: 14,
    backgroundColor: elementalColors.surface,
    overflow: "hidden",
  },
  cardHeader: { paddingHorizontal: 16, paddingVertical: 14, backgroundColor: elementalColors.primarySoft },
  cardTitle: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  cardBody: { paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  effectLine: { fontSize: 13, fontFamily: fontFamily.regular, color: elementalColors.text, lineHeight: 18 },
  closeButton: { alignItems: "center", paddingVertical: 12, borderTopWidth: 1, borderTopColor: elementalColors.border },
  closeButtonText: { fontSize: 14, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },
});
