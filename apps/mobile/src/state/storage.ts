import { TeamSchema, type Team } from "@pokemon-champions/schemas";
import * as SQLite from "expo-sqlite";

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
      teams.push(parsed.data);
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
