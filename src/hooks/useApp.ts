"use client";

import { useContext } from "react";
import { AppContext } from "@/context/appContextDef";

export function useApp() {
  return useContext(AppContext);
}
