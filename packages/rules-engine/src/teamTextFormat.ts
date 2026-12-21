import type { Ability, Item, Move, PokemonForm, StatAlignment, StatAllocation, StatKey, Team, TeamMember } from "@pokemon-champions/schemas";

const STAT_KEYS: StatKey[] = ["hp", "attack", "defense", "specialAttack", "specialDefense", "speed"];

// The de facto standard plain-text team format most external tools
// (Pokemon Showdown, Pikalytics' "Export" button, Victory Road, forum/
// Discord posts) read and write. Champions has no official EV support of
// its own to check an EV->Stat-Point conversion against - there's no
// primary source for this, it's a judgment call - so SHOWDOWN_EV_MAX and
// convertEvsToStatPoints below are a documented heuristic (proportional
// scale, trimmed down to the 66-point budget by shaving the single
// largest stat first), not a verified game fact. See ARCHITECTURE.md.
export const SHOWDOWN_EV_MAX = 252;

const SHOWDOWN_STAT_ABBREVIATIONS: Record<string, StatKey> = {
  hp: "hp",
  atk: "attack",
  def: "defense",
  spa: "specialAttack",
  spd: "specialDefense",
  spe: "speed",
};

const STAT_KEY_TO_ABBREVIATION: Record<StatKey, string> = {
  hp: "HP",
  attack: "Atk",
  defense: "Def",
  specialAttack: "SpA",
  specialDefense: "SpD",
  speed: "Spe",
};

export function convertEvsToStatPoints(evs: Partial<Record<StatKey, number>>): StatAllocation {
  const raw = {} as Record<StatKey, number>;
  for (const key of STAT_KEYS) {
    const ev = Math.max(0, Math.min(SHOWDOWN_EV_MAX, evs[key] ?? 0));
    raw[key] = Math.min(32, Math.round((ev / SHOWDOWN_EV_MAX) * 32));
  }
  let total = STAT_KEYS.reduce((sum, key) => sum + raw[key], 0);
  while (total > 66) {
    let maxKey = STAT_KEYS[0]!;
    for (const key of STAT_KEYS) if (raw[key] > raw[maxKey]) maxKey = key;
    raw[maxKey] -= 1;
    total -= 1;
  }
  return raw as StatAllocation;
}

export function convertStatPointsToEvs(allocation: StatAllocation): Record<StatKey, number> {
  const evs = {} as Record<StatKey, number>;
  for (const key of STAT_KEYS) {
    evs[key] = Math.round((allocation[key] / 32) * SHOWDOWN_EV_MAX);
  }
  return evs;
}

