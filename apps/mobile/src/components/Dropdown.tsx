import type { ReactNode } from "react";
import { useMemo, useState } from "react";
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type ImageSourcePropType } from "react-native";
import { elementalColors } from "../constants/elementalTheme";
import { colors, radius } from "../constants/theme";

// Generic modal-backed select: a single-line trigger that opens a searchable,
// optionally-grouped option list. Replaces ChipRow's horizontal-scroll-of-
// chips UX for fields with too many options to scan sideways (species, moves).
//
// `theme="dark"` opts a call site into the Elemental Pokédex palette - added
// because this component's default (light) colors render near-invisible
// labels when embedded in an already-migrated dark screen (e.g. Pokédex's
// filter row: "Type"/"Mega"/"Sort by" using colors.textPrimary, a dark color
// meant for a light background). Defaults to the original light styling so
// screens not yet migrated (team editor, etc.) are unaffected.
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
  theme = "light",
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
  theme?: "light" | "dark";
}) {
  const dark = theme === "dark";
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
      <Text style={[styles.label, dark && darkStyles.label]}>{label}</Text>
      <View style={styles.triggerRow}>
        <Pressable style={[styles.trigger, styles.triggerFlex, dark && darkStyles.trigger]} onPress={() => setOpen(true)}>
          <View style={styles.triggerLabelRow}>
            {selected && getIcon && getIcon(selected) && (
              <Image source={getIcon(selected)} style={styles.icon} resizeMode="contain" />
            )}
            {selected && getAccentColor && (
              <View style={[styles.swatch, { backgroundColor: getAccentColor(selected) }]} />
            )}
            <Text
              style={[
                styles.triggerText,
                dark && darkStyles.triggerText,
                !selected && !(selectedId === null && allowNone) && (dark ? darkStyles.placeholder : styles.placeholder),
              ]}
            >
              {triggerLabel}
            </Text>
            {selected && renderBadge && renderBadge(selected)}
          </View>
          <Text style={[styles.chevron, dark && darkStyles.chevron]}>▾</Text>
        </Pressable>
        {trailingAccessory}
      </View>
      {note && <Text style={[styles.note, dark && darkStyles.note]}>{note}</Text>}

      <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
        <Pressable style={[styles.backdrop, dark && darkStyles.backdrop]} onPress={close}>
          <Pressable style={[styles.sheet, dark && darkStyles.sheet]} onPress={() => {}}>
            <Text style={[styles.sheetTitle, dark && darkStyles.sheetTitle]}>{label}</Text>
            {searchable && (
              <TextInput
                style={[styles.search, dark && darkStyles.search]}
                placeholder="Search…"
                placeholderTextColor={dark ? elementalColors.textMuted : undefined}
                value={query}
                onChangeText={setQuery}
                autoCorrect={false}
              />
            )}
            <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
              {allowNone && (
                <Pressable
                  style={[styles.option, selectedId === null && (dark ? darkStyles.optionSelected : styles.optionSelected)]}
                  onPress={() => {
                    onSelect(null);
                    close();
                  }}
                >
                  <Text
                    style={[
                      styles.optionText,
                      dark && darkStyles.optionText,
                      selectedId === null && (dark ? darkStyles.optionTextSelected : styles.optionTextSelected),
                    ]}
                  >
                    {noneLabel}
                  </Text>
                </Pressable>
              )}
              {groups.map((group) => (
                <View key={group.key ?? "__flat__"}>
                  {group.key && (
                    <Text
                      style={[
                        styles.groupHeader,
                        dark && darkStyles.groupHeader,
                        getAccentColor && { color: getAccentColor(group.items[0]) },
                      ]}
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
                        style={[styles.option, isSelected && (dark ? darkStyles.optionSelected : styles.optionSelected)]}
                        onPress={() => {
                          onSelect(id);
                          close();
                        }}
                      >
                        {getIcon && getIcon(option) && (
                          <Image source={getIcon(option)} style={styles.icon} resizeMode="contain" />
                        )}
                        {getAccentColor && (
                          <View style={[styles.swatch, { backgroundColor: getAccentColor(option) }]} />
                        )}
                        <Text
                          style={[
                            styles.optionText,
                            styles.optionTextFlex,
                            dark && darkStyles.optionText,
                            isSelected && (dark ? darkStyles.optionTextSelected : styles.optionTextSelected),
                          ]}
                        >
                          {getLabel(option)}
                        </Text>
                        {renderBadge && renderBadge(option)}
                      </Pressable>
                    );
                  })}
                </View>
              ))}
              {filtered.length === 0 && <Text style={[styles.empty, dark && darkStyles.empty]}>No matches.</Text>}
            </ScrollView>
            <Pressable style={styles.closeButton} onPress={close}>
              <Text style={[styles.closeButtonText, dark && darkStyles.closeButtonText]}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: "700", color: colors.textPrimary, marginBottom: 6 },
  note: { fontSize: 11, color: colors.textMuted, marginTop: 4 },
  triggerRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  trigger: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  triggerFlex: { flex: 1 },
  triggerLabelRow: { flexDirection: "row", alignItems: "center", flex: 1 },
  triggerText: { fontSize: 14, color: colors.textPrimary, fontWeight: "600" },
  icon: { width: 24, height: 24, marginRight: 6 },
  swatch: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  placeholder: { color: colors.textMuted, fontWeight: "400" },
  chevron: { fontSize: 12, color: colors.textSecondary },
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "flex-end",
  },
  sheet: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    maxHeight: "75%",
    padding: 16,
  },
  sheetTitle: { fontSize: 15, fontWeight: "700", marginBottom: 8, color: colors.textPrimary },
  search: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    marginBottom: 8,
  },
  list: { flexGrow: 0 },
  groupHeader: {
    fontSize: 12,
    fontWeight: "700",
    color: colors.textMuted,
    textTransform: "uppercase",
    paddingTop: 10,
    paddingBottom: 4,
  },
  option: { flexDirection: "row", alignItems: "center", paddingVertical: 10, paddingHorizontal: 8, borderRadius: radius.sm },
  optionSelected: { backgroundColor: colors.primarySoft },
  optionText: { fontSize: 14, color: colors.textPrimary },
  optionTextFlex: { flex: 1 },
  optionTextSelected: { color: colors.primary, fontWeight: "700" },
  empty: { textAlign: "center", color: colors.textMuted, paddingVertical: 20 },
  closeButton: { marginTop: 10, alignItems: "center", paddingVertical: 10 },
  closeButtonText: { fontSize: 14, fontWeight: "600", color: colors.primary },
});

// Overrides applied on top of `styles` when `theme="dark"` - see this
// file's header comment.
const darkStyles = StyleSheet.create({
  label: { color: elementalColors.textMuted },
  note: { color: elementalColors.textFaint },
  trigger: { backgroundColor: elementalColors.raisedSurface, borderWidth: 1, borderColor: elementalColors.border },
  triggerText: { color: elementalColors.text },
  placeholder: { color: elementalColors.textMuted, fontWeight: "400" },
  chevron: { color: elementalColors.textMuted },
  backdrop: { backgroundColor: elementalColors.overlay },
  sheet: { backgroundColor: elementalColors.raisedSurface },
  sheetTitle: { color: elementalColors.text },
  search: { borderColor: elementalColors.border, backgroundColor: elementalColors.surface, color: elementalColors.text },
  groupHeader: { color: elementalColors.textMuted },
  optionSelected: { backgroundColor: elementalColors.primarySoft },
  optionText: { color: elementalColors.text },
  optionTextSelected: { color: elementalColors.primary, fontWeight: "700" },
  empty: { color: elementalColors.textMuted },
  closeButtonText: { color: elementalColors.primary },
});
