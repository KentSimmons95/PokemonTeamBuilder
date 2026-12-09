import {
  buildLadderUsageSnapshotFromRaw,
  CURRENT_LADDER_USAGE_SNAPSHOT,
  fetchRawLadderUsageData,
} from "@pokemon-champions/data";
import type { LadderUsageSnapshot } from "@pokemon-champions/schemas";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { loadCachedLadderUsage, saveCachedLadderUsage } from "./storage";

interface LadderUsageContextValue {
  snapshot: LadderUsageSnapshot;
  lastUpdatedAt: string;
  isRefreshing: boolean;
  refreshError: string | null;
}

const LadderUsageContext = createContext<LadderUsageContextValue | undefined>(undefined);

// Local calendar day (not UTC, not elapsed-hours) - "refresh once per day"
// means once per device-local day, matching how a player actually
// experiences "a new day of ladder data."
function todayLocalDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

// This is the app's one and only runtime network dependency - everything
// else is local-first/offline (see CLAUDE.md). Failure here (offline, API
// down, CORS hiccup on some platform) is handled by simply not updating
// anything: the previous cached/bundled snapshot stays in place, and
// `lastUpdatedAt` is only advanced on success, so a failed attempt retries
// on the next launch rather than being silently marked "done for today."
async function refreshLadderUsage(): Promise<{ snapshot: LadderUsageSnapshot; refreshedAt: string }> {
  const raw = await fetchRawLadderUsageData();
  const { snapshot } = buildLadderUsageSnapshotFromRaw(raw);
  if (snapshot.entries.length === 0) {
    throw new Error("Ladder usage refresh returned zero mappable entries");
  }
  const refreshedAt = todayLocalDateString();
  await saveCachedLadderUsage(snapshot, refreshedAt);
  return { snapshot, refreshedAt };
}

export function LadderUsageProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<LadderUsageSnapshot>(CURRENT_LADDER_USAGE_SNAPSHOT);
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string>(CURRENT_LADDER_USAGE_SNAPSHOT.generatedAt);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshError, setRefreshError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      let effectiveLastUpdatedAt = CURRENT_LADDER_USAGE_SNAPSHOT.generatedAt;
      try {
        const cached = await loadCachedLadderUsage();
        if (cancelled) return;
        if (cached) {
          setSnapshot(cached.snapshot);
          setLastUpdatedAt(cached.refreshedAt);
          effectiveLastUpdatedAt = cached.refreshedAt;
        }
      } catch (error) {
        console.warn("Failed to load cached ladder usage snapshot", error);
      }

      const today = todayLocalDateString();
      if (effectiveLastUpdatedAt >= today) return; // already refreshed today (or bundled data is somehow newer)

      setIsRefreshing(true);
      try {
        const { snapshot: fresh, refreshedAt } = await refreshLadderUsage();
        if (cancelled) return;
        setSnapshot(fresh);
        setLastUpdatedAt(refreshedAt);
        setRefreshError(null);
      } catch (error) {
        if (cancelled) return;
        console.warn("Daily ladder usage refresh failed - keeping existing data", error);
        setRefreshError(error instanceof Error ? error.message : String(error));
      } finally {
        if (!cancelled) setIsRefreshing(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<LadderUsageContextValue>(
    () => ({ snapshot, lastUpdatedAt, isRefreshing, refreshError }),
    [snapshot, lastUpdatedAt, isRefreshing, refreshError],
  );

  return <LadderUsageContext.Provider value={value}>{children}</LadderUsageContext.Provider>;
}

export function useLadderUsage(): LadderUsageContextValue {
  const context = useContext(LadderUsageContext);
  if (!context) {
    throw new Error("useLadderUsage must be used within a LadderUsageProvider");
  }
  return context;
}
