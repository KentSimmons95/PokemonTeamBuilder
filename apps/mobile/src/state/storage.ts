import {
  BattleRecordSchema,
  BattleStrategyDocumentSchema,
  LadderUsageSnapshotSchema,
  TeamSchema,
  TeamVersionSchema,
  TournamentUsageSnapshotSchema,
  type BattleRecord,
  type BattleStrategyDocument,
  type LadderUsageSnapshot,
  type Team,
  type TeamVersion,
  type TournamentUsageSnapshot,
} from "@pokemon-champions/schemas";
import * as SQLite from "expo-sqlite";
import { STAT_ALIGNMENTS_BY_ID } from "./lookups";

// §17 renamed Stat Alignment ids from the old placeholder "neutral" to real
// Champions nature ids ("hardy", "adamant", ...). Teams saved before that
// change still carry "neutral" (or any other id no longer in the fixture),
// which silently breaks every stat-computation call site (editor display,
// speed tiers) since none of them treat a missing lookup as an error. Fixed
// at load time, once, rather than patching every read site separately.
const DEFAULT_STAT_ALIGNMENT_ID = "hardy";

function migrateStaleStatAlignmentIds(team: Team): Team {
  let changed = false;
  const members = team.members.map((member) => {
    // null is a deliberate "blank roster slot" state (not yet modeled when
    // this migration was first written) - only a non-null id that no longer
    // resolves is stale data in need of migrating.
    if (member.statAlignmentId === null || STAT_ALIGNMENTS_BY_ID[member.statAlignmentId]) return member;
    changed = true;
    return { ...member, statAlignmentId: DEFAULT_STAT_ALIGNMENT_ID };
  });
  return changed ? { ...team, members } : team;
}

interface TeamRow {
  id: string;
  name: string;
  data: string;
  created_at: string;
  updated_at: string;
}

