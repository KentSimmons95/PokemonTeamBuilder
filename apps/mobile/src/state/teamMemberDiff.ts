import type { TeamMember } from "@pokemon-champions/schemas";
import { ABILITIES_BY_ID, FORMS_BY_ID, ITEMS_BY_ID, MOVES_BY_ID, STAT_ALIGNMENTS_BY_ID } from "./lookups";

export interface MemberFieldDiff {
  field: string;
  before: string;
  after: string;
}

function formLabel(formId: string | null): string {
  if (!formId) return "(empty slot)";
  return FORMS_BY_ID[formId]?.name ?? formId;
}

function itemLabel(itemId: string | null): string {
  if (!itemId) return "None";
  return ITEMS_BY_ID[itemId]?.name ?? itemId;
}

function abilityLabel(abilityId: string | null): string {
  if (!abilityId) return "(none)";
  return ABILITIES_BY_ID[abilityId]?.name ?? abilityId;
}

function statAlignmentLabel(statAlignmentId: string | null): string {
  if (!statAlignmentId) return "(none)";
  return STAT_ALIGNMENTS_BY_ID[statAlignmentId]?.name ?? statAlignmentId;
}

function moveListLabel(moveIds: string[]): string {
  if (moveIds.length === 0) return "(none)";
  return moveIds.map((id) => MOVES_BY_ID[id]?.name ?? id).join(", ");
}

function statAllocationLabel(allocation: TeamMember["statAllocation"]): string {
  return `${allocation.hp}/${allocation.attack}/${allocation.defense}/${allocation.specialAttack}/${allocation.specialDefense}/${allocation.speed}`;
}

// Field-by-field comparison for the AI propose-edit review card (Phase D) -
// computed on the fly from two TeamMember snapshots rather than stored,
// same reasoning as TeamVersion storing full snapshots instead of diffs.
export function diffTeamMember(before: TeamMember, after: TeamMember): MemberFieldDiff[] {
  const diffs: MemberFieldDiff[] = [];
  if (before.formId !== after.formId) {
    diffs.push({ field: "Pokémon", before: formLabel(before.formId), after: formLabel(after.formId) });
  }
  if (before.itemId !== after.itemId) {
    diffs.push({ field: "Item", before: itemLabel(before.itemId), after: itemLabel(after.itemId) });
  }
  if (before.abilityId !== after.abilityId) {
    diffs.push({ field: "Ability", before: abilityLabel(before.abilityId), after: abilityLabel(after.abilityId) });
  }
  if (before.statAlignmentId !== after.statAlignmentId) {
    diffs.push({
      field: "Stat Alignment",
      before: statAlignmentLabel(before.statAlignmentId),
      after: statAlignmentLabel(after.statAlignmentId),
    });
  }
  if (JSON.stringify(before.moveIds) !== JSON.stringify(after.moveIds)) {
    diffs.push({ field: "Moves", before: moveListLabel(before.moveIds), after: moveListLabel(after.moveIds) });
  }
  if (JSON.stringify(before.statAllocation) !== JSON.stringify(after.statAllocation)) {
    diffs.push({
      field: "Stat Points (HP/Atk/Def/SpA/SpD/Spe)",
      before: statAllocationLabel(before.statAllocation),
      after: statAllocationLabel(after.statAllocation),
    });
  }
  return diffs;
}
