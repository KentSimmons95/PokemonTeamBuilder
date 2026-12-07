import type { Item } from "@pokemon-champions/schemas";
import type { SourceProvenance } from "@pokemon-champions/schemas";

const ITEMS_SOURCE: SourceProvenance = {
  sourceUrl: "https://metavgc.com/regulations/regulationm-d",
  retrievedAt: "2026-12-07",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Choice Band/Specs and Assault Vest confirmed as returning items for " +
    "Reg M-D via search corroboration. Leftovers and Focus Sash are " +
    "long-standing competitive staples, included for fixture variety but " +
    "not independently re-confirmed for this specific regulation.",
};

// Mega Stone names/species pairings checked this session: Serebii's
// Champions items page (serebii.net/pokemonchampions/items.shtml) lists 81
// stone entries directly tied to a species, cross-referenced against the
// 80-species Mega list this session's scrape of pokedex-champions produced
// (see scrapeChampionsDex.ts/mergeScrapedBatch.ts). Heatranite/Latiasite/
// Latiosite/Tatsugirinite (the 4 Mega forms newly added in Reg M-D) aren't
// on that items page yet, so those four were corroborated separately via
// search instead. Every species with exactly one Mega form has a confirmed
// real stone name here - no fabricated names.
//
// Deliberately NOT covered: the 5 species with *two* Mega variants (Absol,
// Charizard, Garchomp, Lucario, Raichu - see pokemonForms.ts's "-mega"/
// "-mega-z" or "-mega-x"/"-mega-y" ids). Serebii's items page lists two
// stone names for each (e.g. "Garchompite"/"Garchompite Z"), but doesn't
// say which stone maps to which variant, and nothing else checked this
// session resolved that mapping - so rather than guess, no Mega Stone item
// exists for those 5 yet. Their Mega forms are still fully usable in the
// mobile editor's Form picker either way (that doesn't require a stone
// item - see teamValidation.ts's isMegaCapable, which already also counts
// a form with isMega: true on its own, independent of held item).
const MEGA_STONE_SOURCE: SourceProvenance = {
  sourceUrl: "https://www.serebii.net/pokemonchampions/items.shtml",
  retrievedAt: "2026-12-08",
  effectiveVersion: "Regulation M-D",
  verified: true,
  notes:
    "Stone name directly confirmed for this species' single Mega form via " +
    "Serebii's Champions items page (or, for the 4 newest Reg M-D Megas " +
    "not yet on that page, via corroborating search results instead).",
};

