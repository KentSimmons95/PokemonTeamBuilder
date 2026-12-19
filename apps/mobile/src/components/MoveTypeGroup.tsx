import Feather from "@expo/vector-icons/Feather";
import type { Move, PokemonType } from "@pokemon-champions/schemas";
import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { badgeTint, elementalColors, fontFamily, muteWithNavy, radius, spacing } from "../constants/elementalTheme";
import { TYPE_COLORS } from "../constants/typeColors";
import { TYPE_ICON_SPRITES } from "../constants/typeIcons";
import { MoveRow } from "./MoveRow";

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// Collapsible section of a Pokémon's learnset, grouped by the moves' own
// type (not the Pokémon's type) - e.g. a Grass/Poison Pokémon can still
// learn Normal- or Fighting-type moves, each under its own type header.
// Owns its own expand state (same standalone precedent as ExpandableCard),
// defaulting open so the existing "see everything" behaviour is unchanged
// until a user chooses to collapse a group.
export function MoveTypeGroup({ type, moves }: { type: PokemonType; moves: Move[] }) {
  const [expanded, setExpanded] = useState(true);
  const tint = TYPE_COLORS[type];

  return (
    <View style={styles.card}>
      <Pressable
        style={[styles.header, { backgroundColor: muteWithNavy(tint, 0.32) }]}
        onPress={() => setExpanded((prev) => !prev)}
        accessibilityRole="button"
        aria-expanded={expanded}
        accessibilityLabel={`${capitalize(type)} moves, ${moves.length}`}
      >
        <View style={styles.headerLabel}>
          {TYPE_ICON_SPRITES[type] && (
            <Image source={TYPE_ICON_SPRITES[type]} style={styles.headerIcon} resizeMode="contain" />
          )}
          <Text style={[styles.headerText, { color: badgeTint(tint) }]}>{capitalize(type)}</Text>
          <Text style={styles.headerCount}>{moves.length}</Text>
        </View>
        <Feather
          name={expanded ? "chevron-up" : "chevron-down"}
          size={18}
          color={badgeTint(tint)}
        />
      </Pressable>
      {expanded && (
        <View>
          {moves.map((move, index) => (
            <MoveRow key={move.id} move={move} isLast={index === moves.length - 1} />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.md,
    backgroundColor: elementalColors.surface,
    overflow: "hidden",
    marginBottom: spacing.sm,
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: spacing.sm, paddingVertical: 10 },
  headerLabel: { flexDirection: "row", alignItems: "center", gap: 6 },
  headerIcon: { width: 14, height: 14 },
  headerText: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, textTransform: "uppercase" },
  headerCount: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
});
