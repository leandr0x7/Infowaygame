"use client";

import { useEffect, useLayoutEffect, useState } from "react";

let chatClosedVisible = 0;
/** Enquanto true, no Android usamos a estimativa de altura do teclado. */
let chatEstimateLift = false;

/** Folga extra acima do teclado (barra de sugestões + o que a pessoa está digitando). */
export const KEYBOARD_FIELD_GAP = 36;

export type VisualViewportFrame = {
  height: number;
  offsetTop: number;
  inset: number;
};

function layoutHeight() {
  return Math.max(
    document.documentElement?.clientHeight || 0,
    window.innerHeight || 0
  );
}

function readViewportFrame(): VisualViewportFrame {
  const layoutH = layoutHeight();
  const viewport = window.visualViewport;
  if (!viewport) {
    return { height: layoutH, offsetTop: 0, inset: 0 };
  }
  return {
    height: viewport.height,
    offsetTop: viewport.offsetTop,
    inset: Math.max(0, layoutH - viewport.height - viewport.offsetTop),
  };
}

function cssKeyboardInset() {
  if (typeof document === "undefined") return 0;
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue("--keyboard-inset")
    .trim();
  return parseFloat(raw) || 0;
}

function virtualKeyboardHeight() {
  const vk = (
    navigator as Navigator & {
      virtualKeyboard?: { boundingRect?: DOMRect };
    }
  ).virtualKeyboard;
  return vk?.boundingRect?.height ?? 0;
}

function keyboardCoverPx() {
  return Math.max(readViewportFrame().inset, cssKeyboardInset(), virtualKeyboardHeight());
}

/** Teclado virtual aberto (viewport encolheu ou cobre a tela). */
export function useKeyboardOpen(threshold = 140): boolean {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    function sync() {
      setOpen(keyboardCoverPx() > threshold);
    }

    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, [threshold]);

  return open;
}

