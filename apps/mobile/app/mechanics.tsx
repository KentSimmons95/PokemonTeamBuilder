import { useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { AppShell } from "../src/components/AppShell";
import { ChipRow } from "../src/components/ChipRow";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { elementalColors, fontFamily, radius, spacing } from "../src/constants/elementalTheme";
import { POKEMON_ARTWORK_SPRITES } from "../src/constants/sprites";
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

const TIER_COLOR: Record<VerificationTier, string> = {
  modeled: elementalColors.success,
  corroborated: elementalColors.warning,
  unverified: elementalColors.textFaint,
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
        <TextInput
          style={styles.search}
          placeholder="Search mechanics…"
          placeholderTextColor={elementalColors.textMuted}
          value={query}
          onChangeText={setQuery}
          autoCorrect={false}
        />
        <ChipRow
          label="Category"
          options={CATEGORY_OPTIONS}
          selectedId={category}
          getId={(o) => o.id}
          getLabel={(o) => o.label}
          allowNone
          noneLabel="All"
          onSelect={(id) => setCategory(id as MechanicsCategory | null)}
        />
      </View>
      <FlatList
        data={filtered}
        keyExtractor={(fact) => fact.id}
        contentContainerStyle={styles.listContent}
        renderItem={({ item: fact }) => (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={styles.categoryLabel}>{MECHANICS_CATEGORY_LABELS[fact.category]}</Text>
              <View style={[styles.tierBadge, { backgroundColor: TIER_COLOR[fact.tier] }]}>
                <Text style={styles.tierBadgeText}>{TIER_LABEL[fact.tier]}</Text>
              </View>
            </View>
            <Text style={styles.title}>{fact.title}</Text>
            <Text style={styles.body}>{fact.body}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No mechanics match.</Text>}
      />
    </View>
    </AppShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: elementalColors.background },
  filters: { padding: spacing.lg, paddingBottom: 4, gap: spacing.sm },
  search: {
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 14,
    color: elementalColors.text,
  },
  listContent: { paddingHorizontal: spacing.lg, paddingBottom: 24, gap: spacing.sm },
  card: {
    borderRadius: radius.lg,
    backgroundColor: elementalColors.surface,
    padding: spacing.md,
    gap: 6,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: spacing.sm },
  categoryLabel: {
    fontSize: 11,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    textTransform: "uppercase",
  },
  tierBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: radius.pill },
  tierBadgeText: { fontSize: 10, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.background },
  title: { fontSize: 14, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.text },
  body: { fontSize: 12, color: elementalColors.textMuted, lineHeight: 17 },
  empty: { textAlign: "center", color: elementalColors.textFaint, marginTop: 40 },
});
