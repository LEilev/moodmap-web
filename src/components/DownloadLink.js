"use client";

import { usePathname } from "next/navigation";

// Keep visitors in the article they are reading. A real fragment link also
// works before hydration and keeps the current query string intact.
export default function DownloadLink({ children, ...props }) {
  const path = usePathname();
  const local = path === "/" || path === "/pro" || path === "/about" || path?.startsWith("/learn/");
  return <a href={local ? "#download" : "/#download"} {...props}>{children}</a>;
}
