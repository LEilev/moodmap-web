"use client";

import { useEffect } from "react";
import { trackWebEvent } from "../../../lib/site-analytics.mjs";
import { PRIVACY_CHANGE_EVENT, hasConsent } from "../../../lib/site-consent.mjs";

// The days themselves are native radio buttons. These shortcut links can
// additionally select a day or open its chart without mounting the whole demo.
export function DemoLink({ day, chart = false, className, children }) {
  function showExample() {
    const picker = document.getElementById("three-days");
    const radio = picker.querySelector(day ? `input[value="${day - 26}"]` : "input:checked");
    if (!radio) return;
    if (day) radio.checked = true;
    if (chart) document.getElementById(radio.getAttribute("aria-controls")).querySelector("details").open = true;
  }
  return <a className={className} href={day === 26 ? "#day-26" : "#three-days"} onClick={showExample}>{children}</a>;
}

export function SectionViews() {
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const seen = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting || seen.has(target)) continue;
        if (trackWebEvent("guide_section_view", { section: target.dataset.guideMilestone })) {
          seen.add(target);
          observer.unobserve(target);
        }
      }
    });
    function sync() {
      observer.disconnect();
      if (hasConsent(window, "analytics")) {
        for (const target of document.querySelectorAll("[data-guide-milestone]")) {
          if (!seen.has(target)) observer.observe(target);
        }
      }
    }
    sync();
    window.addEventListener(PRIVACY_CHANGE_EVENT, sync);
    return () => {
      observer.disconnect();
      window.removeEventListener(PRIVACY_CHANGE_EVENT, sync);
    };
  }, []);
  return null;
}
