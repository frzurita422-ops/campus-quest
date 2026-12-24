"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    // Register Service Worker so Android Chrome enables native WebAPK install!
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // ignore SW registration errors in private mode
      });
    }

    if (
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone
    ) {
      setIsInstalled(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setShowHelp(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setIsInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      setShowHelp(true);
    }
  };

  if (isInstalled) {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-700/30 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-800">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Installed
      </span>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        className="inline-flex items-center gap-1.5 rounded-md border border-[var(--accent-green)] bg-[var(--surface-teal)] px-3 py-1.5 text-xs font-bold text-[var(--accent-green)] shadow-xs hover:bg-[var(--accent-green)] hover:text-white transition"
      >
        <Smartphone className="h-3.5 w-3.5" />
        <span>Install App</span>
      </button>

      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-[var(--border-strong)] bg-[var(--surface-paper)] p-5 text-[var(--ink-primary)] shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-serif text-lg font-bold">
                <Smartphone className="h-5 w-5 text-[var(--accent-green)]" />
                Install Campus Quest on Your Device
              </div>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2.5 text-xs sm:text-sm text-[var(--ink-secondary)]">
              <p>
                <strong>Android (Chrome):</strong> Tap the <strong>⋮ menu</strong> in the top-right corner of Chrome → tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>).
              </p>
              <p>
                <strong>iPad / iPhone (Safari):</strong> Tap the <strong>Share</strong> icon → scroll down and tap <strong>Add to Home Screen</strong>.
              </p>
              <p className="rounded bg-[var(--surface-paper-warm)] p-2.5 text-xs">
                Once installed, Campus Quest gets its own compass icon on your home screen, opens full-screen without browser bars, and keeps your 100-day progress saved offline!
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
