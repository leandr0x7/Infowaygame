"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

interface ArenaFocusContextValue {
  isActive: boolean;
  setActive: (active: boolean) => void;
  registerLeaveHandler: (handler: (() => void | Promise<void>) | null) => void;
}

const ArenaFocusContext = createContext<ArenaFocusContextValue | null>(null);

export function ArenaFocusProvider({ children }: { children: ReactNode }) {
  const [isActive, setIsActive] = useState(false);
  const leaveHandlerRef = useRef<(() => void | Promise<void>) | null>(null);

  const setActive = useCallback((active: boolean) => {
    setIsActive(active);
    if (!active) {
      leaveHandlerRef.current = null;
    }
  }, []);

  const registerLeaveHandler = useCallback(
    (handler: (() => void | Promise<void>) | null) => {
      leaveHandlerRef.current = handler;
    },
    []
  );

  useEffect(() => {
    if (!isActive) return;

    const trap = () => {
      window.history.pushState({ arenaFocus: true }, "");
    };
    trap();
    window.addEventListener("popstate", trap);

    return () => {
      window.removeEventListener("popstate", trap);
    };
  }, [isActive]);

  const value = useMemo(
    () => ({ isActive, setActive, registerLeaveHandler }),
    [isActive, setActive, registerLeaveHandler]
  );

  return (
    <ArenaFocusContext.Provider value={value}>
      {children}
      {isActive && (
        <div
          className="fixed inset-0 z-30 pointer-events-none"
          aria-hidden
        />
      )}
    </ArenaFocusContext.Provider>
  );
}

export function useArenaFocus() {
  const ctx = useContext(ArenaFocusContext);
  if (!ctx) {
    throw new Error("useArenaFocus must be used within ArenaFocusProvider");
  }
  return ctx;
}

export function useArenaFocusSession(
  active: boolean,
  onConfirmLeave: () => void | Promise<void>
) {
  const { setActive, registerLeaveHandler } = useArenaFocus();
  const onLeaveRef = useRef(onConfirmLeave);

  useEffect(() => {
    onLeaveRef.current = onConfirmLeave;
  }, [onConfirmLeave]);

  useEffect(() => {
    setActive(active);
    if (active) {
      registerLeaveHandler(() => onLeaveRef.current());
    } else {
      registerLeaveHandler(null);
    }
    return () => {
      setActive(false);
      registerLeaveHandler(null);
    };
  }, [active, setActive, registerLeaveHandler]);
}
