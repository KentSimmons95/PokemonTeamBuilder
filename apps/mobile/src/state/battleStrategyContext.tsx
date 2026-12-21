import type { BattleStrategyDocument } from "@pokemon-champions/schemas";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { deleteBattleStrategy, loadAllBattleStrategies, saveBattleStrategy } from "./storage";

interface BattleStrategyContextValue {
  isLoading: boolean;
  // One document per team (storage enforces this with team_id as the
  // PRIMARY KEY) - undefined means "no imported/manual strategy for this
  // team yet", not "not loaded" (everything is loaded eagerly at startup,
  // same convention as TeamsProvider/loadTeams).
  getStrategy: (teamId: string) => BattleStrategyDocument | undefined;
  // Upserts (create, full replace, or any individual-entry edit/reorder is
  // just a new document saved through here).
  saveStrategy: (doc: BattleStrategyDocument) => void;
  removeStrategy: (teamId: string) => void;
  // Updates only this context's in-memory cache, without persisting -
  // for callers (TeamsContext's import/duplicate/delete) that already
  // wrote the document to storage themselves (e.g. via the atomic
  // saveTeamWithStrategy transaction) and just need this cache to catch
  // up, since it's otherwise only loaded once at app startup.
  syncCachedStrategy: (teamId: string, doc: BattleStrategyDocument | null) => void;
}

const BattleStrategyContext = createContext<BattleStrategyContextValue | undefined>(undefined);

export function BattleStrategyProvider({ children }: { children: ReactNode }) {
  const [strategiesByTeamId, setStrategiesByTeamId] = useState<Record<string, BattleStrategyDocument>>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const docs = await loadAllBattleStrategies();
        if (cancelled) return;
        setStrategiesByTeamId(Object.fromEntries(docs.map((doc) => [doc.teamId, doc])));
      } catch (error) {
        console.error("Failed to load battle strategies from storage", error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const getStrategy = useCallback((teamId: string) => strategiesByTeamId[teamId], [strategiesByTeamId]);

  const syncCachedStrategy = useCallback((teamId: string, doc: BattleStrategyDocument | null) => {
    setStrategiesByTeamId((prev) => {
      if (doc) return { ...prev, [teamId]: doc };
      const { [teamId]: _removed, ...rest } = prev;
      return rest;
    });
  }, []);

  const saveStrategy = useCallback(
    (doc: BattleStrategyDocument) => {
      saveBattleStrategy(doc).catch((error) => console.error(`Failed to persist battle strategy for team "${doc.teamId}"`, error));
      syncCachedStrategy(doc.teamId, doc);
    },
    [syncCachedStrategy],
  );

  const removeStrategy = useCallback(
    (teamId: string) => {
      deleteBattleStrategy(teamId).catch((error) => console.error(`Failed to delete battle strategy for team "${teamId}"`, error));
      syncCachedStrategy(teamId, null);
    },
    [syncCachedStrategy],
  );

  const value = useMemo<BattleStrategyContextValue>(
    () => ({ isLoading, getStrategy, saveStrategy, removeStrategy, syncCachedStrategy }),
    [isLoading, getStrategy, saveStrategy, removeStrategy, syncCachedStrategy],
  );

  return <BattleStrategyContext.Provider value={value}>{children}</BattleStrategyContext.Provider>;
}

export function useBattleStrategies(): BattleStrategyContextValue {
  const context = useContext(BattleStrategyContext);
  if (!context) {
    throw new Error("useBattleStrategies must be used within a BattleStrategyProvider");
  }
  return context;
}
