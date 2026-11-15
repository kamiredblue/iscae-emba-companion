"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { initialDemoState, type DemoState } from "@/lib/demo-model";

type DemoContextValue = { state: DemoState; setState: Dispatch<SetStateAction<DemoState>>; reset: () => void };
const DemoContext = createContext<DemoContextValue | null>(null);
export const ScreenContext = createContext("18:90");

export function PrototypeProvider({ children }: { children: ReactNode }) {
  // Browser-memory only: no passwords, uploaded bytes or conversation transcripts are stored.
  const [state, setState] = useState<DemoState>(initialDemoState);
  return <DemoContext value={{ state, setState, reset: () => setState(initialDemoState()) }}>{children}</DemoContext>;
}

export function usePrototype() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("PrototypeProvider is required.");
  return context;
}
