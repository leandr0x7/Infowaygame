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
import { usePathname } from "next/navigation";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

type Layer = {
  id: string;
  onClose: () => void;
};

type HistoryBackContextValue = {
  /** Registra uma camada (modal/sheet). Devolve função para remover ao fechar pelo X. */
  registerLayer: (onClose: () => void) => () => void;
};

const HistoryBackContext = createContext<HistoryBackContextValue | null>(null);

const TAB_ROOTS = new Set([
  "/aprender",
  "/atividades",
  "/pratica",
  "/amigos",
  "/perfil",
]);

function isChildPath(child: string, parent: string) {
  return child !== parent && child.startsWith(`${parent}/`);
}

export function HistoryBackProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const stackRef = useRef<Layer[]>([]);
  const ignorePopRef = useRef(false);
  const allowExitRef = useRef(false);
  const pathRef = useRef(pathname);
  const [exitOpen, setExitOpen] = useState(false);

  const registerLayer = useCallback((onClose: () => void) => {
    const id = crypto.randomUUID();
    const layer: Layer = { id, onClose };
    stackRef.current.push(layer);
    window.history.pushState(
      { ...(window.history.state as object), __infoplayBackLayer: id },
      ""
    );

    return () => {
      const idx = stackRef.current.findIndex((l) => l.id === id);
      if (idx < 0) return;
      const wasTop = idx === stackRef.current.length - 1;
      stackRef.current.splice(idx, 1);
      // Fechou pelo X: tira a entrada extra do histórico sem disparar onClose de novo
      if (wasTop) {
        ignorePopRef.current = true;
        window.history.back();
      }
    };
  }, []);

  // Em cada aba raiz, garante um “degrau” para o voltar poder pedir confirmação
  useEffect(() => {
    pathRef.current = pathname;
    if (!TAB_ROOTS.has(pathname)) return;
    const state = window.history.state as { __infoplayExitGuard?: boolean } | null;
    if (state?.__infoplayExitGuard) return;
    window.history.pushState(
      { ...(window.history.state as object), __infoplayExitGuard: true },
      ""
    );
  }, [pathname]);

  useEffect(() => {
    const onPopState = () => {
      if (ignorePopRef.current) {
        ignorePopRef.current = false;
        return;
      }

      if (allowExitRef.current) {
        allowExitRef.current = false;
        return;
      }

      const top = stackRef.current.pop();
      if (top) {
        top.onClose();
        return;
      }

      const was = pathRef.current;
      // Next atualiza a URL no mesmo tick; lê depois do frame
      requestAnimationFrame(() => {
        const now = window.location.pathname;
        pathRef.current = now;

        // Voltar entre abas do menu ou de uma sub-tela para a aba — deixa o histórico normal
        if (TAB_ROOTS.has(was) && TAB_ROOTS.has(now) && was !== now) return;
        if (isChildPath(was, now)) return;

        // Sem mais telas: ficou na mesma aba raiz (ou ia embora) → confirma sair
        if (TAB_ROOTS.has(was) && (now === was || !TAB_ROOTS.has(now))) {
          window.history.pushState(
            { ...(window.history.state as object), __infoplayExitGuard: true },
            "",
            window.location.href
          );
          pathRef.current = window.location.pathname;
          setExitOpen(true);
        }
      });
    };

    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const value = useMemo(() => ({ registerLayer }), [registerLayer]);

  return (
    <HistoryBackContext.Provider value={value}>
      {children}
      <ConfirmDialog
        open={exitOpen}
        title="Sair do InfoPlay?"
        message="Tem certeza que deseja sair? Você pode perder o que estiver em andamento."
        confirmLabel="Sair"
        cancelLabel="Continuar"
        onCancel={() => setExitOpen(false)}
        onConfirm={() => {
          setExitOpen(false);
          allowExitRef.current = true;
          window.history.back();
        }}
      />
    </HistoryBackContext.Provider>
  );
}

export function useHistoryBack() {
  const ctx = useContext(HistoryBackContext);
  if (!ctx) {
    throw new Error("useHistoryBack must be used within HistoryBackProvider");
  }
  return ctx;
}

/**
 * Enquanto `open` for true, o botão voltar do celular/browser chama `onClose`
 * em vez de mudar de rota. Fechar pelo X também limpa a entrada do histórico.
 */
export function useHistoryBackLayer(open: boolean, onClose: () => void) {
  const ctx = useContext(HistoryBackContext);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open || !ctx) return;
    return ctx.registerLayer(() => onCloseRef.current());
  }, [open, ctx]);
}
