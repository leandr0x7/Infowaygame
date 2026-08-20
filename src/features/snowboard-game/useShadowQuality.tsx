"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

const ShadowQualityContext = createContext(false);

export function useShadowQuality() {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (min-width: 900px)");
    const apply = () => setOn(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return on;
}

export function ShadowQualityProvider({
  value,
  children,
}: {
  value: boolean;
  children: ReactNode;
}) {
  return (
    <ShadowQualityContext.Provider value={value}>
      {children}
    </ShadowQualityContext.Provider>
  );
}

export function useCastShadows() {
  return useContext(ShadowQualityContext);
}