// Exported for battleStrategyValidation.ts, which needs the exact same
// by-name resolution semantics for expectedPokemonName checks as this
// parser uses for species/ability/item/move names, rather than re-deriving
// matching logic.
export function normalizeName(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[-_]/g, " ")
    .replace(/[.'’]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildNameIndex<T>(records: T[], nameOf: (record: T) => string): Map<string, T> {
  const index = new Map<string, T>();
  for (const record of records) {
    const key = normalizeName(nameOf(record));
    if (!index.has(key)) index.set(key, record);
  }
  return index;
}

// Showdown writes Mega forms as a suffix ("Absol-Mega", "Charizard-Mega-Y");
// this project's own fixture names them with a "Mega" prefix instead
// ("Mega Absol", "Mega Charizard Y", matching the real two-variant-Mega
// naming this dex already uses, e.g. "Mega Absol Z"). Produces normalized
// candidates to try against the forms index, most specific first.
function megaNameCandidates(speciesRaw: string): string[] {
  const candidates = [normalizeName(speciesRaw)];
  const match = /^(.+?)-mega(?:-([a-z]))?$/i.exec(speciesRaw.trim());
  if (match) {
    const [, base, letter] = match;
    candidates.unshift(normalizeName(letter ? `Mega ${base} ${letter}` : `Mega ${base}`));
  }
  return candidates;
}

export function resolveForm(speciesRaw: string, formsByName: Map<string, PokemonForm>): PokemonForm | undefined {
  for (const candidate of megaNameCandidates(speciesRaw)) {
    const form = formsByName.get(candidate);
    if (form) return form;
  }
  return undefined;
}

function parseEvLine(line: string): Partial<Record<StatKey, number>> {
  const evs: Partial<Record<StatKey, number>> = {};
  for (const part of line.split("/")) {
    const match = /^\s*(\d+)\s*([a-zA-Z]+)\s*$/.exec(part);
    if (!match) continue;
    const statKey = SHOWDOWN_STAT_ABBREVIATIONS[match[2]!.toLowerCase()];
    if (statKey) evs[statKey] = Number(match[1]);
  }
  return evs;
}

function blankTeamMember(): TeamMember {
  return {
    formId: null,
    itemId: null,
    abilityId: null,
    statAlignmentId: null,
    statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
    moveIds: [],
  };
}

export interface TeamTextFixtures {
  forms: PokemonForm[];
  abilities: Ability[];
  items: Item[];
  moves: Move[];
  statAlignments: StatAlignment[];
}

export interface ParsedTeamText {
  members: TeamMember[];
  warnings: string[];
}

// Tolerant line-based parser for the Showdown export format. Never throws -
// anything it can't resolve (an unrecognized species/ability/item/move/
// Stat Alignment name) is left unset and reported as a warning instead of
// guessed, same "don't silently resolve a gap" rule the rest of this app
// follows. `Level`/`Shiny`/`Tera Type`/`IVs`/`Happiness` lines are
// recognized and ignored outright (Champions is fixed Level 50/31-IV, see
// rules-engine/stats.ts, and has no Tera mechanic modeled).
export function parseShowdownTeamText(text: string, fixtures: TeamTextFixtures, rosterSize: number): ParsedTeamText {
  const formsByName = buildNameIndex(fixtures.forms, (f) => f.name);
  const abilitiesByName = buildNameIndex(fixtures.abilities, (a) => a.name);
  const itemsByName = buildNameIndex(fixtures.items, (i) => i.name);
  const movesByName = buildNameIndex(fixtures.moves, (m) => m.name);
  const alignmentsByName = buildNameIndex(fixtures.statAlignments, (s) => s.name);
  const defaultAlignmentId = alignmentsByName.get("hardy")?.id ?? null;

  const blocks = text
    .split(/\r?\n\s*\r?\n/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0);

  const warnings: string[] = [];
  if (blocks.length > rosterSize) {
    warnings.push(
      `Found ${blocks.length} Pokémon, but the roster only has ${rosterSize} slots - the last ${blocks.length - rosterSize} were dropped.`,
    );
  }

  const members = blocks.slice(0, rosterSize).map((block, index) => {
    const lines = block
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const label = `Pokémon ${index + 1}`;
    const member = blankTeamMember();
    if (lines.length === 0) return member;

    const headerLine = lines[0]!;
    const atSplit = headerLine.split(/\s+@\s+/);
    let speciesSegment = atSplit[0]!;
    const itemName = atSplit[1]?.trim();
    const parenMatch = /\(([^)]+)\)/.exec(speciesSegment);
    if (parenMatch && !/^[mf]$/i.test(parenMatch[1]!.trim())) {
      speciesSegment = parenMatch[1]!;
    }
    speciesSegment = speciesSegment.replace(/\s*\((?:M|F)\)\s*$/i, "").trim();

    const form = resolveForm(speciesSegment, formsByName);
    if (form) {
      member.formId = form.id;
      member.abilityId = form.abilityIds[0] ?? null;
    } else {
      warnings.push(`${label}: couldn't match "${speciesSegment}" to a known Pokémon - left blank.`);
    }

    if (itemName) {
      const item = itemsByName.get(normalizeName(itemName));
      if (item) member.itemId = item.id;
      else warnings.push(`${label}: couldn't match item "${itemName}" - left unset.`);
    }

    const moveIds: string[] = [];
    for (const line of lines.slice(1)) {
      const abilityMatch = /^Ability:\s*(.+)$/i.exec(line);
      if (abilityMatch) {
        const ability = abilitiesByName.get(normalizeName(abilityMatch[1]!));
        if (ability) member.abilityId = ability.id;
        else warnings.push(`${label}: couldn't match ability "${abilityMatch[1]}" - kept the Pokémon's default.`);
        continue;
      }
      const evMatch = /^EVs:\s*(.+)$/i.exec(line);
      if (evMatch) {
        member.statAllocation = convertEvsToStatPoints(parseEvLine(evMatch[1]!));
        continue;
      }
      const natureMatch = /^(\w+)\s+Nature$/i.exec(line);
      if (natureMatch) {
        const alignment = alignmentsByName.get(normalizeName(natureMatch[1]!));
        if (alignment) member.statAlignmentId = alignment.id;
        else warnings.push(`${label}: couldn't match Stat Alignment "${natureMatch[1]}" - defaulted to Hardy.`);
        continue;
      }
      if (/^(Level|Shiny|Tera Type|IVs|Happiness):/i.test(line)) continue;
      const moveMatch = /^[-~]\s*(.+)$/.exec(line);
      if (moveMatch) {
        const move = movesByName.get(normalizeName(moveMatch[1]!));
        if (move) {
          if (moveIds.length < 4) moveIds.push(move.id);
        } else {
          warnings.push(`${label}: couldn't match move "${moveMatch[1]}" - skipped.`);
        }
      }
    }
    member.moveIds = moveIds;
    if (member.statAlignmentId === null) member.statAlignmentId = defaultAlignmentId;
    return member;
  });

  while (members.length < rosterSize) members.push(blankTeamMember());

  return { members, warnings };
}

