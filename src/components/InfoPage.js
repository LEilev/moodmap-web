import Image from "next/image";
import localFont from "next/font/local";
import { Heart } from "lucide-react";
import IllustrationMotion, { floatClass } from "./IllustrationMotion";
import ui from "./TextHero.module.css";

const sans = localFont({
  src: "../app/home-assets/dm-sans-latin-wght-normal.woff2",
  weight: "100 1000", display: "swap",
});
const accent = localFont({
  src: "../app/home-assets/instrument-serif-latin-400-italic.woff2",
  style: "italic", weight: "400", display: "swap", variable: "--info-serif",
});

export { ui };

function Calendar() {
  return (
    <div className={ui.calendar}>
      <svg viewBox="0 0 360 300" fill="none">
        <rect x="77" y="62" width="206" height="194" rx="21" fill="#debca0" />
        <rect x="77" y="54" width="206" height="194" rx="21" fill="#fffdf3" />
        <path d="M77 98V75q0-21 21-21h164q21 0 21 21v23Z" fill="#e9866a"/>
        <path d="M88 82v-6q0-10 11-10h8" stroke="#f9b29b" strokeWidth="5" />
        {[120, 240].map(x => (
          <g key={x}>
            <circle cx={x} cy="73" r="7" fill="#17272c" />
            <rect x={x-6} y="37" width="12" height="39" rx="6" fill="#fffdf3" />
          </g>
        ))}
        <circle cx="276" cy="232" r="32" fill="#b5d5ab" />
        <path d="m262 231 10 11 19-22" strokeWidth="6" />
        <path d="M59 91 45 81m27-6-6-15m226-4 5-14m10 31 15-8" stroke="#955039" strokeWidth="3.1" />
      </svg>
      <Image src="/home/little-closer.webp" alt="" width={1000} height={1000} priority unoptimized />
    </div>
  );
}

function Letter() {
  return (
    <svg className={ui.letter} viewBox="0 0 360 300" fill="none">
      <path d="M68 133q0-8 9-15l89-68q14-11 28 0l89 68q9 7 9 15v105q0 16-16 16H84q-16 0-16-16Z" fill="#ce664e" />
      <rect x="93" y="69" width="174" height="155" rx="15" fill="#fffcf0" />
      <path d="M140 126q8-14 17 0m46 0q9-14 17 0m-56 10q16 17 32 0" />
      <path d="M138 138h11m62 0h11" stroke="#e6a58b" strokeWidth="6" />
      <path d="M68 128 180 197l112-69v110q0 16-16 16H84q-16 0-16-16Z" fill="#f2a68a"/>
      <path d="M73 249 164 182q16-12 32 0l91 67q-4 5-11 5H84q-7 0-11-5Z" fill="#e9866a" />
      <path d="M180 214C171 208 152 194 152 181c0-15 19-21 28-7 10-14 28-8 28 7 0 13-18 27-28 33Z" fill="#fff6db" />
      <path d="m100 45-6-14m-9 28L71 52m202 8 9-17m6 32 16-7" stroke="#a03e27" strokeWidth="3.5"/>
    </svg>
  );
}

export function InfoPage({ support = false, label, title, intro, children }) {
  return (
    <main className={[ui.page, sans.className, accent.variable, support ? ui.support : ui.about].join(" ")}
      data-mm-context={support ? "/support" : "/about"}>
      <div className={ui.container}>
        <header className={ui.hero}>
          <div className={ui.copy}>
            <p className={ui.label}><Heart size={16} fill="currentColor" aria-hidden="true" />{label}</p>
            <h1>{title}</h1>
            {intro}
          </div>
          <IllustrationMotion className={ui.frame}>
            <div className={ui.art} aria-hidden="true">
              <div className={floatClass}>{support ? <Letter /> : <Calendar />}</div>
              <svg className={ui.sparkles} viewBox="0 0 360 300" fill="none">
                <path d="M42 156q0 15 13 16-13 1-13 16 0-15-13-16 13-1 13-16ZM313 112q0 11 10 12-10 1-10 12 0-11-10-12 10-1 10-12Z"/>
                <path d="m61 251-12 7m23 3-5 11M310 175l13 4"/>
              </svg>
            </div>
          </IllustrationMotion>
        </header>
        {children}
      </div>
    </main>
  );
}

export function Topic({ id, icon: Icon, title, children }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className={ui.topic}><span><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span>{title}</h2>
      {children}
    </section>
  );
}
