// Richer My Teams row: a 6-slot sprite strip (now type-tinted per the
// Elemental Pokédex design doc - each tile is tinted toward its member's
// primary type, blended into the dark theme's navy rather than an opaque
// bright fill), regulation/format line, optional tags (reusing TeamSchema's
// existing `tags` field as a stand-in for "archetype" - no new schema
// field needed), a Mega-availability note reused directly from
// validateTeam's own "mega-availability" info issue (not recomputed here),
// the existing ValidityBadge, and a labelled overflow menu for the
// destructive delete action (confirmation still lives in the My Teams
// screen's handleDelete, same as before). "Short description" from the
// spec is deliberately not shown yet - that's the AI-generated team
// description (roadmap Phase C/D), not something to fabricate here.
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Team } from "@pokemon-champions/schemas";
import { elementalColors, fontFamily, muteWithNavy, radius, spacing } from "../constants/elementalTheme";
import { POKEMON_ICON_SPRITES } from "../constants/sprites";
import { TYPE_COLORS } from "../constants/typeColors";
import { DEFAULT_REGULATION, FORMS_BY_ID } from "../state/lookups";
import { validate } from "../state/validate";
import { OverflowMenu } from "./OverflowMenu";
import { ValidityBadge } from "./ValidityBadge";

export interface TeamCardProps {
  team: Team;
  onPress: () => void;
  onDelete: () => void;
  onExport: () => void;
}

export function TeamCard({ team, onPress, onDelete, onExport }: TeamCardProps) {
  const result = validate(team);
  const megaIssue = result.issues.find((issue) => issue.code === "mega-availability");

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.topRow}>
        <View style={styles.topRowMain}>
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={styles.teamMeta}>{DEFAULT_REGULATION.name} · Doubles</Text>
        </View>
        <ValidityBadge result={result} />
        <OverflowMenu
          actions={[
            { label: "Export team", onPress: onExport },
            { label: "Delete team", onPress: onDelete, destructive: true },
          ]}
        />
      </View>

      <View style={styles.spriteRow}>
        {team.members.map((member, index) => {
          const form = member.formId ? FORMS_BY_ID[member.formId] : undefined;
          const sprite = form ? POKEMON_ICON_SPRITES[form.pokemonId] : undefined;
          const tint = form ? muteWithNavy(TYPE_COLORS[form.types[0]]) : undefined;
          return (
            <View key={index} style={[styles.spriteSlot, tint && { backgroundColor: tint }]}>
              {sprite ? (
                <Image source={sprite} style={styles.spriteImage} resizeMode="contain" />
              ) : (
                <View style={styles.emptySlot} />
              )}
            </View>
          );
        })}
      </View>

      {team.tags && team.tags.length > 0 && (
        <View style={styles.tagRow}>
          {team.tags.map((tag) => (
            <View key={tag} style={styles.tagPill}>
              <Text style={styles.tagText}>{tag}</Text>
            </View>
          ))}
        </View>
      )}

      {megaIssue && <Text style={styles.megaNote}>{megaIssue.message}</Text>}
    </Pressable>
  );
}

const SPRITE_SIZE = 40;

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    padding: spacing.md,
    gap: spacing.sm,
  },
  topRow: { flexDirection: "row", alignItems: "center", gap: spacing.xs },
  topRowMain: { flex: 1 },
  teamName: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.semiBold, color: elementalColors.text },
  teamMeta: { fontSize: 12, fontFamily: fontFamily.regular, color: elementalColors.textMuted, marginTop: 2 },
  spriteRow: { flexDirection: "row", gap: spacing.sm },
  spriteSlot: {
    width: SPRITE_SIZE,
    height: SPRITE_SIZE,
    borderRadius: radius.md,
    backgroundColor: elementalColors.raisedSurface,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  spriteImage: { width: SPRITE_SIZE - 6, height: SPRITE_SIZE - 6 },
  emptySlot: {
    width: SPRITE_SIZE - 12,
    height: SPRITE_SIZE - 12,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderStyle: "dashed",
  },
  tagRow: { flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" },
  tagPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: elementalColors.raisedSurface,
  },
  tagText: { fontSize: 11, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.textMuted },
  megaNote: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, lineHeight: 15 },
});
