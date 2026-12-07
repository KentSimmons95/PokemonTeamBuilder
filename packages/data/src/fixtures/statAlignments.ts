import type { StatAlignment } from "@pokemon-champions/schemas";

// Descriptive ids/names on purpose: the +10%/-10% mechanic itself is
// confirmed (see STAT_FORMULA_SOURCE in provenanceSources.ts), but
// Champions' exact proper-noun naming for individual alignments was not
// confirmed this session, so this avoids fabricating names like the old
// "Adamant"/"Modest" nature names.
export const STAT_ALIGNMENT_FIXTURE: StatAlignment[] = [
  { id: "neutral", name: "Neutral", increasedStat: null, decreasedStat: null },
  { id: "plus-attack-minus-special-attack", name: "+Attack / -Sp. Atk", increasedStat: "attack", decreasedStat: "specialAttack" },
  { id: "plus-special-attack-minus-attack", name: "+Sp. Atk / -Attack", increasedStat: "specialAttack", decreasedStat: "attack" },
  { id: "plus-speed-minus-attack", name: "+Speed / -Attack", increasedStat: "speed", decreasedStat: "attack" },
  { id: "plus-defense-minus-special-attack", name: "+Defense / -Sp. Atk", increasedStat: "defense", decreasedStat: "specialAttack" },
];
