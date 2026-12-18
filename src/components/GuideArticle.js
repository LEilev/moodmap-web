import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { PRODUCT } from "../lib/product";
import styles from "./GuideArticle.module.css";
import GuideContentsTracker from "./GuideContentsTracker";

export { styles as guideStyles };

export default function GuideArticle({ path, title, opening, contents, children, pageClassName }) {
  return (
    <main className={[styles.page, pageClassName].filter(Boolean).join(" ")} data-mm-context={path}>
      <article className={styles.article}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <ol><li><Link href="/">MoodMap</Link></li><li><Link href="/learn">Guides</Link></li><li aria-current="page">{title}</li></ol>
        </nav>
        {opening}
        <div className={styles.readingLayout}>
          <nav className={styles.contents} aria-label="On this page" data-guide-progress="true">
            <p>In this guide</p>
            <ul>{contents.map(({ href, label }, index) => <li key={href}><a href={href}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{label}</a></li>)}</ul>
            <Link className={styles.allGuides} href="/learn">All guides <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </nav>
          <GuideContentsTracker />
          <div className={styles.content} data-guide-body="true">{children}</div>
        </div>
      </article>
    </main>
  );
}

export function GuideSection({ id, title, children }) {
  return <section id={id} className={styles.section}><h2>{title}</h2>{children}</section>;
}

export function GuideStoreLinks({ path, compact = false, placement = "guide-end", title = "Get your daily read in MoodMap", subscriptionNote = "Free to download. Optional Premium subscription." }) {
  return (
    <div id={placement === "guide-end" ? "download" : undefined} className={compact ? undefined : styles.download} data-mm-placement={placement} data-mm-context={path}>
      {!compact && <><span className={styles.downloadLabel}>A little more understanding. Every day.</span>
      <p className={styles.downloadTitle}>{title}</p></>}
      <div className={styles.storeLinks}>
        <a href={PRODUCT.appStoreUrl} aria-label="Download MoodMap on the App Store"><FaApple aria-hidden="true" /><span>App Store</span></a>
        <a href={PRODUCT.playStoreUrl} aria-label="Get MoodMap on Google Play"><FaGooglePlay aria-hidden="true" /><span>Google Play</span></a>
      </div>
      <p className={styles.finePrint}>{subscriptionNote}</p>
    </div>
  );
}

export function GuideFAQ({ items }) {
  return (
    <GuideSection id="questions" title="Common questions">
      <div className={styles.faq}>
        {items.map(({ q, a }) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </GuideSection>
  );
}

export function GuideRelated({ items }) {
  return <nav className={styles.related} aria-label="Related guides"><h2>Keep exploring</h2><ul>{items.map(({ href, label }) => <li key={href}><Link href={href}>{label}<span aria-hidden="true"> →</span></Link></li>)}</ul></nav>;
}
