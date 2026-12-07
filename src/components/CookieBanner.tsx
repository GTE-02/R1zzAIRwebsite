"use client";

import React, { useState, useSyncExternalStore } from "react";
import { Cookie } from "lucide-react";

const emptySubscribe = () => () => {};

export function CookieBanner() {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [dismissed, setDismissed] = useState(false);

  const hasConsent =
    isClient && Boolean(window.localStorage.getItem("r1zzair_cookie_consent"));

  function dismiss(choice: "accepted" | "preferences") {
    window.localStorage.setItem("r1zzair_cookie_consent", choice);
    setDismissed(true);
  }

  if (!isClient || hasConsent || dismissed) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/98 px-4 py-4 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md sm:px-8">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F4EFFA] text-[#2B0A59]">
            <Cookie className="h-4 w-4" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900">
              We use cookies
            </div>
            <p className="text-xs leading-relaxed text-slate-600">
              R1zz Air uses cookies to improve your experience, personalize
              offers and analyze traffic. By continuing to browse, you agree to
              our Cookie Policy.
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3 self-end sm:self-center">
          <button
            type="button"
            onClick={() => dismiss("preferences")}
            className="rounded-lg border border-[#2B0A59] bg-white px-5 py-2 text-xs font-bold text-[#2B0A59] transition hover:bg-purple-50"
          >
            Preferences
          </button>
          <button
            type="button"
            onClick={() => dismiss("accepted")}
            className="rounded-lg bg-[#2B0A59] px-6 py-2 text-xs font-bold text-white transition hover:bg-[#3A1173]"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
