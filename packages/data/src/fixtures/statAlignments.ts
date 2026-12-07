import type { StatAlignment } from "@pokemon-champions/schemas";

// Real mainline nature names/stat pairs, carried over unchanged as
// Champions' "Stat Alignment" renaming (see STAT_ALIGNMENT_SOURCE in
// provenanceSources.ts for what was checked this session and the one
// conflicting, uncorroborated source noted rather than silently ignored).
// This replaces the earlier placeholder-named 5-entry fixture.
export const STAT_ALIGNMENT_FIXTURE: StatAlignment[] = [
  { id: "hardy", name: "Hardy", increasedStat: null, decreasedStat: null },
  { id: "lonely", name: "Lonely", increasedStat: "attack", decreasedStat: "defense" },
  { id: "brave", name: "Brave", increasedStat: "attack", decreasedStat: "speed" },
  { id: "adamant", name: "Adamant", increasedStat: "attack", decreasedStat: "specialAttack" },
  { id: "naughty", name: "Naughty", increasedStat: "attack", decreasedStat: "specialDefense" },
  { id: "bold", name: "Bold", increasedStat: "defense", decreasedStat: "attack" },
  { id: "docile", name: "Docile", increasedStat: null, decreasedStat: null },
  { id: "relaxed", name: "Relaxed", increasedStat: "defense", decreasedStat: "speed" },
  { id: "impish", name: "Impish", increasedStat: "defense", decreasedStat: "specialAttack" },
  { id: "lax", name: "Lax", increasedStat: "defense", decreasedStat: "specialDefense" },
  { id: "timid", name: "Timid", increasedStat: "speed", decreasedStat: "attack" },
  { id: "hasty", name: "Hasty", increasedStat: "speed", decreasedStat: "defense" },
  { id: "serious", name: "Serious", increasedStat: null, decreasedStat: null },
  { id: "jolly", name: "Jolly", increasedStat: "speed", decreasedStat: "specialAttack" },
  { id: "naive", name: "Naive", increasedStat: "speed", decreasedStat: "specialDefense" },
  { id: "modest", name: "Modest", increasedStat: "specialAttack", decreasedStat: "attack" },
  { id: "mild", name: "Mild", increasedStat: "specialAttack", decreasedStat: "defense" },
  { id: "quiet", name: "Quiet", increasedStat: "specialAttack", decreasedStat: "speed" },
  { id: "bashful", name: "Bashful", increasedStat: null, decreasedStat: null },
  { id: "rash", name: "Rash", increasedStat: "specialAttack", decreasedStat: "specialDefense" },
  { id: "calm", name: "Calm", increasedStat: "specialDefense", decreasedStat: "attack" },
  { id: "gentle", name: "Gentle", increasedStat: "specialDefense", decreasedStat: "defense" },
  { id: "sassy", name: "Sassy", increasedStat: "specialDefense", decreasedStat: "speed" },
  { id: "careful", name: "Careful", increasedStat: "specialDefense", decreasedStat: "specialAttack" },
  { id: "quirky", name: "Quirky", increasedStat: null, decreasedStat: null },
];