// expo-sqlite's web implementation runs SQLite in a Web Worker: the sync API
// (openDatabaseSync/execSync/...) can throw "worker has not finished loading"
// if called before that worker is ready. The async API is safe on both web
// and native once openDatabaseAsync's promise resolves, so it's used
// throughout rather than the sync API.
let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync("pokemon-team-builder.db").then(async (database) => {
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS teams (
          id TEXT PRIMARY KEY NOT NULL,
          name TEXT NOT NULL,
          data TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS ladder_usage_cache (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          snapshot_json TEXT NOT NULL,
          refreshed_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS tournament_usage_cache (
          id INTEGER PRIMARY KEY CHECK (id = 1),
          snapshot_json TEXT NOT NULL,
          refreshed_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS team_versions (
          id TEXT PRIMARY KEY NOT NULL,
          team_id TEXT NOT NULL,
          parent_version_id TEXT,
          snapshot_json TEXT NOT NULL,
          summary TEXT NOT NULL,
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS battle_records (
          id TEXT PRIMARY KEY NOT NULL,
          team_id TEXT NOT NULL,
          version_id TEXT,
          result TEXT NOT NULL,
          notes TEXT,
          created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS battle_strategies (
          team_id TEXT PRIMARY KEY NOT NULL,
          data TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );
      `);
      return database;
    });
  }
  return dbPromise;
}

export async function loadTeams(): Promise<Team[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<TeamRow>("SELECT * FROM teams ORDER BY created_at ASC");
  const teams: Team[] = [];
  for (const row of rows) {
    const parsed = TeamSchema.safeParse(JSON.parse(row.data));
    if (parsed.success) {
      const migrated = migrateStaleStatAlignmentIds(parsed.data);
      if (migrated !== parsed.data) await saveTeam(migrated);
      teams.push(migrated);
    } else {
      console.warn(`Skipping stored team "${row.id}": failed schema validation`, parsed.error.message);
    }
  }
  return teams;
}

export async function saveTeam(team: Team): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO teams (id, name, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
    [team.id, team.name, JSON.stringify(team), team.createdAt, team.updatedAt],
  );
}

export async function deleteTeamRow(teamId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM teams WHERE id = ?", [teamId]);
}

interface TeamVersionRow {
  id: string;
  team_id: string;
  parent_version_id: string | null;
  snapshot_json: string;
  summary: string;
  created_at: string;
}

// One row per AI-accepted edit (Phase D) - never written for manual UI
// edits, see ARCHITECTURE.md §48. Oldest-first, matching loadTeams'
// convention; the version-history screen reverses this for "newest first".
export async function loadTeamVersions(teamId: string): Promise<TeamVersion[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<TeamVersionRow>(
    "SELECT * FROM team_versions WHERE team_id = ? ORDER BY created_at ASC",
    [teamId],
  );
  const versions: TeamVersion[] = [];
  for (const row of rows) {
    const parsed = TeamVersionSchema.safeParse({
      id: row.id,
      teamId: row.team_id,
      parentVersionId: row.parent_version_id,
      snapshot: JSON.parse(row.snapshot_json),
      summary: row.summary,
      createdAt: row.created_at,
    });
    if (parsed.success) {
      versions.push(parsed.data);
    } else {
      console.warn(`Skipping stored team version "${row.id}": failed schema validation`, parsed.error.message);
    }
  }
  return versions;
}

export async function saveTeamVersion(version: TeamVersion): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO team_versions (id, team_id, parent_version_id, snapshot_json, summary, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [
      version.id,
      version.teamId,
      version.parentVersionId,
      JSON.stringify(version.snapshot),
      version.summary,
      version.createdAt,
    ],
  );
}

interface BattleRecordRow {
  id: string;
  team_id: string;
  version_id: string | null;
  result: string;
  notes: string | null;
  created_at: string;
}

// Phase E. One row per logged battle - a quick +/- tap and a "detailed"
// entry are the same record, just with notes filled in or not (decided with
// the user; see ARCHITECTURE.md's Phase E entry). Oldest-first, matching
// loadTeamVersions' convention.
export async function loadBattleRecords(teamId: string): Promise<BattleRecord[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<BattleRecordRow>(
    "SELECT * FROM battle_records WHERE team_id = ? ORDER BY created_at ASC",
    [teamId],
  );
  const records: BattleRecord[] = [];
  for (const row of rows) {
    const parsed = BattleRecordSchema.safeParse({
      id: row.id,
      teamId: row.team_id,
      versionId: row.version_id,
      result: row.result,
      notes: row.notes ?? undefined,
      createdAt: row.created_at,
    });
    if (parsed.success) {
      records.push(parsed.data);
    } else {
      console.warn(`Skipping stored battle record "${row.id}": failed schema validation`, parsed.error.message);
    }
  }
  return records;
}

export async function saveBattleRecord(record: BattleRecord): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO battle_records (id, team_id, version_id, result, notes, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [record.id, record.teamId, record.versionId, record.result, record.notes ?? null, record.createdAt],
  );
}

export async function deleteBattleRecord(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM battle_records WHERE id = ?", [id]);
}

interface BattleStrategyRow {
  team_id: string;
  data: string;
  created_at: string;
  updated_at: string;
}

// team_id is the table's own PRIMARY KEY, enforcing exactly one strategy
// document per team at the storage layer rather than as an app-level
// convention - see ARCHITECTURE.md's enhanced-import feature entry.
// Loaded eagerly alongside loadTeams() at startup (see
// battleStrategyContext.tsx), same convention as loadTeams/loadTeamVersions.
export async function loadAllBattleStrategies(): Promise<BattleStrategyDocument[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<BattleStrategyRow>("SELECT * FROM battle_strategies ORDER BY created_at ASC");
  const docs: BattleStrategyDocument[] = [];
  for (const row of rows) {
    const parsed = BattleStrategyDocumentSchema.safeParse(JSON.parse(row.data));
    if (parsed.success) {
      docs.push(parsed.data);
    } else {
      console.warn(`Skipping stored battle strategy for team "${row.team_id}": failed schema validation`, parsed.error.message);
    }
  }
  return docs;
}

export async function loadBattleStrategy(teamId: string): Promise<BattleStrategyDocument | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<BattleStrategyRow>("SELECT * FROM battle_strategies WHERE team_id = ?", [teamId]);
  if (!row) return null;
  const parsed = BattleStrategyDocumentSchema.safeParse(JSON.parse(row.data));
  if (!parsed.success) {
    console.warn(`Discarding stored battle strategy for team "${teamId}": failed schema validation`, parsed.error.message);
    return null;
  }
  return parsed.data;
}

export async function saveBattleStrategy(doc: BattleStrategyDocument): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO battle_strategies (team_id, data, created_at, updated_at) VALUES (?, ?, ?, ?)`,
    [doc.teamId, JSON.stringify(doc), doc.createdAt, doc.updatedAt],
  );
}

export async function deleteBattleStrategy(teamId: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM battle_strategies WHERE team_id = ?", [teamId]);
}

// Saves a newly-imported team and its strategy document together in one
// SQLite transaction (withTransactionAsync, not withExclusiveTransactionAsync
// - the latter throws on web) so an interrupted enhanced import can never
// leave an orphaned team with no strategy, or vice versa. strategyDoc is
// optional so this can also back a plain (non-enhanced) import that has no
// strategy to save.
export async function saveTeamWithStrategy(team: Team, strategyDoc: BattleStrategyDocument | null): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT OR REPLACE INTO teams (id, name, data, created_at, updated_at) VALUES (?, ?, ?, ?, ?)`,
      [team.id, team.name, JSON.stringify(team), team.createdAt, team.updatedAt],
    );
    if (strategyDoc) {
      await db.runAsync(
        `INSERT OR REPLACE INTO battle_strategies (team_id, data, created_at, updated_at) VALUES (?, ?, ?, ?)`,
        [strategyDoc.teamId, JSON.stringify(strategyDoc), strategyDoc.createdAt, strategyDoc.updatedAt],
      );
    }
  });
}

interface LadderUsageCacheRow {
  snapshot_json: string;
  refreshed_at: string;
}

// Single-row cache (id is always 1) of the most recently live-refreshed
// ladder snapshot - see ladderUsageContext.tsx for the daily-refresh
// policy that writes it. Absent until the first successful refresh; the
// app falls back to the bundled CURRENT_LADDER_USAGE_SNAPSHOT fixture
// until then.
export async function loadCachedLadderUsage(): Promise<{ snapshot: LadderUsageSnapshot; refreshedAt: string } | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<LadderUsageCacheRow>("SELECT snapshot_json, refreshed_at FROM ladder_usage_cache WHERE id = 1");
  if (!row) return null;
  const parsed = LadderUsageSnapshotSchema.safeParse(JSON.parse(row.snapshot_json));
  if (!parsed.success) {
    console.warn("Discarding cached ladder usage snapshot: failed schema validation", parsed.error.message);
    return null;
  }
  return { snapshot: parsed.data, refreshedAt: row.refreshed_at };
}

export async function saveCachedLadderUsage(snapshot: LadderUsageSnapshot, refreshedAt: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO ladder_usage_cache (id, snapshot_json, refreshed_at) VALUES (1, ?, ?)`,
    [JSON.stringify(snapshot), refreshedAt],
  );
}

interface TournamentUsageCacheRow {
  snapshot_json: string;
  refreshed_at: string;
}

// Same single-row cache pattern as ladder_usage_cache above, but refreshed
// weekly rather than daily - see tournamentUsageContext.tsx.
export async function loadCachedTournamentUsage(): Promise<{
  snapshot: TournamentUsageSnapshot;
  refreshedAt: string;
} | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<TournamentUsageCacheRow>(
    "SELECT snapshot_json, refreshed_at FROM tournament_usage_cache WHERE id = 1",
  );
  if (!row) return null;
  const parsed = TournamentUsageSnapshotSchema.safeParse(JSON.parse(row.snapshot_json));
  if (!parsed.success) {
    console.warn("Discarding cached tournament usage snapshot: failed schema validation", parsed.error.message);
    return null;
  }
  return { snapshot: parsed.data, refreshedAt: row.refreshed_at };
}

export async function saveCachedTournamentUsage(snapshot: TournamentUsageSnapshot, refreshedAt: string): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    `INSERT OR REPLACE INTO tournament_usage_cache (id, snapshot_json, refreshed_at) VALUES (1, ?, ?)`,
    [JSON.stringify(snapshot), refreshedAt],
  );
}
