import { getBroughtCounts, serializeTeamToShowdownText } from "@pokemon-champions/rules-engine";
import { useMemo, useState } from "react";
import { Platform, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Button } from "../src/components/Button";
import { Chip } from "../src/components/Chip";
import { ResponsiveScreen } from "../src/components/ResponsiveScreen";
import { ENHANCED_IMPORT_EXAMPLE } from "../src/constants/enhancedImportExample";
import { elementalColors, fontFamily, radius, spacing } from "../src/constants/elementalTheme";
import { useBottomSafePadding } from "../src/hooks/useBottomSafePadding";
import { showAlert } from "../src/state/confirm";
import { ABILITIES_BY_ID, DEFAULT_REGULATION, FORMS_BY_ID, ITEMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID } from "../src/state/lookups";
import { useTeams } from "../src/state/teamsContext";

function buildPrompt(input: {
  buildAround: string;
  preferredStrategy: string;
  requiredPokemon: string;
  exclusions: string;
  otherRequirements: string;
  existingTeamText: string | null;
  existingTeamName: string | null;
}): string {
  const { leadCount, backlineCount } = getBroughtCounts(DEFAULT_REGULATION);
  const requirementLines: string[] = [];
  if (input.buildAround.trim()) requirementLines.push(`Build around: ${input.buildAround.trim()}.`);
  if (input.preferredStrategy.trim()) requirementLines.push(`Preferred team strategy/playstyle: ${input.preferredStrategy.trim()}.`);
  if (input.requiredPokemon.trim()) requirementLines.push(`Required Pokémon (must be on the team): ${input.requiredPokemon.trim()}.`);
  if (input.exclusions.trim()) requirementLines.push(`Exclude these Pokémon: ${input.exclusions.trim()}.`);
  if (input.otherRequirements.trim()) requirementLines.push(`Other requirements: ${input.otherRequirements.trim()}.`);

  const existingTeamBlock = input.existingTeamText
    ? `\nHere is an existing team ("${input.existingTeamName}") to improve rather than replace outright - keep what already works unless my other requirements above say otherwise:\n${input.existingTeamText}\n`
    : "";

  return `I need a complete Pokémon VGC team and battle strategy for ${DEFAULT_REGULATION.name} (${DEFAULT_REGULATION.battleFormat}, bring ${DEFAULT_REGULATION.bringCount} of ${DEFAULT_REGULATION.rosterSize}, level cap ${DEFAULT_REGULATION.levelCap}).

${requirementLines.length > 0 ? requirementLines.join("\n") : "No specific requirements - your choice of a strong, coherent Regulation M-D team."}
${existingTeamBlock}
Format rules for this regulation (do not violate these):
- Roster size: exactly ${DEFAULT_REGULATION.rosterSize} Pokémon.
- Bring ${DEFAULT_REGULATION.bringCount} of those ${DEFAULT_REGULATION.rosterSize} to each battle: every lead combination's leadMembers + backlineMembers together must total exactly ${DEFAULT_REGULATION.bringCount} entries (${leadCount} lead(s) + ${backlineCount} backline, since this is ${DEFAULT_REGULATION.battleFormat}).
- Level cap: ${DEFAULT_REGULATION.levelCap}.
- At most ${DEFAULT_REGULATION.megaLimitPerBattle} Pokémon may Mega Evolve in a single battle. If the roster has two Mega-capable Pokémon, never bring both in the same lead combination's brought set, and set "plannedMegaMember" to say which one Mega Evolves in any plan that includes one.
- Species Clause: no duplicate species across the ${DEFAULT_REGULATION.speciesClauseScope}.
- Item Clause: no duplicate held items across the ${DEFAULT_REGULATION.itemClauseScope}.

Return your answer as a single JSON document inside one \`\`\`json code fence, matching this schema exactly ("schemaVersion" must be 1):

- team: { name, description?, regulationId: "${DEFAULT_REGULATION.id}", playstyle? }
- showdownText: the whole team as a normal Pokémon Showdown export (species, item, ability, EVs as the usual 0-252 per stat, nature, up to 4 moves per Pokémon) - do not invent a different stat syntax, standard EVs are converted automatically.
- strategy: { description?, playstyle?, primaryWinCondition, secondaryWinCondition?, memberRoles[], leadCombinations[], matchups[], threats[], variations[] }

Important rules for the "strategy" section:
- Every "memberIndex" is 0-based and must match that Pokémon's position in showdownText; "expectedPokemonName" must be its exact name.
- Each leadCombinations[] entry needs leadMembers + backlineMembers totaling exactly ${DEFAULT_REGULATION.bringCount} distinct Pokémon (no repeats), an "isPrimary" flag, "strategyCategory", "synergyExplanation", "openingPlan", "openingActions" (one per lead member, with a real "moveName" when it's a move), and its own "contingencies" - each contingency may ONLY reference Pokémon already in that same combination's leadMembers/backlineMembers, never a benched Pokémon.
- Also include these short fields on every leadCombinations[] entry, for a compact card display - keep them genuinely brief, not a second copy of the full explanation: "title" (a short 2-4 word strategy name, e.g. "Speed control offense"), "shortSummary" (exactly one sentence), "openingSummary" (one short sentence covering the opening play as a whole - don't just restate openingActions' text), "goodAgainst" and "cautionAgainst" (each an array of about 3 short tags - archetype or type names, not full sentences).
- leadCombinations may optionally include "alternativeMembers" - Pokémon NOT brought in that plan, kept separate from the brought set.
- matchups[] may link to a lead combination via "recommendedLeadId" (give your lead combinations unique, readable ids and reuse them here) or specify bespoke "recommendedLeadMembers"/"recommendedBacklineMembers" instead.
- variations[] must be "kind": "full-team" (a complete, independently-importable Showdown block) or "kind": "partial-change" (changes[], each with the COMPLETE replacement Showdown block for that one roster slot - not just the move/item that changed, since it replaces the whole slot).
- Do not invent Pokémon, moves, abilities, or items that don't exist, and do not claim a move is legal unless you're confident it's really in that Pokémon's learnset.

Before returning your answer, double-check every item, ability, and move against the current Pokémon Champions ruleset (${DEFAULT_REGULATION.name}, Scarlet/Violet):
- Some items, abilities, and moves from older generations or other formats are NOT present in this ruleset (for example, Safety Goggles does not exist in this game's item pool) - do not assume something is legal just because it existed in a past generation or a different game's format.
- Verify each move is actually part of THAT SPECIFIC Pokémon's real learnset in this generation (including any form change, e.g. a Mega Evolution) - do not reuse a move from a similar-looking Pokémon or an older generation's learnset.
- If you are not fully confident a specific item, ability, or move is both real and legal for that exact Pokémon in this ruleset, do not guess - either pick a build you are confident is legal, or explicitly flag the uncertainty in the team/strategy description so it can be checked.

Here is a complete worked example in the exact format expected (a different team/strategy than what I'm asking for above - follow its structure, not its content):

\`\`\`json
${ENHANCED_IMPORT_EXAMPLE}
\`\`\``;
}

