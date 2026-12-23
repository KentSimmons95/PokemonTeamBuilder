import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { AppShell } from "../src/components/AppShell";
import { ChipRow } from "../src/components/ChipRow";
import { ExpandableCard } from "../src/components/ExpandableCard";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { SearchField } from "../src/components/SearchField";
import { StatusBadge, type StatusTone } from "../src/components/StatusBadge";
import { TypeBadgeRow } from "../src/components/TypeBadge";
import { elementalColors, fontFamily, spacing } from "../src/constants/elementalTheme";
import { POKEMON_ARTWORK_SPRITES } from "../src/constants/sprites";
import { useBottomSafePadding } from "../src/hooks/useBottomSafePadding";
import {
  MECHANICS_CATEGORY_LABELS,
  MECHANICS_FACTS,
  type MechanicsCategory,
  type VerificationTier,
} from "../src/state/mechanicsReference";

const TIER_LABEL: Record<VerificationTier, string> = {
  modeled: "Modeled in this app",
  corroborated: "Corroborated, not re-verified",
  unverified: "Not yet verified for Champions",
};

const TIER_TONE: Record<VerificationTier, StatusTone> = {
  modeled: "success",
  corroborated: "warning",
  unverified: "neutral",
};

const CATEGORY_OPTIONS = Object.entries(MECHANICS_CATEGORY_LABELS).map(([id, label]) => ({ id, label }));

const header = (
  <ScreenHeader
    title="Mechanics"
    backgroundImage={require("../assets/headers/mechanics-ruins.webp")}
    pokemonOverlay={POKEMON_ARTWORK_SPRITES["metagross"]}
  />
);

export default function MechanicsReferenceScreen() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<MechanicsCategory | null>(null);
  const listBottomPadding = useBottomSafePadding();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MECHANICS_FACTS.filter((fact) => {
      if (category && fact.category !== category) return false;
      if (q && !fact.title.toLowerCase().includes(q) && !fact.body.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, category]);

  return (
    <AppShell active="mechanics" header={header}>
    <View style={styles.container}>
      <View style={styles.filters}>
        <SearchField value={query} onChangeText={setQuery} placeholder="Search mechanics…" />
        <ChipRow
          label="Category"
          options={CATEGORY_OPTIONS}
          selectedId={category}
          getId={(o) => o.id}
          getLabel={(o) => o.label}
          allowNone
          noneLabel="All"
          onSelect={(id) => setCategory(id as MechanicsCategory | null)}
          size="sm"
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(fact) => fact.id}
        contentContainerStyle={[styles.listContent, { paddingBottom: listBottomPadding }]}
        renderItem={({ item: fact }) => (
          <ExpandableCard
            header={
              <>
                <View style={styles.cardHeader}>
                  <Text style={styles.categoryLabel}>{MECHANICS_CATEGORY_LABELS[fact.category]}</Text>
                  <StatusBadge tone={TIER_TONE[fact.tier]} label={TIER_LABEL[fact.tier]} size="sm" />
                </View>
                <Text style={styles.title}>{fact.title}</Text>
                <Text style={styles.summary}>{fact.summary}</Text>
                {(fact.relatedTypes || fact.multiplierLabel) && (
                  <View style={styles.badgeRow}>
                    {fact.relatedTypes && <TypeBadgeRow types={fact.relatedTypes} size="sm" />}
                    {fact.multiplierLabel && <Text style={styles.multiplier}>{fact.multiplierLabel}</Text>}
                  </View>
                )}
              </>
            }
          >
            <Text style={styles.body}>{fact.body}</Text>
          </ExpandableCard>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No mechanics match.</Text>}
      />
    </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  filters: { padding: spacing.lg, paddingBottom: 4, gap: spacing.xs },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: 24, gap: spacing.sm },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  categoryLabel: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    textTransform: "uppercase",
  },
  title: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text, marginTop: 6 },
  summary: { fontSize: 12, color: elementalColors.textMuted, lineHeight: 17, marginTop: 4 },
  badgeRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 8 },
  multiplier: { fontSize: 16, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.primary },
  body: { fontSize: 12, color: elementalColors.textMuted, lineHeight: 17 },
  empty: { textAlign: "center", color: elementalColors.textFaint, marginTop: 40 },
});
