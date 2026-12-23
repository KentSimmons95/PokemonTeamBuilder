import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ImageSourcePropType } from "react-native";
import { elementalColors, fontFamily, radius } from "../constants/elementalTheme";

// Generic modal-backed select: a single-line trigger that opens a searchable,
// optionally-grouped option list. Replaces ChipRow's horizontal-scroll-of-
// chips UX for fields with too many options to scan sideways (species, moves).
export function Dropdown<T>({
  label,
  options,
  selectedId,
  getId,
  getLabel,
  onSelect,
  allowNone,
  noneLabel = "None",
  note,
  placeholder = "Select…",
  searchable = true,
  groupBy,
  groupOrder,
  getAccentColor,
  getIcon,
  renderBadge,
  trailingAccessory,
  compact,
}: {
  label: string;
  options: T[];
  selectedId: string | null;
  getId: (option: T) => string;
  getLabel: (option: T) => string;
  onSelect: (id: string | null) => void;
  allowNone?: boolean;
  noneLabel?: string;
  note?: string;
  placeholder?: string;
  searchable?: boolean;
  groupBy?: (option: T) => string;
  groupOrder?: string[];
  getAccentColor?: (option: T) => string;
  // Shrinks the label and trigger padding for tight filter rows (e.g.
  // Pokédex §6) without affecting every other Dropdown call site.
  compact?: boolean;
  // Small sprite thumbnail shown before the accent-color swatch, in both the
  // trigger and each option row - undefined for an option just means no
  // sprite was seeded for it (e.g. no Mega-form-specific icon set exists
  // yet), not an error, so it's skipped rather than showing a placeholder.
  getIcon?: (option: T) => ImageSourcePropType | undefined;
  // Extra per-option badge (e.g. a move's category pill) shown after the
  // accent-color swatch, in both the trigger and each option row. Separate
  // from getAccentColor since an option can have both (type color + a
  // differently-colored category badge are independent properties).
  renderBadge?: (option: T) => ReactNode;
  trailingAccessory?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const selected = options.find((option) => getId(option) === selectedId);
  const triggerLabel = selected ? getLabel(selected) : selectedId === null && allowNone ? noneLabel : placeholder;

  const filtered = useMemo(() => {
    if (!query.trim()) return options;
    const q = query.trim().toLowerCase();
    return options.filter((option) => getLabel(option).toLowerCase().includes(q));
  }, [options, query, getLabel]);

  const groups = useMemo(() => {
    if (!groupBy) return [{ key: null, items: filtered }];
    const byKey = new Map<string, T[]>();
    for (const option of filtered) {
      const key = groupBy(option);
      const list = byKey.get(key);
      if (list) list.push(option);
      else byKey.set(key, [option]);
    }
    const keys = groupOrder ? groupOrder.filter((key) => byKey.has(key)) : [...byKey.keys()].sort();
    return keys.map((key) => ({ key, items: byKey.get(key)! }));
  }, [filtered, groupBy, groupOrder]);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <View style={styles.section}>
      <Text style={[styles.label, compact && styles.labelCompact]}>{label}</Text>
      <View style={styles.triggerRow}>
        <Pressable
          style={[styles.trigger, styles.triggerFlex, compact && styles.triggerCompact]}
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`${label}: ${triggerLabel}`}
        >
          <View style={styles.triggerLabelRow}>
            {selected && getIcon && getIcon(selected) && (
              <Image source={getIcon(selected)} style={styles.icon} resizeMode="contain" />
            )}
            {selected && getAccentColor && (
              <View style={[styles.swatch, { backgroundColor: getAccentColor(selected) }]} />
            )}
            <View style={styles.labelStack}>
              <Text
                style={[
                  styles.triggerText,
                  !selected && !(selectedId === null && allowNone) && styles.placeholder,
                ]}
              >
                {triggerLabel}
              </Text>
              {selected && renderBadge && renderBadge(selected)}
            </View>
          </View>
          <Text style={styles.chevron}>▾</Text>
        </Pressable>
        {trailingAccessory}
      </View>
      {note && <Text style={styles.note}>{note}</Text>}

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={styles.backdrop} onPress={close}>
          <Pressable style={styles.sheet} onPress={() => {}}>
            <Text style={styles.sheetTitle}>{label}</Text>
            {searchable && (
              <TextInput
                style={styles.search}
                placeholder="Search…"
                placeholderTextColor={elementalColors.textMuted}
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
              />
            )}
            <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
              {allowNone && (
                <Pressable
                  style={[styles.option, selectedId === null && styles.optionSelected]}
                  onPress={() => {
                    onSelect(null);
                    close();
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={`Select ${noneLabel}`}
                >
                  <Text style={[styles.optionText, selectedId === null && styles.optionTextSelected]}>
                    {noneLabel}
                  </Text>
                </Pressable>
              )}
              {groups.map((group) => (
                <View key={group.key ?? "__flat__"}>
                  {group.key && (
                    <Text
                      style={[styles.groupHeader, getAccentColor && { color: getAccentColor(group.items[0]) }]}
                    >
                      {group.key}
                    </Text>
                  )}
                  {group.items.map((option) => {
                    const id = getId(option);
                    const isSelected = id === selectedId;
                    return (
                      <Pressable
                        key={id}
                        style={[styles.option, isSelected && styles.optionSelected]}
                        onPress={() => {
                          onSelect(id);
                          close();
                        }}
                        accessibilityRole="button"
                        accessibilityLabel={`Select ${getLabel(option)}`}
                      >
                        {getIcon && getIcon(option) && (
                          <Image source={getIcon(option)} style={styles.icon} resizeMode="contain" />
                        )}
                        {getAccentColor && (
                          <View style={[styles.swatch, { backgroundColor: getAccentColor(option) }]} />
                        )}
                        <View style={styles.labelStack}>
                          <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                            {getLabel(option)}
                          </Text>
                          {renderBadge && renderBadge(option)}
                        </View>
                      </Pressable>
                    );
                  })}
                </View>
              ))}
              {filtered.length === 0 && <Text style={styles.empty}>No matches.</Text>}
            </ScrollView>
            <Pressable style={styles.closeButton} onPress={close} accessibilityRole="button" accessibilityLabel="Close">
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 12 },
  label: { fontSize: 13, fontWeight: "700", fontFamily: fontFamily.bold, color: elementalColors.textMuted, marginBottom: 6 },
  labelCompact: { fontSize: 11, marginBottom: 2 },
  note: { fontSize: 11, fontFamily: fontFamily.regular, color: elementalColors.textFaint, marginTop: 4 },
  triggerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.raisedSurface,
    borderWidth: 1,
    borderColor: elementalColors.border,
  },
  triggerFlex: { flex: 1 },
  triggerCompact: { paddingVertical: 6 },
  triggerLabelRow: { flexDirection: "row", alignItems: "center", flex: 1 },
  // Stacks the label and an optional renderBadge (move category) on
  // separate lines, instead of inline, so the badge reads as a secondary
  // detail rather than crowding the name - shared by the trigger and every
  // option row.
  labelStack: { flex: 1, gap: 2 },
  triggerText: { fontSize: 15, fontFamily: fontFamily.semiBold, color: elementalColors.text, fontWeight: "600" },
  icon: { width: 30, height: 30, marginRight: 8 },
  swatch: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  placeholder: { color: elementalColors.textMuted, fontWeight: "400", fontFamily: fontFamily.regular },
  chevron: { fontSize: 12, color: elementalColors.textMuted },
  backdrop: {
    flex: 1,
    backgroundColor: elementalColors.overlay,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: elementalColors.raisedSurface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    maxHeight: "75%",
    padding: 16,
  },
  sheetTitle: { fontSize: 15, fontWeight: "700", fontFamily: fontFamily.bold, marginBottom: 8, color: elementalColors.text },
  search: {
    borderWidth: 1,
    borderColor: elementalColors.border,
    borderRadius: radius.sm,
    backgroundColor: elementalColors.surface,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    fontFamily: fontFamily.regular,
    color: elementalColors.text,
    marginBottom: 8,
  },
  list: { flexGrow: 0 },
  groupHeader: {
    fontSize: 12,
    fontWeight: "700",
    fontFamily: fontFamily.bold,
    color: elementalColors.textMuted,
    textTransform: "uppercase",
    paddingTop: 10,
    paddingBottom: 4,
  },
  option: { flexDirection: "row", alignItems: "center", paddingVertical: 12, paddingHorizontal: 8, borderRadius: radius.sm },
  optionSelected: { backgroundColor: elementalColors.primarySoft },
  optionText: { fontSize: 15, fontFamily: fontFamily.regular, color: elementalColors.text },
  optionTextSelected: { color: elementalColors.primary, fontWeight: "700", fontFamily: fontFamily.bold },
  empty: { textAlign: "center", fontFamily: fontFamily.regular, color: elementalColors.textMuted, paddingVertical: 20 },
  closeButton: { marginTop: 10, alignItems: "center", paddingVertical: 10 },
  closeButtonText: { fontSize: 14, fontWeight: "600", fontFamily: fontFamily.semiBold, color: elementalColors.primary },
});
