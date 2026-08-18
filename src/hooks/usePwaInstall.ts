"use client";

import { useCallback, useEffect, useState } from "react";

const INSTALLED_KEY = "infoplay-pwa-installed";
const LATER_KEY = "infoplay-pwa-install-later";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

function isStandaloneDisplay() {
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    nav.standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches ||
    window.matchMedia("(display-mode: fullscreen)").matches ||
    window.matchMedia("(display-mode: minimal-ui)").matches
  );
}

function isPhone() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function isIos() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent);
}

function readInstalledFlag() {
  try {
    return localStorage.getItem(INSTALLED_KEY) === "1";
  } catch {
    return false;
  }
}

function writeInstalledFlag() {
  try {
    localStorage.setItem(INSTALLED_KEY, "1");
  } catch {
    /* ignore */
  }
}

async function relatedAppsInstalled() {
  const nav = navigator as Navigator & {
    getInstalledRelatedApps?: () => Promise<{ platform: string }[]>;
  };
  if (!nav.getInstalledRelatedApps) return false;
  try {
    const apps = await nav.getInstalledRelatedApps();
    return apps.some((a) => a.platform === "webapp" || a.platform === "play");
  } catch {
    return false;
  }
}

export function usePwaInstall() {
  const [ready, setReady] = useState(false);
  const [installed, setInstalled] = useState(true);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null
  );
  const [laterThisSession, setLaterThisSession] = useState(false);
  const [ios, setIos] = useState(false);
  const [phone, setPhone] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const applyInstalled = () => {
      writeInstalledFlag();
      if (!cancelled) setInstalled(true);
    };

    if (isStandaloneDisplay() || readInstalledFlag()) {
      if (isStandaloneDisplay()) writeInstalledFlag();
      setInstalled(true);
    } else {
      setInstalled(false);
    }

    setIos(isIos());
    setPhone(isPhone());
    try {
      setLaterThisSession(sessionStorage.getItem(LATER_KEY) === "1");
    } catch {
      /* ignore */
    }
    setReady(true);

    void relatedAppsInstalled().then((yes) => {
      if (yes && !cancelled) applyInstalled();
    });

    const onBip = (e: Event) => {
      e.preventDefault();
      if (!cancelled) {
        setDeferred(e as BeforeInstallPromptEvent);
        setInstalled(false);
      }
    };
    const onInstalled = () => applyInstalled();
    const mq = window.matchMedia("(display-mode: standalone)");
    const onMq = () => {
      if (mq.matches) applyInstalled();
    };

    window.addEventListener("beforeinstallprompt", onBip);
    window.addEventListener("appinstalled", onInstalled);
    mq.addEventListener("change", onMq);

    return () => {
      cancelled = true;
      window.removeEventListener("beforeinstallprompt", onBip);
      window.removeEventListener("appinstalled", onInstalled);
      mq.removeEventListener("change", onMq);
    };
  }, []);

  const dismissForSession = useCallback(() => {
    try {
      sessionStorage.setItem(LATER_KEY, "1");
    } catch {
      /* ignore */
    }
    setLaterThisSession(true);
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    setDeferred(null);
    if (choice.outcome === "accepted") {
      writeInstalledFlag();
      setInstalled(true);
      return true;
    }
    return false;
  }, [deferred]);

  return {
    shouldShow: ready && phone && !installed && !laterThisSession,
    ios,
    canNativeInstall: Boolean(deferred),
    promptInstall,
    dismissForSession,
  };
}
