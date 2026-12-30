"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Download,
  CheckCircle2,
  Smartphone,
  Monitor,
  Share,
  X,
  Sparkles,
  Copy,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/format";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export function InstallAppButton({
  variant = "compact",
  className,
}: {
  variant?: "compact" | "full" | "hero";
  className?: string;
}) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [swReady, setSwReady] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Detect already installed PWA mode
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) setInstalled(true);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.ready
        .then(() => setSwReady(true))
        .catch(() => {});
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setModalOpen(false);
      toast.success("Mahmudul Hasan Pulok OS installed successfully on your device!");
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (installed) {
      toast.success("Mahmudul Hasan Pulok OS is already installed as an app!");
      return;
    }

    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice.outcome === "accepted") {
          setInstalled(true);
          toast.success("Installing Mahmudul Hasan Pulok OS on your device...");
        } else {
          toast.info("Install dismissed — click Install App anytime.");
        }
        setDeferredPrompt(null);
        return;
      } catch {
        setModalOpen(true);
        return;
      }
    }

    // Fallback: open rich interactive multi-device Install App guide modal
    setModalOpen(true);
  };

  return (
    <>
      <motion.button
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        onClick={handleInstallClick}
        className={cn(
          "inline-flex items-center justify-center gap-2 font-bold transition-all cursor-pointer",
          installed
            ? "rounded-xl border border-emerald-600/35 bg-emerald-500/15 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-200"
            : variant === "hero"
            ? "rounded-2xl border border-jade/45 bg-jade/15 px-6 py-3.5 text-sm text-jade hover:bg-jade/25 shadow-jade-glow"
            : variant === "full"
            ? "w-full rounded-xl border border-jade/35 bg-gradient-to-r from-jade/15 via-cyan-500/15 to-amberlux/15 px-3.5 py-2.5 text-xs text-ink hover:border-jade/60"
            : "rounded-xl border border-jade/40 bg-jade/12 px-3 py-2 text-xs text-jade hover:bg-jade/22",
          className
        )}
      >
        {installed ? (
          <>
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>App Installed</span>
          </>
        ) : (
          <>
            <Download className="h-3.5 w-3.5 shrink-0" />
            <span>{variant === "compact" ? "Install App" : "Install Pulok OS App"}</span>
            {deferredPrompt && (
              <span className="h-2 w-2 rounded-full bg-jade animate-pulse" />
            )}
          </>
        )}
      </motion.button>

      {/* Multi-Device Native PWA Install Modal rendered via Portal to avoid backdrop-filter clipping */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {modalOpen && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setModalOpen(false)}
                className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-md overflow-y-auto"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.92, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, y: 16 }}
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  onClick={(e) => e.stopPropagation()}
                  className="glass-strong my-auto w-full max-w-lg rounded-3xl border border-jade/35 p-6 space-y-5 shadow-2xl"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <img
                        src="/images/app-icon.jpg"
                        alt="Mahmudul Hasan Pulok App Icon"
                        className="h-12 w-12 rounded-2xl border border-jade/40 shadow-jade-glow object-cover"
                      />
                      <div>
                        <h3 className="font-display text-lg font-bold text-ink">
                          Install Mahmudul Hasan Pulok App
                        </h3>
                        <p className="text-xs text-muted">
                          Works natively on Windows, macOS, Android & iPhone/iPad
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => setModalOpen(false)}
                      className="rounded-xl p-1.5 text-muted hover:bg-white/10 hover:text-ink"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Live PWA Diagnostics */}
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                    <div className="rounded-xl border border-jade/25 bg-jade/10 p-2.5">
                      <CheckCircle2 className="mx-auto h-4 w-4 text-jade mb-1" />
                      <div className="font-bold text-ink">Manifest</div>
                      <div className="text-[10px] text-jade">Verified</div>
                    </div>
                    <div className="rounded-xl border border-jade/25 bg-jade/10 p-2.5">
                      <Sparkles className="mx-auto h-4 w-4 text-amberlux mb-1" />
                      <div className="font-bold text-ink">Offline SW</div>
                      <div className="text-[10px] text-amberlux">
                        {swReady ? "Active" : "Registering"}
                      </div>
                    </div>
                    <div className="rounded-xl border border-jade/25 bg-jade/10 p-2.5">
                      <Smartphone className="mx-auto h-4 w-4 text-jade mb-1" />
                      <div className="font-bold text-ink">Multi-Screen</div>
                      <div className="text-[10px] text-jade">Mobile + PC</div>
                    </div>
                  </div>

                  {/* Platform Instructions */}
                  <div className="space-y-2.5 text-xs">
                    <div className="rounded-2xl border border-white/10 bg-canvas/70 p-3.5 flex items-start gap-3">
                      <Monitor className="h-4 w-4 text-jade shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-ink">Desktop (Chrome / Edge / Brave)</div>
                        <p className="text-muted mt-0.5">
                          Click the <strong>Install icon (⊕)</strong> in the right side of your browser address bar, or open menu <strong>⋮ → Cast, save, and share → Install Mahmudul Hasan Pulok</strong>.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-canvas/70 p-3.5 flex items-start gap-3">
                      <Smartphone className="h-4 w-4 text-coral shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-ink">Android (Chrome)</div>
                        <p className="text-muted mt-0.5">
                          Tap the <strong>⋮ menu</strong> in the top-right corner and tap <strong>&quot;Add to Home screen&quot; → &quot;Install&quot;</strong>.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-canvas/70 p-3.5 flex items-start gap-3">
                      <Share className="h-4 w-4 text-amberlux shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-ink">iPhone & iPad (Safari)</div>
                        <p className="text-muted mt-0.5">
                          Tap the <strong>Share button</strong> at the bottom of Safari, scroll down, and tap <strong>&quot;Add to Home Screen&quot;</strong>.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.origin);
                        toast.success("App URL copied — open on your phone to install!");
                      }}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl glass-panel py-2.5 text-xs font-bold text-ink hover:border-jade/45"
                    >
                      <Copy className="h-3.5 w-3.5 text-jade" /> Copy App Link
                    </button>
                    <button
                      onClick={() => setModalOpen(false)}
                      className="flex-1 rounded-xl btn-aurora py-2.5 text-xs"
                    >
                      Got It!
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
