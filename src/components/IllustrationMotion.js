import { Pause, Play } from "lucide-react";
import motion from "./IllustrationMotion.module.css";

export const floatClass = motion.float;

// Keep the artwork and the control in the same frame. The checkbox also
// works before hydration, and a paused animation keeps its current position.
export default function IllustrationMotion({ className, children }) {
  return (
    <div className={motion.frame + " " + className}>
      {children}
      <label className={motion.toggle}>
        <input type="checkbox" className="sr-only" aria-label="Pause illustration animation" />
        <Pause size={14} fill="currentColor" aria-hidden="true" />
        <Play size={14} fill="currentColor" aria-hidden="true" />
      </label>
    </div>
  );
}
