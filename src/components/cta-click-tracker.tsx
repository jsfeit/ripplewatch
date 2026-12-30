"use client";

import { useEffect } from "react";
import { trackEvent } from "@/lib/analytics";

// Records clicks that move someone toward signing up or connecting, so Vercel Analytics, and Google
// Analytics for visitors who accept cookies, show where visitors go after a page. One listener instead of an onClick on every button.
const PATHS = ["/onboarding", "/signup", "/login", "/connect", "/pricing"];
const HOSTS = ["claude.ai", "chatgpt.com", "cursor.com"];

export function CtaClickTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      // The signed-in app isn't part of the visitor funnel.
      if (!link || window.location.pathname.startsWith("/app")) return;
      const url = new URL((link as HTMLAnchorElement).href, window.location.href);
      const internal = url.origin === window.location.origin;
      const path = PATHS.find((p) => url.pathname === p || url.pathname.startsWith(`${p}/`));
      const to = internal ? (path ? url.pathname : null) : HOSTS.find((h) => url.hostname === h);
      if (to) trackEvent("cta_click", { to, from: window.location.pathname });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
