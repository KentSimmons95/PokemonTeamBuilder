import type { Team, TeamMember } from "@pokemon-champions/schemas";
import { DEFAULT_REGULATION, FORMS } from "./lookups";

// Arbitrary flavor picks, not a claimed-legal or optimized build: each
// member gets items/moves roughly matching its typing just so the editor
// screens have something non-trivial to display. Stat allocation starts at
// all zeros rather than a guessed spread.
const DEMO_MEMBER_OVERRIDES: Record<string, { itemId: string | null; moveIds: string[] }> = {
  "heatran-base": { itemId: "leftovers", moveIds: ["flash-cannon", "protect"] },
  "garchomp-base": { itemId: "choice-band", moveIds: ["earthquake", "protect"] },
  "latias-base": { itemId: null, moveIds: ["dragon-pulse", "protect"] },
  "latios-base": { itemId: "choice-specs", moveIds: ["draco-meteor", "tailwind"] },
  "dondozo-base": { itemId: "assault-vest", moveIds: ["liquidation", "protect"] },
  "tatsugiri-base": { itemId: "focus-sash", moveIds: ["icy-wind", "helping-hand"] },
};

function buildDefaultMembers(): TeamMember[] {
  return FORMS.map((form) => {
    const overrides = DEMO_MEMBER_OVERRIDES[form.id];
    return {
      formId: form.id,
      itemId: overrides?.itemId ?? null,
      abilityId: form.abilityIds[0],
      statAlignmentId: "neutral",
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

let teamCounter = 0;

export function createTeam(name: string): Team {
  teamCounter += 1;
  const now = new Date().toISOString();
  return {
    id: `team-${Date.now()}-${teamCounter}`,
    name,
    regulationId: DEFAULT_REGULATION.id,
    members: buildDefaultMembers(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createSeedTeam(): Team {
  const team = createTeam("Example Team");
  return { ...team, id: "example-team-1" };
}
