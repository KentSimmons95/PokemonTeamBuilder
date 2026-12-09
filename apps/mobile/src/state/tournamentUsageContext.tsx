import {
  buildTournamentUsageSnapshotFromRaw,
  CURRENT_TOURNAMENT_USAGE_SNAPSHOT,
  fetchRawTournamentUsageData,
  fetchTournamentIndex,
  pickCurrentTournament,
} from "@pokemon-champions/data";
import type { TournamentUsageSnapshot } from "@pokemon-champions/schemas";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadCachedTournamentUsage, saveCachedTournamentUsage } from "./storage";

interface TournamentUsageContextValue {
  snapshot: TournamentUsageSnapshot;
  lastUpdatedAt: string;
  isRefreshing: boolean;
  refreshError: string | null;
}

const TournamentUsageContext = createContext<TournamentUsageContextValue | undefined>(undefined);

// Tournaments complete far less often than the ladder updates, so this
// refreshes weekly (elapsed days, not a calendar-day boundary like
// ladderUsageContext's daily check) rather than daily.
const REFRESH_INTERVAL_DAYS = 7;

function todayLocalDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function daysBetween(fromDateString: string, toDateString: string): number {
  const from = new Date(`${fromDateString}T00:00:00Z`).getTime();
  const to = new Date(`${toDateString}T00:00:00Z`).getTime();
  return Math.floor((to - from) / (24 * 60 * 60 * 1000));
}

// Same "fail silently, keep existing data, retry next launch" policy as
// ladderUsageContext.tsx - see that file for the full rationale.
async function refreshTournamentUsage(): Promise<{ snapshot: TournamentUsageSnapshot; refreshedAt: string }> {
  const index = await fetchTournamentIndex();
  const chosen = pickCurrentTournament(index);
  if (!chosen) {
    throw new Error("No completed tournament found in Pikalytics' tournament index");
  }
  const raw = await fetchRawTournamentUsageData(chosen);
  const { snapshot } = buildTournamentUsageSnapshotFromRaw(raw);
  if (snapshot.entries.length === 0) {
    throw new Error("Tournament usage refresh returned zero mappable entries");
  }
  const refreshedAt = todayLocalDateString();
  await saveCachedTournamentUsage(snapshot, refreshedAt);
  return { snapshot, refreshedAt };
}

export function TournamentUsageProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<TournamentUsageSnapshot>(CURRENT_TOURNAMENT_USAGE_SNAPSHOT);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string>(CURRENT_TOURNAMENT_USAGE_SNAPSHOT.generatedAt);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      let effectiveLastUpdatedAt = CURRENT_TOURNAMENT_USAGE_SNAPSHOT.generatedAt;
      try {
        const cached = await loadCachedTournamentUsage();
        if (cancelled) return;
        if (cached) {
          setSnapshot(cached.snapshot);
          setLastUpdatedAt(cached.refreshedAt);
          effectiveLastUpdatedAt = cached.refreshedAt;
        }
      } catch (error) {
        console.warn("Failed to load cached tournament usage snapshot", error);
      }

      const today = todayLocalDateString();
      if (daysBetween(effectiveLastUpdatedAt, today) < REFRESH_INTERVAL_DAYS) return; // not due yet

      setIsRefreshing(true);
      try {
        const { snapshot: fresh, refreshedAt } = await refreshTournamentUsage();
        if (cancelled) return;
        setSnapshot(fresh);
        setLastUpdatedAt(refreshedAt);
        setRefreshError(null);
      } catch (error) {
        if (cancelled) return;
        console.warn("Weekly tournament usage refresh failed - keeping existing data", error);
        setRefreshError(error instanceof Error ? error.message : String(error));
      } finally {
        if (!cancelled) setIsRefreshing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<TournamentUsageContextValue>(
    () => ({ snapshot, lastUpdatedAt, isRefreshing, refreshError }),
    [snapshot, lastUpdatedAt, isRefreshing, refreshError],
  );

  return <TournamentUsageContext.Provider value={value}>{children}</TournamentUsageContext.Provider>;
}

export function useTournamentUsage(): TournamentUsageContextValue {
  const context = useContext(TournamentUsageContext);
  if (!context) {
    throw new Error("useTournamentUsage must be used within a TournamentUsageProvider");
  }
  return context;
}
