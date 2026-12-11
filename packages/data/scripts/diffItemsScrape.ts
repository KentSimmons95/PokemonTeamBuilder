// Dev-time only tool - NOT part of build/typecheck/test (excluded by
// tsconfig.json's "include": ["src"]). Run manually with
// `npx pnpm --filter @pokemon-champions/data run diff:items-scrape`.
//
// Diff+report step of the items pipeline's detect -> diff -> report ->
// apply workflow (scrapeChampionsItems.ts -> this file -> mergeScrapedItems.ts),
// same shape as diffDexScrape.ts. Read-only: never touches src/fixtures or
// scripts/output/scraped-items.json.
//
// Excludes ItemEffect (hand-modeled, not sourced from this scrape) from the
// diff, same reasoning as diffDexScrape.ts excluding AbilityEffect. Also
// excludes megaFormId - re-deriving mergeScrapedItems.ts's own effect-text
// parsing here would duplicate non-trivial logic; instead, any Mega Stone
// whose effectText changed is flagged so a human knows to re-check that
// resolution by rerunning the actual merge.
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ITEM_FIXTURE } from "../src/fixtures/items.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT_PATH = join(__dirname, "output", "scraped-items.json");
const REPORT_PATH = join(__dirname, "output", "items-diff-report.md");

interface ScrapedItem {
  name: string;
  effectText: string;
  section: "hold" | "megaStone" | "berry";
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Mirrors mergeScrapedItems.ts's MANUAL_SUPPLEMENT - these 4 Mega Stones are
// known to be absent from Serebii's items page (re-checked directly, not
// assumed - see mergeScrapedItems.ts) and are supplemented from elsewhere.
// Without this list they'd show up as spuriously "removed" on every diff.
const KNOWN_SUPPLEMENTAL_IDS = new Set(["heatranite", "latiasite", "latiosite", "tatsugirinite"]);

async function main() {
  const raw = await readFile(INPUT_PATH, "utf-8");
  const { items: scraped } = JSON.parse(raw) as { sourceUrl: string; items: ScrapedItem[] };

  const fixtureById = new Map(ITEM_FIXTURE.map((i) => [i.id, i]));
  const scrapedIds = new Set<string>();

  const newItems: string[] = [];
  const changedItems: string[] = [];

  for (const item of scraped) {
    const id = slugify(item.name);
    scrapedIds.add(id);
    const existing = fixtureById.get(id);
    if (!existing) {
      newItems.push(`${item.name} (${id}) - ${item.section}: "${item.effectText}"`);
      continue;
    }
    const changes: string[] = [];
    if (existing.effectText !== item.effectText) {
      changes.push(`effectText: "${existing.effectText}" -> "${item.effectText}"`);
      if (existing.isMegaStone) changes.push("(Mega Stone effectText changed - re-verify megaFormId resolution)");
    }
    const isMegaStone = item.section === "megaStone";
    const isBerry = item.section === "berry";
    if (existing.isMegaStone !== isMegaStone) changes.push(`isMegaStone: ${existing.isMegaStone} -> ${isMegaStone}`);
    if (existing.isBerry !== isBerry) changes.push(`isBerry: ${existing.isBerry} -> ${isBerry}`);
    if (changes.length) changedItems.push(`- **${item.name}** (${id}): ${changes.join("; ")}`);
  }

  const removedItems: string[] = [];
  for (const item of ITEM_FIXTURE) {
    if (!scrapedIds.has(item.id) && !KNOWN_SUPPLEMENTAL_IDS.has(item.id)) {
      removedItems.push(`${item.name} (${item.id})`);
    }
  }

  const generatedAt = new Date().toISOString();
  const sections: string[] = [];
  sections.push(`# Items scrape diff report\n`);
  sections.push(`Generated: ${generatedAt}`);
  sections.push(`Source: ${scraped.length} scraped items vs ${ITEM_FIXTURE.length} committed in src/fixtures/\n`);
  sections.push(
    `## Summary\n` +
      `- New items: ${newItems.length}\n` +
      `- Removed items: ${removedItems.length}\n` +
      `- Changed items: ${changedItems.length}\n`,
  );
  sections.push(
    `**Caveat**: Miscellaneous Items (tickets/coupons) are deliberately skipped by the detect step - ` +
      `absence from the scrape is expected for that whole category, not a regression. ItemEffect is hand-` +
      `modeled and deliberately excluded here, same as AbilityEffect in the dex diff.\n`,
  );

  const list = (title: string, items: string[]) =>
    sections.push(`## ${title} (${items.length})\n${items.length ? items.map((i) => `- ${i}`).join("\n") : "(none)"}\n`);

  list("New items", newItems);
  list("Removed items", removedItems);
  sections.push(`## Changed items (${changedItems.length})\n${changedItems.length ? changedItems.join("\n") : "(none)"}\n`);

  const report = sections.join("\n");
  await writeFile(REPORT_PATH, report, "utf-8");
  console.log(report);
  console.log(`\nWrote ${REPORT_PATH}`);
}

main();
