import type { Team, TeamMember } from "@pokemon-champions/schemas";
import { DEFAULT_REGULATION, FORMS, FORMS_BY_ID } from "./lookups";

// Arbitrary flavor picks, not a claimed-legal or optimized build: each
// member gets items/moves roughly matching its typing just so the editor
// screens have something non-trivial to display. Stat allocation starts at
// all zeros rather than a guessed spread. Used only for the one-time
// "Example Team" seeded on first launch (createSeedTeam) - a real
// "+ New Team" starts blank (createTeam, below).
const DEMO_MEMBER_OVERRIDES: Record<string, { itemId: string | null; moveIds: string[] }> = {
  "heatran-base": { itemId: "leftovers", moveIds: ["flash-cannon", "protect"] },
  "garchomp-base": { itemId: "choice-band", moveIds: ["earthquake", "protect"] },
  "latias-base": { itemId: null, moveIds: ["dragon-pulse", "protect"] },
  "latios-base": { itemId: "choice-specs", moveIds: ["draco-meteor", "tailwind"] },
  "dondozo-base": { itemId: "assault-vest", moveIds: ["liquidation", "protect"] },
  "tatsugiri-base": { itemId: "focus-sash", moveIds: ["icy-wind", "helping-hand"] },
};

// Must be exactly the regulation's roster size, not one member per seeded
// species - this broke silently once the dex grew past 6 species
// (ARCHITECTURE.md §13), since this used to just happen to equal 6. Prefers
// the curated demo species above (filled out from FORMS if a future
// regulation ever needs a larger roster than there are overrides for).
function buildDemoMembers(): TeamMember[] {
  const rosterSize = DEFAULT_REGULATION.rosterSize;
  const curatedFormIds = Object.keys(DEMO_MEMBER_OVERRIDES);
  const fallbackFormIds = FORMS.map((form) => form.id).filter((id) => !curatedFormIds.includes(id));
  const formIds = [...curatedFormIds, ...fallbackFormIds].slice(0, rosterSize);

  return formIds.map((formId) => {
    const form = FORMS_BY_ID[formId]!;
    const overrides = DEMO_MEMBER_OVERRIDES[formId];
    return {
      formId,
      itemId: overrides?.itemId ?? null,
      abilityId: form.abilityIds[0],
      statAlignmentId: "hardy",
      statAllocation: {
        hp: 0,
        attack: 0,
        defense: 0,
        specialAttack: 0,
        specialDefense: 0,
        speed: 0,
      },
      moveIds: overrides?.moveIds ?? ["protect"],
    };
  });
}

// A roster slot the user has cleared via "Remove" - formId/abilityId/
// statAlignmentId/moveIds are all unset rather than defaulted to some
// species, since roster size is fixed at 6 and this is the only way to
// represent "not picked yet" without shrinking the members array.
export function createBlankMember(): TeamMember {
  return {
    formId: null,
    itemId: null,
    abilityId: null,
    statAlignmentId: null,
    statAllocation: {
      hp: 0,
      attack: 0,
      defense: 0,
      specialAttack: 0,
      specialDefense: 0,
      speed: 0,
    },
    moveIds: [],
  };
}

let teamCounter = 0;

// A real new team starts blank (every roster slot unset, same as a
// manually-cleared slot) rather than the "Example Team" demo roster -
// previously this built via buildDemoMembers() by mistake, so every
// "+ New Team" came out as an identical copy of Example Team (reported by
// the user; fixed here).
export function createTeam(name: string): Team {
  teamCounter += 1;
  const now = new Date().toISOString();
  return {
    id: `team-${Date.now()}-${teamCounter}`,
    name,
    regulationId: DEFAULT_REGULATION.id,
    members: Array.from({ length: DEFAULT_REGULATION.rosterSize }, () => createBlankMember()),
    createdAt: now,
    updatedAt: now,
  };
}

export function createSeedTeam(): Team {
  const now = new Date().toISOString();
  return {
    id: "example-team-1",
    name: "Example Team",
    regulationId: DEFAULT_REGULATION.id,
    members: buildDemoMembers(),
    createdAt: now,
    updatedAt: now,
  };
}