/** Área visível (acima do teclado) + quanto o teclado cobre embaixo. */
export function useVisualViewportFrame(): VisualViewportFrame {
  const [frame, setFrame] = useState<VisualViewportFrame>({
    height: 0,
    offsetTop: 0,
    inset: 0,
  });

  useEffect(() => {
    function sync() {
      setFrame(readViewportFrame());
    }

    sync();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  return frame;
}

/** Quanto o teclado cobre a parte de baixo (px), com overlays-content. */
export function useKeyboardInset(): number {
  return useVisualViewportFrame().inset;
}

function visualBottom(): number {
  const vv = window.visualViewport;
  if (!vv) return window.innerHeight;
  return vv.offsetTop + vv.height;
}

/** Guarda a altura visível antes do teclado abrir (chamar no pointerdown do input). */
export function captureChatKeyboardBaseline() {
  if (typeof window === "undefined") return;
  const visible = visualBottom();
  if (visible > 160) {
    chatClosedVisible = Math.max(chatClosedVisible, visible, window.innerHeight);
  }
}

/** Liga a estimativa (Android) — chamar ao focar o input do chat. */
export function armChatKeyboardEstimate() {
  chatEstimateLift = true;
}

/** Desliga a estimativa — chamar ao fechar o teclado / blur. */
export function disarmChatKeyboardEstimate() {
  chatEstimateLift = false;
}

export function isChatKeyboardEstimateArmed() {
  return chatEstimateLift;
}

/**
 * Quanto o teclado cobre agora (px), usando viewport + baseline do chat.
 * Com `interactive-widget: overlays-content` o visualViewport no Android/Gboard
 * muitas vezes NÃO encolhe — aí usamos estimativa (~45%) só enquanto
 * `chatEstimateLift` estiver armado. Ao fechar o teclado, desarma e o campo desce.
 */
export function measureChatKeyboardCover(active = false): number {
  const vv = window.visualViewport;
  const vvH = vv?.height ?? window.innerHeight;
  const vvTop = vv?.offsetTop ?? 0;
  const layoutH = Math.max(
    document.documentElement?.clientHeight || 0,
    window.innerHeight || 0,
    chatClosedVisible
  );
  const inset = Math.max(0, layoutH - vvH - vvTop);
  const fromBaseline =
    chatClosedVisible > 160
      ? Math.max(0, chatClosedVisible - vvH - vvTop)
      : 0;
  const vkH = virtualKeyboardHeight();
  let cover = Math.max(inset, fromBaseline, cssKeyboardInset(), vkH);

  if (cover >= 120) {
    chatEstimateLift = true;
    return cover;
  }

  // Android sem medição: sobe só com estimativa armada (foco + teclado aberto)
  if (active && chatEstimateLift) {
    const base = Math.max(chatClosedVisible, layoutH, window.innerHeight);
    return Math.min(Math.round(base * 0.45), Math.max(0, base - 140));
  }

  return cover;
}

/** Liga VirtualKeyboard overlays-content (Chrome Android) para geometrychange. */
export function ensureVirtualKeyboardOverlays() {
  try {
    const vk = (
      navigator as Navigator & {
        virtualKeyboard?: { overlaysContent: boolean };
      }
    ).virtualKeyboard;
    if (vk) vk.overlaysContent = true;
  } catch {
    /* ignore */
  }
}

/**
 * Quanto subir o compositor (input + enviar) para ficar colado acima do teclado.
 * Combina layout vs visualViewport e a altura “de tela fechada” (iOS às vezes
 * encolhe innerHeight junto com o visualViewport e o inset fica 0).
 */
export function useChatKeyboardLift(active: boolean): number {
  const [lift, setLift] = useState(0);

  useEffect(() => {
    ensureVirtualKeyboardOverlays();

    function sync() {
      if (!active) {
        disarmChatKeyboardEstimate();
        captureChatKeyboardBaseline();
        setLift(0);
        return;
      }
      if (chatClosedVisible < 160) {
        captureChatKeyboardBaseline();
      }
      setLift(measureChatKeyboardCover(true));
    }

    sync();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", sync);
    vv?.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    const vk = (
      navigator as Navigator & {
        virtualKeyboard?: {
          addEventListener: (type: string, fn: () => void) => void;
          removeEventListener: (type: string, fn: () => void) => void;
        };
      }
    ).virtualKeyboard;
    vk?.addEventListener("geometrychange", sync);

    const pulse = window.setInterval(sync, active ? 50 : 400);

    return () => {
      vv?.removeEventListener("resize", sync);
      vv?.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      vk?.removeEventListener("geometrychange", sync);
      window.clearInterval(pulse);
    };
  }, [active]);

  return lift;
}

/**
 * `bottom` em px para `position:fixed` — sobe o compositor junto com o teclado.
 * Preferimos `bottom` (não `top`): com overlays-content o `top` baseado só em
 * visualBottom deixava input+Enviar grudados no rodapé, atrás do teclado.
 */
export function useChatComposerBottom(active: boolean): number {
  const [bottom, setBottom] = useState(KEYBOARD_FIELD_GAP);

  useLayoutEffect(() => {
    ensureVirtualKeyboardOverlays();

    if (!active) {
      disarmChatKeyboardEstimate();
      setBottom(0);
      return;
    }

    function place() {
      if (chatClosedVisible < 160) captureChatKeyboardBaseline();
      const cover = measureChatKeyboardCover(true);
      setBottom(cover > 0 ? cover + KEYBOARD_FIELD_GAP : 0);
    }

    place();
    // Teclado demora ~100–300ms para abrir no Android — re-medir
    const kick: number[] = [];
    for (const ms of [50, 120, 220, 400, 700]) {
      kick.push(window.setTimeout(place, ms));
    }

    const vv = window.visualViewport;
    vv?.addEventListener("resize", place);
    vv?.addEventListener("scroll", place);
    window.addEventListener("resize", place);
    const vk = (
      navigator as Navigator & {
        virtualKeyboard?: {
          addEventListener: (type: string, fn: () => void) => void;
          removeEventListener: (type: string, fn: () => void) => void;
        };
      }
    ).virtualKeyboard;
    vk?.addEventListener("geometrychange", place);
    const pulse = window.setInterval(place, 50);

    return () => {
      for (const id of kick) window.clearTimeout(id);
      vv?.removeEventListener("resize", place);
      vv?.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      vk?.removeEventListener("geometrychange", place);
      window.clearInterval(pulse);
    };
  }, [active]);

  return bottom;
}

/** @deprecated Prefer useChatComposerBottom — mantido para imports antigos. */
export function useChatComposerTop(
  active: boolean,
  composerHeight: number
): number | null {
  const [top, setTop] = useState<number | null>(null);

  useLayoutEffect(() => {
    if (!active) {
      setTop(null);
      return;
    }

    const h = Math.max(composerHeight, 56);

    function place() {
      if (chatClosedVisible < 160) captureChatKeyboardBaseline();
      const cover = measureChatKeyboardCover(true);
      setTop(Math.max(0, visualBottom() - cover - h - KEYBOARD_FIELD_GAP));
    }

    place();
    const vv = window.visualViewport;
    vv?.addEventListener("resize", place);
    vv?.addEventListener("scroll", place);
    window.addEventListener("resize", place);
    const pulse = window.setInterval(place, 80);

    return () => {
      vv?.removeEventListener("resize", place);
      vv?.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      window.clearInterval(pulse);
    };
  }, [active, composerHeight]);

  return top;
}

function isTextField(el: EventTarget | null): el is HTMLElement {
  if (!(el instanceof HTMLElement)) return false;
  if (el.closest(".chat-composer-dock")) return false;
  const tag = el.tagName;
  if (tag === "TEXTAREA") return true;
  if (tag === "INPUT") {
    const type = (el as HTMLInputElement).type || "text";
    return ![
      "button",
      "submit",
      "reset",
      "checkbox",
      "radio",
      "file",
      "hidden",
      "range",
      "color",
    ].includes(type);
  }
  return el.isContentEditable;
}

function nearestScroller(el: HTMLElement): HTMLElement | null {
  let p: HTMLElement | null = el.parentElement;
  while (p && p !== document.body) {
    const oy = getComputedStyle(p).overflowY;
    if (
      (oy === "auto" || oy === "scroll") &&
      p.scrollHeight > p.clientHeight + 8
    ) {
      return p;
    }
    p = p.parentElement;
  }
  const main = document.querySelector(".app-main-scroll");
  return main instanceof HTMLElement ? main : null;
}

/** Sobe o campo focado para ficar acima do teclado (atividades, bio, etc.). */
export function liftFieldAboveKeyboard(el: HTMLElement) {
  const visibleBottom = visualBottom();
  const rect = el.getBoundingClientRect();
  const overflow = rect.bottom + KEYBOARD_FIELD_GAP - visibleBottom;
  if (overflow <= 4) return;
  const scroller = nearestScroller(el);
  if (scroller) {
    scroller.scrollTop += overflow;
    return;
  }
  window.scrollBy({ top: overflow, left: 0, behavior: "auto" });
}

function applyMainKeyboardPad() {
  const main = document.querySelector(".app-main-scroll");
  if (!(main instanceof HTMLElement)) return;
  const inset = keyboardCoverPx();
  main.style.setProperty(
    "--kb-scroll-pad",
    inset > 80 ? `${inset + KEYBOARD_FIELD_GAP}px` : "0px"
  );
}

/**
 * Enquanto um input/textarea está focado, esconde a barra de baixo,
 * abre espaço no scroll e mantém o campo visível acima do teclado.
 */
export function useKeepFocusedFieldVisible() {
  useEffect(() => {
    const vk = (
      navigator as Navigator & {
        virtualKeyboard?: {
          overlaysContent: boolean;
          addEventListener: (type: string, fn: () => void) => void;
          removeEventListener: (type: string, fn: () => void) => void;
        };
      }
    ).virtualKeyboard;
    if (vk) vk.overlaysContent = true;

    let focused: HTMLElement | null = null;
    const timers: number[] = [];

    function clearTimers() {
      while (timers.length) window.clearTimeout(timers.pop());
    }

    function phoneUi() {
      return (
        window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768
      );
    }

    function place() {
      applyMainKeyboardPad();
      const cover = keyboardCoverPx();
      document.body.classList.toggle(
        "keyboard-open",
        cover > 80 || (Boolean(focused) && phoneUi())
      );
      if (focused && document.contains(focused)) {
        liftFieldAboveKeyboard(focused);
      }
    }

    function onFocusIn(e: FocusEvent) {
      if (!isTextField(e.target)) return;
      focused = e.target;
      if (phoneUi()) document.body.classList.add("keyboard-open");
      clearTimers();
      place();
      for (const ms of [50, 160, 320, 500]) {
        timers.push(window.setTimeout(place, ms));
      }
    }

    function onFocusOut() {
      window.setTimeout(() => {
        if (!isTextField(document.activeElement)) {
          focused = null;
          applyMainKeyboardPad();
          if (keyboardCoverPx() <= 80) {
            document.body.classList.remove("keyboard-open");
          }
        }
      }, 80);
    }

    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    const vv = window.visualViewport;
    vv?.addEventListener("resize", place);
    vv?.addEventListener("scroll", place);
    window.addEventListener("resize", place);
    vk?.addEventListener("geometrychange", place);

    return () => {
      clearTimers();
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      vv?.removeEventListener("resize", place);
      vv?.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
      vk?.removeEventListener("geometrychange", place);
      document.body.classList.remove("keyboard-open");
      const main = document.querySelector(".app-main-scroll");
      if (main instanceof HTMLElement) {
        main.style.removeProperty("--kb-scroll-pad");
      }
    };
  }, []);
}
