"use client";

import { useLayoutEffect, useRef } from "react";
import ui from "./Premium.module.css";

export default function PhasePickerControls({ children }) {
  const picker = useRef(null);

  useLayoutEffect(() => {
    // A fragment identifies one of the existing native radios. Leave the
    // selection alone for other anchors such as #compare and #download.
    const selectLinkedPhase = () => {
      const id = window.location.hash.slice(1);
      const radio = picker.current.elements.namedItem(id);
      if (radio?.type === "radio" && radio.id === id) radio.checked = true;
    };

    selectLinkedPhase();
    window.addEventListener("hashchange", selectLinkedPhase);
    return () => window.removeEventListener("hashchange", selectLinkedPhase);
  }, []);

  return (
    <fieldset className={ui.picker} data-phase-picker="" ref={picker}>
      <legend className="sr-only">Choose an example from the cycle</legend>
      {children}
    </fieldset>
  );
}
