"use client";

import { useLayoutEffect, useRef } from "react";

export default function DayOneDisclosure({ children, className }) {
  const disclosure = useRef(null);

  useLayoutEffect(() => {
    // Browsers open the parent <details> on a native #moves jump. Next Link
    // uses pushState instead, so open it before the router scrolls to the ID.
    if (window.location.hash === "#moves") disclosure.current.open = true;
  }, []);

  return <details ref={disclosure} className={className}>{children}</details>;
}