export default function GeneratePromptScreen() {
  const { teams } = useTeams();
  const bottomSafePadding = useBottomSafePadding();
  const [buildAround, setBuildAround] = useState("");
  const [preferredStrategy, setPreferredStrategy] = useState("");
  const [requiredPokemon, setRequiredPokemon] = useState("");
  const [exclusions, setExclusions] = useState("");
  const [otherRequirements, setOtherRequirements] = useState("");
  const [existingTeamId, setExistingTeamId] = useState<string | null>(null);
  const [generated, setGenerated] = useState<string | null>(null);

  const existingTeam = teams.find((t) => t.id === existingTeamId) ?? null;

  const handleGenerate = () => {
    const existingTeamText = existingTeam
      ? serializeTeamToShowdownText(existingTeam, {
          formsById: FORMS_BY_ID,
          abilitiesById: ABILITIES_BY_ID,
          itemsById: ITEMS_BY_ID,
          movesById: MOVES_BY_ID,
          statAlignmentsById: STAT_ALIGNMENTS_BY_ID,
        })
      : null;
    setGenerated(
      buildPrompt({
        buildAround,
        preferredStrategy,
        requiredPokemon,
        exclusions,
        otherRequirements,
        existingTeamText,
        existingTeamName: existingTeam?.name ?? null,
      }),
    );
  };

  const canCopy = Platform.OS === "web" && typeof navigator !== "undefined" && !!navigator.clipboard;
  const handleCopy = async () => {
    if (!generated) return;
    try {
      await navigator.clipboard.writeText(generated);
      showAlert("Copied", "Prompt copied to clipboard - paste it into ChatGPT, Claude, or your AI of choice.");
    } catch {
      showAlert("Couldn't copy", "Select the text below and copy it manually.");
    }
  };

  return (
    <ResponsiveScreen maxWidth={720}>
      <ScrollView style={styles.container} contentContainerStyle={[styles.content, { paddingBottom: bottomSafePadding }]}>
        <Text style={styles.helper}>
          Fill in as much or as little as you like, then generate a prompt to paste into an external AI (ChatGPT,
          Claude, etc.). It returns a complete team and battle strategy you can paste into Import Team.
        </Text>

        <Text style={styles.label}>Regulation</Text>
        <Text style={styles.helper}>
          {DEFAULT_REGULATION.name} ({DEFAULT_REGULATION.battleFormat}, bring {DEFAULT_REGULATION.bringCount} of{" "}
          {DEFAULT_REGULATION.rosterSize}) - the only regulation this app currently supports.
        </Text>

        <Text style={styles.label}>Pokémon or Mega Evolution to build around</Text>
        <TextInput
          style={styles.input}
          value={buildAround}
          onChangeText={setBuildAround}
          placeholder="e.g. Mega Charizard Y"
          placeholderTextColor={elementalColors.textFaint}
        />

        <Text style={styles.label}>Preferred team strategy</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          value={preferredStrategy}
          onChangeText={setPreferredStrategy}
          placeholder="e.g. Trick Room, or sun offense"
          placeholderTextColor={elementalColors.textFaint}
          multiline
        />

        <Text style={styles.label}>Required Pokémon</Text>
        <TextInput
          style={styles.input}
          value={requiredPokemon}
          onChangeText={setRequiredPokemon}
          placeholder="e.g. Incineroar, Rillaboom"
          placeholderTextColor={elementalColors.textFaint}
        />

        <Text style={styles.label}>Exclusions</Text>
        <TextInput
          style={styles.input}
          value={exclusions}
          onChangeText={setExclusions}
          placeholder="e.g. no legendaries"
          placeholderTextColor={elementalColors.textFaint}
        />

        <Text style={styles.label}>Existing team to improve (optional)</Text>
        <View style={styles.chipRow}>
          <Chip label="None" selected={existingTeamId === null} onPress={() => setExistingTeamId(null)} />
          {teams.map((t) => (
            <Chip key={t.id} label={t.name} selected={existingTeamId === t.id} onPress={() => setExistingTeamId(t.id)} />
          ))}
        </View>

        <Text style={styles.label}>Other competitive requirements</Text>
        <TextInput
          style={[styles.input, styles.multilineInput]}
          value={otherRequirements}
          onChangeText={setOtherRequirements}
          placeholder="Anything else the AI should know"
          placeholderTextColor={elementalColors.textFaint}
          multiline
        />

        <Button label="Generate AI Prompt" onPress={handleGenerate} />

        {generated && (
          <View style={styles.outputCard}>
            <Text selectable style={styles.outputText}>
              {generated}
            </Text>
            {canCopy ? (
              <Button label="Copy to Clipboard" onPress={handleCopy} variant="secondary" />
            ) : (
              <Text style={styles.hint}>Press and hold the text above to select and copy it.</Text>
            )}
          </View>
        )}
      </ScrollView>
    </ResponsiveScreen>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  content: { padding: spacing.lg, gap: spacing.sm },
  helper: { fontSize: 13, color: elementalColors.textMuted, lineHeight: 18 },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginTop: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    backgroundColor: elementalColors.surface,
    color: elementalColors.text,
    padding: spacing.sm,
    fontSize: 14,
  },
  multilineInput: { minHeight: 70, textAlignVertical: "top" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
  outputCard: {
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: 20,
  },
  outputText: { fontFamily: "monospace", fontSize: 12, color: elementalColors.text, lineHeight: 17 },
  hint: { fontSize: 12, color: elementalColors.textMuted, textAlign: "center" },
});
