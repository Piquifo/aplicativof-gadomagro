"use client";

import { useRouter } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { INITIAL_APP_STATE, sanitizeLoadedState, STORAGE_KEY } from "@/constants/defaults";
import { AppContext } from "@/context/appContextDef";
import type { AppState, AuthUser } from "@/types/figado";
import { localDate } from "@/utils/date";
import { getActiveWaterGoal, syncWaterHabit } from "@/utils/habits";

interface AppProviderProps {
  children: ReactNode;
  authEnabled: boolean;
  initialUser: AuthUser | null;
  initialState: AppState;
}

const localListeners = new Set<() => void>();
let cachedRaw: string | null | undefined = undefined;
let cachedDate = "";
let cachedSnapshot: AppState = INITIAL_APP_STATE;

function subscribeLocalStore(listener: () => void) {
  localListeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    localListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function getLocalSnapshot(): AppState {
  const today = localDate();
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    raw = null;
  }

  if (raw === cachedRaw && today === cachedDate) {
    return cachedSnapshot;
  }

  cachedRaw = raw;
  cachedDate = today;

  if (!raw) {
    cachedSnapshot = { ...INITIAL_APP_STATE, date: today };
    return cachedSnapshot;
  }

  try {
    const parsed = sanitizeLoadedState(JSON.parse(raw));
    if (parsed.date === today) {
      const goal = getActiveWaterGoal(parsed);
      cachedSnapshot = {
        ...parsed,
        done: syncWaterHabit(parsed.done, parsed.water, goal),
      };
    } else {
      cachedSnapshot = {
        ...parsed,
        date: today,
        done: [],
        water: 0,
      };
    }
  } catch {
    cachedSnapshot = { ...INITIAL_APP_STATE, date: today };
  }

  return cachedSnapshot;
}

function getServerSnapshot(): AppState {
  return INITIAL_APP_STATE;
}

function writeLocalSnapshot(nextState: AppState) {
  const serialized = JSON.stringify(nextState);
  cachedRaw = serialized;
  cachedDate = nextState.date || localDate();
  cachedSnapshot = nextState;

  try {
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    /* storage may be disabled */
  }

  for (const listener of localListeners) {
    listener();
  }
}

function clearLocalSnapshot() {
  const today = localDate();
  const nextState: AppState = { ...INITIAL_APP_STATE, date: today };
  cachedRaw = null;
  cachedDate = today;
  cachedSnapshot = nextState;

  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage may be disabled */
  }

  for (const listener of localListeners) {
    listener();
  }
}

export function resetLocalStoreCacheForTests() {
  cachedRaw = undefined;
  cachedDate = "";
  cachedSnapshot = INITIAL_APP_STATE;
}

const emptySubscribe = () => () => {};

export function AppProvider({
  children,
  authEnabled,
  initialUser,
  initialState,
}: AppProviderProps) {
  const router = useRouter();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  const localState = useSyncExternalStore(subscribeLocalStore, getLocalSnapshot, getServerSnapshot);

  const [user, setUser] = useState<AuthUser | null>(initialUser);
  const [remoteState, setRemoteState] = useState<AppState>(() => ({
    ...INITIAL_APP_STATE,
    ...initialState,
    date: initialState.date || localDate(),
  }));
  const [syncError, setSyncError] = useState<string | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRemoteRef = useRef<AppState>(remoteState);

  const persistRemoteState = useCallback(async (nextState: AppState) => {
    try {
      const response = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(nextState),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        setSyncError(payload?.error || "Não foi possível salvar suas alterações no servidor.");
        return;
      }
      setSyncError(null);
    } catch {
      setSyncError("Falha de conexão ao salvar seus dados no servidor.");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const update = useCallback(
    (updater: (prev: AppState) => AppState) => {
      if (!authEnabled) {
        const current = getLocalSnapshot();
        const next = updater(current);
        writeLocalSnapshot({
          ...next,
          date: next.date || localDate(),
        });
        return;
      }

      setRemoteState((prev) => {
        const next = updater(prev);
        const normalized: AppState = {
          ...next,
          date: next.date || localDate(),
        };
        latestRemoteRef.current = normalized;

        if (normalized.profile?.name.trim()) {
          const cleanName = normalized.profile.name.trim();
          setUser((curr) =>
            curr && curr.name !== cleanName ? { ...curr, name: cleanName } : curr,
          );
        }

        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
        }
        saveTimerRef.current = setTimeout(() => {
          void persistRemoteState(latestRemoteRef.current);
        }, 250);

        return normalized;
      });
    },
    [authEnabled, persistRemoteState],
  );

  const reset = useCallback(async () => {
    if (!authEnabled) {
      clearLocalSnapshot();
      return;
    }

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    const response = await fetch("/api/account/reset", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: localDate() }),
    });

    if (response.ok) {
      const data = (await response.json()) as { user: AuthUser; state: AppState };
      setUser(data.user);
      setRemoteState(data.state);
      latestRemoteRef.current = data.state;
      setSyncError(null);
    } else {
      setSyncError("Não foi possível apagar seus dados no servidor.");
    }
  }, [authEnabled]);

  const logout = useCallback(async () => {
    if (!authEnabled) return;

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
      await persistRemoteState(latestRemoteRef.current);
    }

    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    setUser(null);
    router.replace("/entrar");
    router.refresh();
  }, [authEnabled, persistRemoteState, router]);

  const activeState = authEnabled ? remoteState : localState;
  const ready = authEnabled ? true : isClient;

  return (
    <AppContext.Provider
      value={{
        authEnabled,
        user: authEnabled ? user : null,
        state: activeState,
        ready,
        syncError: authEnabled ? syncError : null,
        update,
        reset,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
