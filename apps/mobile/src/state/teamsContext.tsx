import type { Team, TeamMember } from "@pokemon-champions/schemas";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { DEFAULT_REGULATION } from "./lookups";
import { createSeedTeam, createTeam } from "./seedData";
import { deleteTeamRow, loadTeams, saveTeam } from "./storage";

interface TeamsContextValue {
  teams: Team[];
  isLoading: boolean;
  loadError: string | null;
  retryLoad: () => void;
  getTeam: (teamId: string) => Team | undefined;
  addTeam: () => Team;
  deleteTeam: (teamId: string) => void;
  duplicateTeam: (teamId: string) => Team | undefined;
  // Builds a brand new team from an already-parsed roster (Showdown-text or
  // JSON import) - never reuses whatever id the imported source happened to
  // carry (a JSON export re-imported on the same device, for example, would
  // otherwise collide with the team it came from).
  importTeam: (members: TeamMember[], name: string) => Team;
  renameTeam: (teamId: string, name: string) => void;
  updateMember: (teamId: string, memberIndex: number, updater: (member: TeamMember) => TeamMember) => void;
  // Overwrites a team's full roster (and name/notes/tags) from a stored
  // TeamVersion snapshot - used by the version-history screen's "Revert"
  // action. Deliberately not itself versioned (a silent restore, not a new
  // AI-accepted edit), see ARCHITECTURE.md §48.
  restoreTeamFromSnapshot: (teamId: string, snapshot: Team) => void;
}

const TeamsContext = createContext<TeamsContextValue | undefined>(undefined);

function persist(team: Team) {
  saveTeam(team).catch((error) => console.error(`Failed to persist team "${team.id}"`, error));
}

const LOAD_TIMEOUT_MS = 8000;

function withTimeout<T>(promise: Promise<T>, ms: number, message: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => setTimeout(() => reject(new Error(message)), ms)),
  ]);
}

export function TeamsProvider({ children }: { children: ReactNode }) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setLoadError(null);
    (async () => {
      try {
        const stored = await withTimeout(
          loadTeams(),
          LOAD_TIMEOUT_MS,
          "Timed out loading teams from storage. This can happen if SQLite failed to initialize on this platform.",
        );
        if (cancelled) return;
        if (stored.length === 0) {
          const seed = createSeedTeam();
          persist(seed);
          setTeams([seed]);
        } else {
          setTeams(stored);
        }
        setIsLoading(false);
      } catch (error) {
        if (cancelled) return;
        console.error("Failed to load teams from storage", error);
        setLoadError(error instanceof Error ? error.message : String(error));
        setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  const retryLoad = useCallback(() => setLoadAttempt((n) => n + 1), []);

  const getTeam = useCallback((teamId: string) => teams.find((team) => team.id === teamId), [teams]);

  const addTeam = useCallback(() => {
    const team = createTeam(`New Team ${new Date().toLocaleTimeString()}`);
    persist(team);
    setTeams((prev) => [...prev, team]);
    return team;
  }, []);

  const deleteTeam = useCallback((teamId: string) => {
    deleteTeamRow(teamId).catch((error) => console.error(`Failed to delete team "${teamId}"`, error));
    setTeams((prev) => prev.filter((team) => team.id !== teamId));
  }, []);

  const duplicateTeam = useCallback(
    (teamId: string) => {
      const source = teams.find((team) => team.id === teamId);
      if (!source) return undefined;
      const now = new Date().toISOString();
      const copy: Team = {
        ...source,
        id: `team-${Date.now()}`,
        name: `${source.name} (copy)`,
        createdAt: now,
        updatedAt: now,
      };
      persist(copy);
      setTeams((prev) => [...prev, copy]);
      return copy;
    },
    [teams],
  );

  const importTeam = useCallback((members: TeamMember[], name: string) => {
    const now = new Date().toISOString();
    const imported: Team = {
      id: `team-${Date.now()}`,
      name,
      regulationId: DEFAULT_REGULATION.id,
      members,
      createdAt: now,
      updatedAt: now,
    };
    persist(imported);
    setTeams((prev) => [...prev, imported]);
    return imported;
  }, []);

  const renameTeam = useCallback((teamId: string, name: string) => {
    let updated: Team | undefined;
    setTeams((prev) =>
      prev.map((team) => {
        if (team.id !== teamId) return team;
        updated = { ...team, name, updatedAt: new Date().toISOString() };
        return updated;
      }),
    );
    if (updated) persist(updated);
  }, []);

  const updateMember = useCallback(
    (teamId: string, memberIndex: number, updater: (member: TeamMember) => TeamMember) => {
      let updated: Team | undefined;
      setTeams((prev) =>
        prev.map((team) => {
          if (team.id !== teamId) return team;
          const members = team.members.map((member, index) =>
            index === memberIndex ? updater(member) : member,
          );
          updated = { ...team, members, updatedAt: new Date().toISOString() };
          return updated;
        }),
      );
      if (updated) persist(updated);
    },
    [],
  );

  const restoreTeamFromSnapshot = useCallback((teamId: string, snapshot: Team) => {
    let updated: Team | undefined;
    setTeams((prev) =>
      prev.map((team) => {
        if (team.id !== teamId) return team;
        updated = { ...snapshot, id: team.id, updatedAt: new Date().toISOString() };
        return updated;
      }),
    );
    if (updated) persist(updated);
  }, []);

  const value = useMemo<TeamsContextValue>(
    () => ({
      teams,
      isLoading,
      loadError,
      retryLoad,
      getTeam,
      addTeam,
      deleteTeam,
      duplicateTeam,
      importTeam,
      renameTeam,
      updateMember,
      restoreTeamFromSnapshot,
    }),
    [
      teams,
      isLoading,
      loadError,
      retryLoad,
      getTeam,
      addTeam,
      deleteTeam,
      duplicateTeam,
      importTeam,
      renameTeam,
      updateMember,
      restoreTeamFromSnapshot,
    ],
  );

  return <TeamsContext.Provider value={value}>{children}</TeamsContext.Provider>;
}

export function useTeams(): TeamsContextValue {
  const context = useContext(TeamsContext);
  if (!context) {
    throw new Error("useTeams must be used within a TeamsProvider");
  }
  return context;
}
