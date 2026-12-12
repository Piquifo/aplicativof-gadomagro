"use client";

import { createContext } from "react";
import { INITIAL_APP_STATE } from "@/constants/defaults";
import type { AppState, AuthUser } from "@/types/figado";

export interface AppContextValue {
  authEnabled: boolean;
  user: AuthUser | null;
  state: AppState;
  ready: boolean;
  syncError: string | null;
  update: (updater: (prev: AppState) => AppState) => void;
  reset: () => Promise<void>;
  logout: () => Promise<void>;
}

export const AppContext = createContext<AppContextValue>({
  authEnabled: false,
  user: null,
  state: INITIAL_APP_STATE,
  ready: false,
  syncError: null,
  update: () => {},
  reset: async () => {},
  logout: async () => {},
});
