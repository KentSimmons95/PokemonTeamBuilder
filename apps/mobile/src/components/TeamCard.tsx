// Richer My Teams row: a 6-slot sprite strip, regulation/format line,
// optional tags (reusing TeamSchema's existing `tags` field as a stand-in
// for "archetype" - no new schema field needed), a Mega-availability note
// reused directly from validateTeam's own "mega-availability" info issue
// (not recomputed here), and the existing ValidityBadge. "Short
// description" from the spec is deliberately not shown yet - that's the
// AI-generated team description (roadmap Phase C/D), not something to
// fabricate here.
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Team } from "@pokemon-champions/schemas";
import { POKEMON_ICON_SPRITES } from "../constants/sprites";
import { colors, radius, spacing } from "../constants/theme";
import { DEFAULT_REGULATION, FORMS_BY_ID } from "../state/lookups";
import { validate } from "../state/validate";
import { ValidityBadge } from "./ValidityBadge";

export interface TeamCardProps {
  team: Team;
  onPress: () => void;
  onDelete: () => void;
}

export function TeamCard({ team, onPress, onDelete }: TeamCardProps) {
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
      </View>

      <View style={styles.spriteRow}>
        {team.members.map((member, index) => {
          const pokemonId = member.formId ? FORMS_BY_ID[member.formId]?.pokemonId : undefined;
          const sprite = pokemonId ? POKEMON_ICON_SPRITES[pokemonId] : undefined;
          return (
            <View key={index} style={styles.spriteSlot}>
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

      <Pressable
        style={styles.deleteButton}
        onPress={(event) => {
          event.stopPropagation();
          onDelete();
        }}
      >
        <Text style={styles.deleteText}>Delete</Text>
      </Pressable>
    </Pressable>
  );
}

const SPRITE_SIZE = 40;

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    padding: spacing.md,
    gap: spacing.sm,
  },
  topRow: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  topRowMain: { flex: 1 },
  teamName: { fontSize: 16, fontWeight: "700", color: colors.textPrimary },
  teamMeta: { fontSize: 12, color: colors.textSecondary, marginTop: 2 },
  spriteRow: { flexDirection: "row", gap: spacing.sm },
  spriteSlot: {
    width: SPRITE_SIZE,
    height: SPRITE_SIZE,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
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
    borderColor: colors.border,
    borderStyle: "dashed",
  },
  tagRow: { flexDirection: "row", gap: spacing.xs, flexWrap: "wrap" },
  tagPill: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  tagText: { fontSize: 11, fontWeight: "600", color: colors.textSecondary },
  megaNote: { fontSize: 11, color: colors.textMuted, lineHeight: 15 },
  deleteButton: { alignSelf: "flex-end", paddingHorizontal: spacing.sm, paddingVertical: 4 },
  deleteText: { color: colors.danger, fontSize: 13 },
});
