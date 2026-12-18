"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import SitePrivacy from "./SitePrivacy";

export default function AppSiteClient() {
  const pathname = usePathname();

  useEffect(() => {
    // Native fragment links can create history entries with null state. The App
    // Router skips those on Back/Forward, leaving the next article on screen.
    // Preserve the route for this document only, without replacing native scroll
    // or focus behavior, adding history entries or relying on Next's private keys.
    const route = window.location.href.split("#")[0];
    const state = window.history.state;
    if (state == null) return;
    const preserveRoute = ({ newURL }) => {
      if (window.history.state == null && newURL === window.location.href && newURL.split("#")[0] === route) {
        window.history.replaceState(state, "");
      }
    };
    window.addEventListener("hashchange", preserveRoute);
    return () => window.removeEventListener("hashchange", preserveRoute);
  }, [pathname]);

  return <SitePrivacy path={pathname} />;
}
