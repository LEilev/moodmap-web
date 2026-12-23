import Link from "next/link";
import localFont from "next/font/local";
import { Heart } from "lucide-react";
import { CONTENT_UPDATES, displayDate } from "../../lib/product";
import feature from "./FeatureGuide.module.css";

const sans = localFont({
  src: "../home-assets/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000", display: "swap",
});
const italic = localFont({
  src: "../home-assets/instrument-serif-latin-400-italic.woff2",
  style: "italic", weight: "400", display: "swap", variable: "--guide-serif",
});

export const featureClass = [feature.page, sans.className, italic.variable].join(" ");

export default function GuideOpening({ id, path, readingTime, label, heading, lead, actions, children }) {
  const date = CONTENT_UPDATES[path];
  return (
    <header className={feature.hero} id={id}>
      <div className={feature.copy}>
        {label && <p className={feature.label}><Heart size={16} aria-hidden="true" fill="currentColor" />{label}</p>}
        <h1>{heading}</h1>
        {lead && <p className={feature.lead}>{lead}</p>}
        {actions && <div className={feature.actions}>{actions}</div>}
      </div>
      {children}
      <p className={feature.byline}>
        <Link href="/about#editorial">MoodMap editorial</Link>
        <time dateTime={date}>{displayDate(date)}</time>
        <span>{readingTime}</span>
      </p>
    </header>
  );
}
