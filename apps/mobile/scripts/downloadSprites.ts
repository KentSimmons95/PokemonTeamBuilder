// Dev-time only tool - NOT part of the build/typecheck/test pipeline
// (excluded by tsconfig.json's "exclude": ["scripts"]) and not imported by
// any screen, so Metro never bundles it either. Run manually with
// `npx pnpm --filter @pokemon-champions/mobile run download:sprites`.
//
// Downloads sprite PNGs from the PokeAPI/sprites GitHub repo (CC0-licensed
// repo structure; the underlying artwork itself remains Pokémon Company IP
// - see ARCHITECTURE.md §6 for the full licensing writeup that justified
// picking this source) into assets/sprites/, then regenerates
// src/constants/sprites.ts. That file exists only because Metro's bundler
// needs static, literally-written require() calls - it cannot resolve
// require(somePathVariable) - so this script writes one explicit require()
// per file that actually downloaded, rather than the app computing paths
// at runtime.
//
// Base-species sprites are keyed by national dex number, which PokeAPI's
// sprite filenames use directly - no API call needed. Mega-form artwork has
// no such direct mapping, so each Mega form's id (e.g. "absol-mega",
// "raichu-mega-x") is tried as a literal PokeAPI pokemon-name slug via the
// live REST API, falling back to the species' default-variety name (see
// fetchMegaArtworkUrl - needed for Meowstic/Tatsugiri, whose Mega art is
// namespaced under "meowstic-male-mega"/"tatsugiri-curly-mega" rather than
// the bare species name). As of this writing all 85 seeded Mega forms
// resolved via one of those two paths (254/254 species, 85/85 Mega forms -
// see ARCHITECTURE.md). The same lookup also covers OTHER_DISTINCT_ART_FORM_IDS
// below - non-Mega forms (currently just one regional form) whose art also
// differs enough from their base species to need this. A real miss is still possible for a Mega form added
// later that's genuinely exclusive to Pokémon Champions (PokeAPI only
// tracks mainline-game data, §18) - the UI falls back to the base species
// artwork for those rather than failing, and this script reports misses
// rather than fabricating a URL, per this project's "surface data gaps,
// don't guess" rule.
//
// Safe to re-run: already-downloaded files are skipped.
import { access, mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { POKEMON_FIXTURE, POKEMON_FORM_FIXTURE } from "@pokemon-champions/data";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = join(__dirname, "..", "assets", "sprites");
const ICON_DIR = join(ASSETS_DIR, "pokemon");
const ARTWORK_DIR = join(ASSETS_DIR, "pokemon", "official-artwork");
const MAP_OUTPUT_PATH = join(__dirname, "..", "src", "constants", "sprites.ts");

const REQUEST_DELAY_MS = 150;
const USER_AGENT = "PokemonTeamBuilder-DataTool/0.1 (personal, non-commercial team-builder app)";

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fileExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

async function downloadTo(url: string, destPath: string): Promise<boolean> {
  if (await fileExists(destPath)) return true;
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return false;
  await writeFile(destPath, Buffer.from(await res.arrayBuffer()));
  return true;
}

interface PokeApiPokemon {
  sprites?: { other?: { ["official-artwork"]?: { front_default?: string | null } } };
}

interface PokeApiSpecies {
  varieties: Array<{ is_default: boolean; pokemon: { name: string } }>;
}

async function fetchJson<T>(url: string): Promise<T | null> {
  const res = await fetch(url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) return null;
  return (await res.json()) as T;
}

async function fetchArtworkUrlForPokemon(pokeApiSlug: string): Promise<string | null> {
  const data = await fetchJson<PokeApiPokemon>(`https://pokeapi.co/api/v2/pokemon/${pokeApiSlug}`);
  return data?.sprites?.other?.["official-artwork"]?.front_default ?? null;
}

// This project's form ids follow Showdown's naming (for import-text
// matching, see teamTextFormat.ts) - PokeAPI's own slugs occasionally
// differ for the same form (gender suffix "-f" vs "-female"; Paldean
// Tauros breeds have no bare "-combat"/"-blaze"/"-aqua" slug, only
// "-combat-breed" etc). Each entry here is confirmed against a live
// PokeAPI fetch (not guessed) - see ARCHITECTURE.md §76.
const POKEAPI_SLUG_OVERRIDES: Record<string, string> = {
  "indeedee-f": "indeedee-female",
  "basculegion-f": "basculegion-female",
  "tauros-paldea-combat": "tauros-paldea-combat-breed",
  "tauros-paldea-blaze": "tauros-paldea-blaze-breed",
  "tauros-paldea-aqua": "tauros-paldea-aqua-breed",
};

// Some species (e.g. Meowstic's male/female, Tatsugiri's Curly/Droopy/
// Stretchy) have PokeAPI "varieties" whose Mega form is namespaced under
// the *variety's* name, not the bare species name - "meowstic-mega" 404s,
// but "meowstic-male-mega" (its default variety) exists. On a direct miss,
// re-derive the slug from the species' default variety name instead of
// assuming a genuine Champions-exclusive gap.
async function fetchMegaArtworkUrl(pokemonId: string, formId: string): Promise<string | null> {
  const direct = await fetchArtworkUrlForPokemon(POKEAPI_SLUG_OVERRIDES[formId] ?? formId);
  if (direct) return direct;

  const species = await fetchJson<PokeApiSpecies>(`https://pokeapi.co/api/v2/pokemon-species/${pokemonId}`);
  const defaultVariety = species?.varieties.find((v) => v.is_default)?.pokemon.name;
  if (!defaultVariety || defaultVariety === pokemonId) return null;

  const suffix = formId.slice(pokemonId.length); // e.g. "-mega", "-mega-x"
  return fetchArtworkUrlForPokemon(`${defaultVariety}${suffix}`);
}

function toJsKey(id: string): string {
  return JSON.stringify(id);
}

async function main() {
  await mkdir(ICON_DIR, { recursive: true });
  await mkdir(ARTWORK_DIR, { recursive: true });

  const iconHits: string[] = [];
  const artworkHits: string[] = [];

  for (const pokemon of POKEMON_FIXTURE) {
    const iconPath = join(ICON_DIR, `${pokemon.id}.png`);
    const artworkPath = join(ARTWORK_DIR, `${pokemon.id}.png`);
    const gotIcon = await downloadTo(
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.dexNumber}.png`,
      iconPath,
    );
    const gotArtwork = await downloadTo(
      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${pokemon.dexNumber}.png`,
      artworkPath,
    );
    if (gotIcon) iconHits.push(pokemon.id);
    if (gotArtwork) artworkHits.push(pokemon.id);
    if (!gotIcon || !gotArtwork) {
      console.warn(`[pokemon] no sprite found for ${pokemon.id} (dex #${pokemon.dexNumber})`);
    }
    await sleep(REQUEST_DELAY_MS);
  }

  // Non-Mega forms that still need their own distinct artwork (regional/
  // gender/breed forms seeded in ARCHITECTURE.md §75-76) - same PokeAPI-
  // slug lookup as Mega forms below, folded into the same hit/miss list
  // and MEGA_FORM_ARTWORK_SPRITES map rather than renaming that export
  // for these additional forms.
  const OTHER_DISTINCT_ART_FORM_IDS = [
    "ninetales-alola",
    "arcanine-hisui",
    "avalugg-hisui",
    "decidueye-hisui",
    "goodra-hisui",
    "indeedee-f",
    "persian-alola",
    "raichu-alola",
    "samurott-hisui",
    "slowbro-galar",
    "slowking-galar",
    "stunfisk-galar",
    "typhlosion-hisui",
    "zoroark-hisui",
    "basculegion-f",
    "lycanroc-midnight",
    "lycanroc-dusk",
    "tauros-paldea-combat",
    "tauros-paldea-blaze",
    "tauros-paldea-aqua",
  ];

  const megaForms = POKEMON_FORM_FIXTURE.filter(
    (form) => form.isMega || OTHER_DISTINCT_ART_FORM_IDS.includes(form.id),
  );
  const megaHits: string[] = [];
  const megaMisses: string[] = [];

  for (const form of megaForms) {
    const artworkUrl = await fetchMegaArtworkUrl(form.pokemonId, form.id);
    if (artworkUrl) {
      const ok = await downloadTo(artworkUrl, join(ARTWORK_DIR, `${form.id}.png`));
      if (ok) megaHits.push(form.id);
      else megaMisses.push(form.id);
    } else {
      megaMisses.push(form.id);
    }
    await sleep(REQUEST_DELAY_MS);
  }

  console.log(`\nPokemon icons: ${iconHits.length}/${POKEMON_FIXTURE.length}`);
  console.log(`Pokemon artwork: ${artworkHits.length}/${POKEMON_FIXTURE.length}`);
  console.log(`Mega-form artwork found on PokeAPI: ${megaHits.length}/${megaForms.length}`);
  console.log(
    `Mega forms with no distinct PokeAPI art (Champions-exclusive variants; UI falls back to the base ` +
      `Pokemon artwork for these): ${megaMisses.join(", ")}`,
  );

  const lines: string[] = [
    "// AUTO-GENERATED by scripts/downloadSprites.ts - do not hand-edit.",
    "// Metro's bundler needs static, literally-written require() calls (it cannot resolve",
    "// require(path) for a dynamic path), so every downloaded sprite gets its own require()",
    "// line here instead of the app computing a path at runtime.",
    "import type { ImageSourcePropType } from \"react-native\";",
    "",
    "// Small list-row icon, keyed by Pokemon id.",
    "export const POKEMON_ICON_SPRITES: Record<string, ImageSourcePropType> = {",
    ...iconHits.map((id) => `  ${toJsKey(id)}: require("../../assets/sprites/pokemon/${id}.png"),`),
    "};",
    "",
    "// Large detail-screen artwork for base forms, keyed by Pokemon id.",
    "export const POKEMON_ARTWORK_SPRITES: Record<string, ImageSourcePropType> = {",
    ...artworkHits.map(
      (id) => `  ${toJsKey(id)}: require("../../assets/sprites/pokemon/official-artwork/${id}.png"),`,
    ),
    "};",
    "",
    "// Large detail-screen artwork for Mega forms that have distinct art on PokeAPI, keyed by",
    "// PokemonForm id. Forms missing here are real, reported gaps (see ARCHITECTURE.md) - the UI",
    "// should fall back to POKEMON_ARTWORK_SPRITES[form.pokemonId] for those, not render nothing.",
    "export const MEGA_FORM_ARTWORK_SPRITES: Record<string, ImageSourcePropType> = {",
    ...megaHits.map(
      (id) => `  ${toJsKey(id)}: require("../../assets/sprites/pokemon/official-artwork/${id}.png"),`,
    ),
    "};",
    "",
  ];
  await writeFile(MAP_OUTPUT_PATH, lines.join("\n"));
  console.log(`\nWrote ${MAP_OUTPUT_PATH}`);
}

main();
