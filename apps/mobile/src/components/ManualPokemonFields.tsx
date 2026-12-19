import { calculateStats } from "@pokemon-champions/rules-engine";
import type { StatAllocation, StatKey } from "@pokemon-champions/schemas";
import { AbilityInfoButton } from "./AbilityInfoButton";
import { ChipRow } from "./ChipRow";
import { Dropdown } from "./Dropdown";
import { PokemonHeroCard } from "./PokemonHeroCard";
import { StatAlignmentCard } from "./StatAlignmentCard";
import { SectionCard } from "./SectionCard";
import { StatAllocationGroup } from "./StatAllocationGroup";
import { ITEM_ICON_SPRITES } from "../constants/itemSprites";
import { MEGA_FORM_ARTWORK_SPRITES, POKEMON_ARTWORK_SPRITES, POKEMON_ICON_SPRITES } from "../constants/sprites";
import { TYPE_COLORS } from "../constants/typeColors";
import {
  ABILITIES_BY_ID,
  FORMS_BY_ID,
  FORMS_BY_POKEMON_ID,
  ITEMS,
  ITEMS_BY_ID,
  POKEMON,
  POKEMON_BY_ID,
  STAT_ALIGNMENTS,
  STAT_ALIGNMENTS_BY_ID,
} from "../state/lookups";

export interface ManualPokemonBuild {
  pokemonId: string | null;
  formId: string | null;
  abilityId: string | null;
  itemId: string | null;
  alignmentId: string;
  statAllocation: StatAllocation;
}

export const EMPTY_MANUAL_POKEMON_BUILD: ManualPokemonBuild = {
  pokemonId: null,
  formId: null,
  abilityId: null,
  itemId: null,
  alignmentId: "hardy",
  statAllocation: { hp: 0, attack: 0, defense: 0, specialAttack: 0, specialDefense: 0, speed: 0 },
};

interface ManualPokemonFieldsProps {
  value: ManualPokemonBuild;
  onChange: (value: ManualPokemonBuild) => void;
}

export function ManualPokemonFields({ value, onChange }: ManualPokemonFieldsProps) {
  const form = value.formId ? FORMS_BY_ID[value.formId] : undefined;
  const formsForPokemon = value.pokemonId ? (FORMS_BY_POKEMON_ID[value.pokemonId] ?? []) : [];
  const artwork = form ? (MEGA_FORM_ARTWORK_SPRITES[form.id] ?? POKEMON_ARTWORK_SPRITES[form.pokemonId]) : undefined;
  const alignment = STAT_ALIGNMENTS_BY_ID[value.alignmentId];
  const computed = form && alignment ? calculateStats(form.baseStats, value.statAllocation, alignment) : null;

  const selectPokemon = (pokemonId: string | null) => {
    const firstForm = pokemonId ? FORMS_BY_POKEMON_ID[pokemonId]?.[0] : undefined;
    onChange({
      ...value,
      pokemonId,
      formId: firstForm?.id ?? null,
      abilityId: firstForm?.abilityIds[0] ?? null,
      itemId: null,
    });
  };

  const selectForm = (formId: string | null) => {
    if (!formId) return;
    const newForm = FORMS_BY_ID[formId];
    onChange({
      ...value,
      formId,
      abilityId: value.abilityId && newForm.abilityIds.includes(value.abilityId) ? value.abilityId : newForm.abilityIds[0],
    });
  };

  const setStat = (key: StatKey, newValue: number) => {
    onChange({ ...value, statAllocation: { ...value.statAllocation, [key]: newValue } });
  };

  return (
    <>
      <PokemonHeroCard
        name={form ? form.name : null}
        dexNumber={form ? POKEMON_BY_ID[form.pokemonId]?.dexNumber : undefined}
        types={form?.types}
        artwork={artwork}
      >
        <Dropdown
          label="Pokémon"
          options={POKEMON}
          selectedId={value.pokemonId}
          getId={(s) => s.id}
          getLabel={(s) => s.name}
          getIcon={(s) => POKEMON_ICON_SPRITES[s.id]}
          getAccentColor={(s) => TYPE_COLORS[FORMS_BY_POKEMON_ID[s.id]?.[0]?.types[0] ?? "normal"]}
          allowNone
          noneLabel="Pick a Pokémon"
          onSelect={selectPokemon}
        />
        {form && formsForPokemon.length > 1 && (
          <Dropdown
            label="Form"
            options={formsForPokemon}
            selectedId={value.formId}
            getId={(f) => f.id}
            getLabel={(f) => f.name}
            getIcon={(f) => POKEMON_ICON_SPRITES[f.pokemonId]}
            getAccentColor={(f) => TYPE_COLORS[f.types[0]]}
            searchable={false}
            onSelect={selectForm}
          />
        )}
      </PokemonHeroCard>
      {form && (
        <>
          <SectionCard title="Build">
            <ChipRow
              label="Ability"
              options={form.abilityIds.map((id) => ABILITIES_BY_ID[id])}
              selectedId={value.abilityId}
              trailingAccessory={<AbilityInfoButton ability={value.abilityId ? ABILITIES_BY_ID[value.abilityId] : undefined} />}
              getId={(a) => a.id}
              getLabel={(a) => a.name}
              onSelect={(id) => onChange({ ...value, abilityId: id })}
            />
            <Dropdown
              label="Held Item"
              options={ITEMS}
              selectedId={value.itemId}
              getId={(i) => i.id}
              getLabel={(i) => i.name}
              getIcon={(i) => ITEM_ICON_SPRITES[i.id]}
              groupBy={(i) => (i.isMegaStone ? "Mega Stone" : i.isBerry ? "Berry" : "Hold Item")}
              groupOrder={["Hold Item", "Mega Stone", "Berry"]}
              allowNone
              onSelect={(itemId) => onChange({ ...value, itemId })}
              note={value.itemId ? ITEMS_BY_ID[value.itemId]?.effectText : undefined}
            />
            <StatAlignmentCard
              label="Stat Alignment"
              alignments={STAT_ALIGNMENTS}
              selectedId={value.alignmentId}
              onSelect={(alignmentId) => onChange({ ...value, alignmentId })}
            />
          </SectionCard>
          <SectionCard>
            <StatAllocationGroup
              statAllocation={value.statAllocation}
              computed={computed}
              onChange={setStat}
              onReplaceAllocation={(statAllocation) => onChange({ ...value, statAllocation })}
              increasedStat={alignment?.increasedStat}
              decreasedStat={alignment?.decreasedStat}
            />
          </SectionCard>
        </>
      )}
    </>
  );
}