export const ITEM_FIXTURE: Item[] = [
  { id: "choice-band", name: "Choice Band", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "choice-specs", name: "Choice Specs", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "assault-vest", name: "Assault Vest", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "leftovers", name: "Leftovers", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "focus-sash", name: "Focus Sash", isMegaStone: false, megaFormId: null, provenance: ITEMS_SOURCE },
  { id: "abomasite", name: "Abomasite", isMegaStone: true, megaFormId: "abomasnow-mega", provenance: MEGA_STONE_SOURCE },
  { id: "aerodactylite", name: "Aerodactylite", isMegaStone: true, megaFormId: "aerodactyl-mega", provenance: MEGA_STONE_SOURCE },
  { id: "aggronite", name: "Aggronite", isMegaStone: true, megaFormId: "aggron-mega", provenance: MEGA_STONE_SOURCE },
  { id: "alakazite", name: "Alakazite", isMegaStone: true, megaFormId: "alakazam-mega", provenance: MEGA_STONE_SOURCE },
  { id: "altarianite", name: "Altarianite", isMegaStone: true, megaFormId: "altaria-mega", provenance: MEGA_STONE_SOURCE },
  { id: "ampharosite", name: "Ampharosite", isMegaStone: true, megaFormId: "ampharos-mega", provenance: MEGA_STONE_SOURCE },
  { id: "audinite", name: "Audinite", isMegaStone: true, megaFormId: "audino-mega", provenance: MEGA_STONE_SOURCE },
  { id: "banettite", name: "Banettite", isMegaStone: true, megaFormId: "banette-mega", provenance: MEGA_STONE_SOURCE },
  { id: "barbaracite", name: "Barbaracite", isMegaStone: true, megaFormId: "barbaracle-mega", provenance: MEGA_STONE_SOURCE },
  { id: "baxcalibrite", name: "Baxcalibrite", isMegaStone: true, megaFormId: "baxcalibur-mega", provenance: MEGA_STONE_SOURCE },
  { id: "beedrillite", name: "Beedrillite", isMegaStone: true, megaFormId: "beedrill-mega", provenance: MEGA_STONE_SOURCE },
  { id: "blastoisinite", name: "Blastoisinite", isMegaStone: true, megaFormId: "blastoise-mega", provenance: MEGA_STONE_SOURCE },
  { id: "blazikenite", name: "Blazikenite", isMegaStone: true, megaFormId: "blaziken-mega", provenance: MEGA_STONE_SOURCE },
  { id: "cameruptite", name: "Cameruptite", isMegaStone: true, megaFormId: "camerupt-mega", provenance: MEGA_STONE_SOURCE },
  { id: "chandelurite", name: "Chandelurite", isMegaStone: true, megaFormId: "chandelure-mega", provenance: MEGA_STONE_SOURCE },
  { id: "chesnaughtite", name: "Chesnaughtite", isMegaStone: true, megaFormId: "chesnaught-mega", provenance: MEGA_STONE_SOURCE },
  { id: "chimechite", name: "Chimechite", isMegaStone: true, megaFormId: "chimecho-mega", provenance: MEGA_STONE_SOURCE },
  { id: "clefablite", name: "Clefablite", isMegaStone: true, megaFormId: "clefable-mega", provenance: MEGA_STONE_SOURCE },
  { id: "crabominite", name: "Crabominite", isMegaStone: true, megaFormId: "crabominable-mega", provenance: MEGA_STONE_SOURCE },
  { id: "delphoxite", name: "Delphoxite", isMegaStone: true, megaFormId: "delphox-mega", provenance: MEGA_STONE_SOURCE },
  { id: "dragalgite", name: "Dragalgite", isMegaStone: true, megaFormId: "dragalge-mega", provenance: MEGA_STONE_SOURCE },
  { id: "dragoninite", name: "Dragoninite", isMegaStone: true, megaFormId: "dragonite-mega", provenance: MEGA_STONE_SOURCE },
  { id: "drampanite", name: "Drampanite", isMegaStone: true, megaFormId: "drampa-mega", provenance: MEGA_STONE_SOURCE },
  { id: "eelektrossite", name: "Eelektrossite", isMegaStone: true, megaFormId: "eelektross-mega", provenance: MEGA_STONE_SOURCE },
  { id: "emboarite", name: "Emboarite", isMegaStone: true, megaFormId: "emboar-mega", provenance: MEGA_STONE_SOURCE },
  { id: "excadrite", name: "Excadrite", isMegaStone: true, megaFormId: "excadrill-mega", provenance: MEGA_STONE_SOURCE },
  { id: "falinksite", name: "Falinksite", isMegaStone: true, megaFormId: "falinks-mega", provenance: MEGA_STONE_SOURCE },
  { id: "feraligite", name: "Feraligite", isMegaStone: true, megaFormId: "feraligatr-mega", provenance: MEGA_STONE_SOURCE },
  { id: "floettite", name: "Floettite", isMegaStone: true, megaFormId: "floette-mega", provenance: MEGA_STONE_SOURCE },
  { id: "froslassite", name: "Froslassite", isMegaStone: true, megaFormId: "froslass-mega", provenance: MEGA_STONE_SOURCE },
  { id: "galladite", name: "Galladite", isMegaStone: true, megaFormId: "gallade-mega", provenance: MEGA_STONE_SOURCE },
  { id: "gardevoirite", name: "Gardevoirite", isMegaStone: true, megaFormId: "gardevoir-mega", provenance: MEGA_STONE_SOURCE },
  { id: "gengarite", name: "Gengarite", isMegaStone: true, megaFormId: "gengar-mega", provenance: MEGA_STONE_SOURCE },
  { id: "glalitite", name: "Glalitite", isMegaStone: true, megaFormId: "glalie-mega", provenance: MEGA_STONE_SOURCE },
  { id: "glimmoranite", name: "Glimmoranite", isMegaStone: true, megaFormId: "glimmora-mega", provenance: MEGA_STONE_SOURCE },
  { id: "golisopite", name: "Golisopite", isMegaStone: true, megaFormId: "golisopod-mega", provenance: MEGA_STONE_SOURCE },
  { id: "golurkite", name: "Golurkite", isMegaStone: true, megaFormId: "golurk-mega", provenance: MEGA_STONE_SOURCE },
  { id: "greninjite", name: "Greninjite", isMegaStone: true, megaFormId: "greninja-mega", provenance: MEGA_STONE_SOURCE },
  { id: "gyaradosite", name: "Gyaradosite", isMegaStone: true, megaFormId: "gyarados-mega", provenance: MEGA_STONE_SOURCE },
  { id: "hawluchanite", name: "Hawluchanite", isMegaStone: true, megaFormId: "hawlucha-mega", provenance: MEGA_STONE_SOURCE },
  { id: "heatranite", name: "Heatranite", isMegaStone: true, megaFormId: "heatran-mega", provenance: MEGA_STONE_SOURCE },
  { id: "heracronite", name: "Heracronite", isMegaStone: true, megaFormId: "heracross-mega", provenance: MEGA_STONE_SOURCE },
  { id: "houndoominite", name: "Houndoominite", isMegaStone: true, megaFormId: "houndoom-mega", provenance: MEGA_STONE_SOURCE },
  { id: "kangaskhanite", name: "Kangaskhanite", isMegaStone: true, megaFormId: "kangaskhan-mega", provenance: MEGA_STONE_SOURCE },
  { id: "latiasite", name: "Latiasite", isMegaStone: true, megaFormId: "latias-mega", provenance: MEGA_STONE_SOURCE },
  { id: "latiosite", name: "Latiosite", isMegaStone: true, megaFormId: "latios-mega", provenance: MEGA_STONE_SOURCE },
  { id: "lopunnite", name: "Lopunnite", isMegaStone: true, megaFormId: "lopunny-mega", provenance: MEGA_STONE_SOURCE },
  { id: "malamarite", name: "Malamarite", isMegaStone: true, megaFormId: "malamar-mega", provenance: MEGA_STONE_SOURCE },
  { id: "manectite", name: "Manectite", isMegaStone: true, megaFormId: "manectric-mega", provenance: MEGA_STONE_SOURCE },
  { id: "mawilite", name: "Mawilite", isMegaStone: true, megaFormId: "mawile-mega", provenance: MEGA_STONE_SOURCE },
  { id: "medichamite", name: "Medichamite", isMegaStone: true, megaFormId: "medicham-mega", provenance: MEGA_STONE_SOURCE },
  { id: "meganiumite", name: "Meganiumite", isMegaStone: true, megaFormId: "meganium-mega", provenance: MEGA_STONE_SOURCE },
  { id: "meowsticite", name: "Meowsticite", isMegaStone: true, megaFormId: "meowstic-mega", provenance: MEGA_STONE_SOURCE },
  { id: "metagrossite", name: "Metagrossite", isMegaStone: true, megaFormId: "metagross-mega", provenance: MEGA_STONE_SOURCE },
  { id: "pidgeotite", name: "Pidgeotite", isMegaStone: true, megaFormId: "pidgeot-mega", provenance: MEGA_STONE_SOURCE },
  { id: "pinsirite", name: "Pinsirite", isMegaStone: true, megaFormId: "pinsir-mega", provenance: MEGA_STONE_SOURCE },
  { id: "pyroarite", name: "Pyroarite", isMegaStone: true, megaFormId: "pyroar-mega", provenance: MEGA_STONE_SOURCE },
  { id: "sablenite", name: "Sablenite", isMegaStone: true, megaFormId: "sableye-mega", provenance: MEGA_STONE_SOURCE },
  { id: "salamencite", name: "Salamencite", isMegaStone: true, megaFormId: "salamence-mega", provenance: MEGA_STONE_SOURCE },
  { id: "sceptilite", name: "Sceptilite", isMegaStone: true, megaFormId: "sceptile-mega", provenance: MEGA_STONE_SOURCE },
  { id: "scizorite", name: "Scizorite", isMegaStone: true, megaFormId: "scizor-mega", provenance: MEGA_STONE_SOURCE },
  { id: "scolipite", name: "Scolipite", isMegaStone: true, megaFormId: "scolipede-mega", provenance: MEGA_STONE_SOURCE },
  { id: "scovillainite", name: "Scovillainite", isMegaStone: true, megaFormId: "scovillain-mega", provenance: MEGA_STONE_SOURCE },
  { id: "scraftinite", name: "Scraftinite", isMegaStone: true, megaFormId: "scrafty-mega", provenance: MEGA_STONE_SOURCE },
  { id: "sharpedonite", name: "Sharpedonite", isMegaStone: true, megaFormId: "sharpedo-mega", provenance: MEGA_STONE_SOURCE },
  { id: "skarmorite", name: "Skarmorite", isMegaStone: true, megaFormId: "skarmory-mega", provenance: MEGA_STONE_SOURCE },
  { id: "slowbronite", name: "Slowbronite", isMegaStone: true, megaFormId: "slowbro-mega", provenance: MEGA_STONE_SOURCE },
  { id: "staraptite", name: "Staraptite", isMegaStone: true, megaFormId: "staraptor-mega", provenance: MEGA_STONE_SOURCE },
  { id: "starminite", name: "Starminite", isMegaStone: true, megaFormId: "starmie-mega", provenance: MEGA_STONE_SOURCE },
  { id: "steelixite", name: "Steelixite", isMegaStone: true, megaFormId: "steelix-mega", provenance: MEGA_STONE_SOURCE },
  { id: "swampertite", name: "Swampertite", isMegaStone: true, megaFormId: "swampert-mega", provenance: MEGA_STONE_SOURCE },
  { id: "tatsugirinite", name: "Tatsugirinite", isMegaStone: true, megaFormId: "tatsugiri-mega", provenance: MEGA_STONE_SOURCE },
  { id: "tyranitarite", name: "Tyranitarite", isMegaStone: true, megaFormId: "tyranitar-mega", provenance: MEGA_STONE_SOURCE },
  { id: "venusaurite", name: "Venusaurite", isMegaStone: true, megaFormId: "venusaur-mega", provenance: MEGA_STONE_SOURCE },
  { id: "victreebelite", name: "Victreebelite", isMegaStone: true, megaFormId: "victreebel-mega", provenance: MEGA_STONE_SOURCE },
];
