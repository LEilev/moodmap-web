"use client";

import { useEffect } from "react";

// Progressive enhancement: the server-rendered links work without JavaScript.
export default function GuideContentsTracker() {
  useEffect(() => {
    const nav = document.querySelector('[data-guide-progress="true"]');
    if (!nav) return;
    const entries = Array.from(nav.querySelectorAll('a[href^="#"]')).map((link) => ({
      link, section: document.getElementById(link.getAttribute("href").slice(1)),
    })).filter(({ section }) => section);
    let frame = 0;
    const update = () => {
      frame = 0;
      const offset = (document.querySelector(".mm-site-header")?.getBoundingClientRect().height || 80) + 24;
      const current = entries.reduce((active, entry) => entry.section.getBoundingClientRect().top <= offset ? entry : active, entries[0]);
      for (const entry of entries) {
        if (entry === current) entry.link.setAttribute("aria-current", "location");
        else entry.link.removeAttribute("aria-current");
      }
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
      if (frame) window.cancelAnimationFrame(frame);
      for (const { link } of entries) link.removeAttribute("aria-current");
    };
  }, []);
  return null;
}