export interface TeamTextByIdFixtures {
  formsById: Record<string, PokemonForm>;
  abilitiesById: Record<string, Ability>;
  itemsById: Record<string, Item>;
  movesById: Record<string, Move>;
  statAlignmentsById: Record<string, StatAlignment>;
}

// Round-trips Stat Points back to an approximate EV spread (the inverse of
// convertEvsToStatPoints) so a re-import of this app's own export - or a
// read by a mainline tool - gets a sensible value, not the raw 0-32 number
// misrepresented as an EV.
export function serializeTeamToShowdownText(team: Team, fixtures: TeamTextByIdFixtures): string {
  const blocks = team.members
    .filter((member): member is TeamMember & { formId: string } => member.formId !== null)
    .map((member) => {
      const form = fixtures.formsById[member.formId];
      const item = member.itemId ? fixtures.itemsById[member.itemId] : undefined;
      const lines: string[] = [];
      const speciesName = form?.name ?? "Unknown Pokémon";
      lines.push(item ? `${speciesName} @ ${item.name}` : speciesName);

      const ability = member.abilityId ? fixtures.abilitiesById[member.abilityId] : undefined;
      if (ability) lines.push(`Ability: ${ability.name}`);

      const evs = convertStatPointsToEvs(member.statAllocation);
      const evParts = STAT_KEYS.filter((key) => evs[key] > 0).map((key) => `${evs[key]} ${STAT_KEY_TO_ABBREVIATION[key]}`);
      if (evParts.length > 0) lines.push(`EVs: ${evParts.join(" / ")}`);

      const alignment = member.statAlignmentId ? fixtures.statAlignmentsById[member.statAlignmentId] : undefined;
      if (alignment) lines.push(`${alignment.name} Nature`);

      for (const moveId of member.moveIds) {
        const move = fixtures.movesById[moveId];
        if (move) lines.push(`- ${move.name}`);
      }

      return lines.join("\n");
    });

  return blocks.join("\n\n");
}
