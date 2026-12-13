// Team Details' roster row (UI_UX_Redesign.txt §4/§11; ARCHITECTURE.md §67) -
// the first of §66's deferred composite components built for real, now that
// Team Details is the screen actually being redesigned. Resolves its own
// form/item/alignment/sprite from a raw TeamMember, same internal-lookup
// convention TeamCard.tsx already uses, rather than pushing that resolution
// onto the screen's renderItem.
import Feather from "@expo/vector-icons/Feather";
import { Pressable, StyleSheet, Text, View } from "react-native";
import type { TeamMember } from "@pokemon-champions/schemas";
import { elementalColors, elementalType, fontFamily, radius, spacing } from "../constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../constants/sprites";
import { FORMS_BY_ID, ITEMS_BY_ID, STAT_ALIGNMENTS_BY_ID } from "../state/lookups";
import { OverflowMenu } from "./OverflowMenu";
import { PokemonPortrait } from "./PokemonPortrait";
import { TypeBadgeRow } from "./TypeBadge";

export interface TeamRosterCardProps {
  member: TeamMember;
  onPress: () => void;
  onRemove: () => void;
}

export function TeamRosterCard({ member, onPress, onRemove }: TeamRosterCardProps) {
  const form = member.formId ? FORMS_BY_ID[member.formId] : undefined;

  if (!form) {
    return (
      <Pressable
        style={[styles.card, styles.emptyCard]}
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="Empty slot — tap to add a Pokémon"
      >
        <Text style={styles.emptyText}>Empty slot — tap to add a Pokémon</Text>
      </Pressable>
    );
  }

  const item = member.itemId ? ITEMS_BY_ID[member.itemId] : null;
  const alignment = member.statAlignmentId ? STAT_ALIGNMENTS_BY_ID[member.statAlignmentId] : null;

  // No accessibilityRole="button" here - it wraps OverflowMenu's own button,
  // and react-native-web renders role="button" as a literal <button> element,
  // which can't legally nest another <button> (invalid HTML + nested-interactive
  // a11y violation). accessibilityLabel still gives it an accessible name.
  return (
    <Pressable style={styles.card} onPress={onPress} accessibilityLabel={`View ${form.name} details`}>
      <PokemonPortrait sprite={POKEMON_ICON_SPRITES[form.pokemonId]} tintType={form.types[0]} size="md" />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.name} numberOfLines={1}>
            {form.name}
          </Text>
          <OverflowMenu actions={[{ label: "Remove from team", onPress: onRemove, destructive: true }]} />
        </View>
        <TypeBadgeRow types={form.types} size="sm" />
        <Text style={styles.meta}>
          {item?.name ?? "No item"} · {alignment?.name ?? "No alignment"} · {member.moveIds.length} move
          {member.moveIds.length === 1 ? "" : "s"}
        </Text>
      </View>
      <Feather name="chevron-right" size={20} color={elementalColors.textFaint} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
  },
  emptyCard: {
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderStyle: "dashed",
    justifyContent: "center",
  },
  emptyText: { fontSize: 13, color: elementalColors.textMuted, fontStyle: "italic" },
  content: { flex: 1, gap: 4 },
  topRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  name: {
    flex: 1,
    fontSize: elementalType.pokemonName.fontSize,
    fontWeight: elementalType.pokemonName.fontWeight,
    fontFamily: fontFamily.semiBold,
    color: elementalColors.text,
  },
  meta: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted },
});
