"use client";

import { Fragment, useState } from "react";

export default function PmsChoice({ art, initial, icon, children }) {
  const [play, setPlay] = useState(0);

  // Replay just the drawing, even on a second tap. The native radio keeps
  // focus and controls the advice and note independently of JavaScript.
  return (
    <label data-play={play > 0 ? "" : undefined}>
      <input type="radio" name="pms-situation" value={art} defaultChecked={initial}
        aria-controls={`pms-scene-${art}`} onClick={() => setPlay(n => n + 1)} />
      <Fragment key={play}>{icon}</Fragment>
      {children}
    </label>
  );
}
