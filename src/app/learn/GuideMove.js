import Link from "next/link";
import { ArrowRight, ChevronDown, Eye, Heart } from "lucide-react";
import ui from "./GuideMove.module.css";

export default function GuideMove({ move, when, whyLabel = "Read the WHY", href, linkText }) {
  const { lane, title, action, why, practice } = move;
  const Icon = lane === "BOND" ? Heart : Eye;

  return (
    <figure className={ui.card} data-guide-move={lane}>
      <figcaption>
        <span className={ui.lane}><Icon size={17} aria-hidden="true" />{lane}</span>
        <span>MoodMap Command Deck</span>
        <span className={ui.when}>{when} · Example</span>
      </figcaption>
      <h3>{title}</h3>
      <p className={ui.action}>{action}</p>
      {practice && (
        <details>
          <summary>What could I say? <ChevronDown aria-hidden="true" size={18} /></summary>
          <div className={ui.dialogue}>
            {practice.map(line => <p key={line}>{line}</p>)}
          </div>
        </details>
      )}
      <details>
        <summary>{whyLabel} <ChevronDown aria-hidden="true" size={18} /></summary>
        <p className={ui.why}>{why}</p>
      </details>
      <Link href={href} data-mm-placement="guide-preview" className={ui.link}>
        {linkText} <ArrowRight size={17} aria-hidden="true" />
      </Link>
    </figure>
  );
}
