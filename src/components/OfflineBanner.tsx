"use client";

import React, { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

export function OfflineBanner() {
  const [isOffline, setIsOffline] = useState(false);

  useEffect(() => {
    setIsOffline(!navigator.onLine);

    const onOffline = () => setIsOffline(true);
    const onOnline = () => setIsOffline(false);

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div
      role="alert"
      className="w-full px-4 py-2.5 text-sm font-medium flex items-center justify-center gap-2 border-b-[1.5px] border-[var(--border-strong)]"
      style={{
        backgroundColor: "var(--color-error-bg)",
        color: "var(--color-error-text)",
      }}
    >
      <WifiOff className="w-4 h-4 shrink-0" aria-hidden="true" />
      <span>You appear to be offline. Changes will not save until you reconnect.</span>
    </div>
  );
}
