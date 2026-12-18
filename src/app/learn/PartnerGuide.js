import Image from "next/image";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import GuideArticle, { GuideFAQ, GuideRelated, GuideSection, GuideStoreLinks } from "../../components/GuideArticle";
import IllustrationMotion, { floatClass } from "../../components/IllustrationMotion";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "../seo";
import GuideOpening, { featureClass } from "./GuideOpening";
import styles from "./PartnerGuide.module.css";

export function guideMetadata({ title, description, path }) {
  const data = pageMetadata({ title, description, path });
  return { ...data, openGraph: { ...data.openGraph, type: "article" } };
}

function HeartMark({ transform }) {
  return <path transform={transform} d="M0 13C-5 9-20 0-15-10c3-6 11-5 15 2 5-8 14-8 16-1 3 8-7 16-16 22Z" stroke="none" fill="#d5533a" />;
}

function Phone({ transform, color, smile }) {
  return (
    <g transform={transform}>
      <rect x="-46" y="-76" width="92" height="152" rx="17" fill={color} />
      <rect x="-39" y="-69" width="78" height="138" rx="12" fill="#fffaf0" strokeWidth="2.7" />
      <path d="M-14-61h28M-9 60H9" />
      <g transform="translate(0 -4)">
        <circle r="30" fill={color} stroke="none" />
        <path d="M-20-2q4-7 9 0M10-2q4-7 9 0" />
        <path d={smile ? "M-8 6q7 12 16 0" : "M-8 7q9 8 16-1"} />
        <path d="M-23 5h5" stroke="#ca624e" />
        <path d="M18 5h5" stroke="#ca624e" />
      </g>
      <path d="M-22 37h44m-36 9h28" strokeWidth="3" stroke="#a4aaa0" />
    </g>
  );
}

function GuidePicture({ art }) {
  if (art === "pms" || art === "ovulation") {
    return <Image className={floatClass} src={`/premium/${art}.webp`} width={960} height={640} alt="" unoptimized />;
  }
  return (
    <svg viewBox="0 0 360 240" className={floatClass} fill="none" stroke="#17272c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
      <g stroke="#b7412a" strokeWidth="3">
        <path d="M42 100q0 14 11 15-11 1-11 15-1-14-12-15 11-1 12-15ZM309 150q0 11 10 12-10 1-10 12-1-11-10-12 9-1 10-12Z"/>
        <path d="M80 60 69 50m23 1-5-13m184 16 10-14m-2 21 14-6M82 192l-10 6m19 1-5 10"/>
      </g>
      {art === "choice" ? (
        <g transform="translate(180 128) rotate(-8)">
          <rect x="-80" y="-66" width="160" height="136" rx="16" fill="#fffaf1" />
          <path d="M-80-32v-19q0-15 15-15H65q15 0 15 15v19Z" fill="#e68669"/>
          <path d="M-46-77v23M46-77v23" strokeWidth="8"/>
          {[-48,-16,16,48].map(x => <g key={x}>{[-8,19,46].map(y => <circle key={y} cx={x} cy={y} r="6" fill="#afbbae" stroke="none"/>)}</g>)}
          <HeartMark transform="translate(-16 19) scale(.94)" />
          <circle cx="72" cy="53" r="32" fill="#c1dbba" />
          <path d="m58 52 10 11 19-24" strokeWidth="6" />
        </g>
      ) : art === "solo" ? (
        <>
          <Phone transform="translate(151 127) rotate(-10) scale(1.12)" color="#f1a185" smile />
          <path d="M215 40h32q27 0 27 27v12q0 25-27 25h-24l-21 12 2-15q-18-4-18-25v-9q0-27 29-27Z" fill="#fff9eb"/>
          <HeartMark transform="translate(231 73) rotate(8) scale(1.28)" />
        </>
      ) : (
        <>
          <Phone transform="translate(124 137) rotate(-10)" color="#f1a185" smile />
          <Phone transform="translate(236 137) rotate(10)" color="#c1dbbd" />
          <HeartMark transform="translate(180 40) rotate(-4) scale(1.3)" />
        </>
      )}
    </svg>
  );
}

export function Comparison({ headers, rows }) {
  return (
    <table className={styles.table}>
      <thead><tr>{headers.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
      <tbody>{rows.map(([heading, ...values]) => (
        <tr key={heading}>
          <th scope="row">{heading}</th>
          {values.map((value, index) => (
            <td key={headers[index + 1]}>
              <span aria-hidden="true">{headers[index + 1]}</span>
              {value}
            </td>
          ))}
        </tr>
      ))}</tbody>
    </table>
  );
}

function Example({ example }) {
  if (!example.choices) return (
    <div className={styles.example}>
      <p className={styles.prompt}>{example.label}</p>
      <p className={styles.quote}>{example.title}</p>
      <p>{example.body}</p>
    </div>
  );
  return (
    <fieldset className={styles.example} data-guide-choice="">
      <legend className="sr-only">{example.label}</legend>
      <p className={styles.prompt} aria-hidden="true">{example.label}</p>
      <div className={styles.options}>
        {example.choices.map(({ id, label }, index) => (
          <label key={id}>
            <input className="sr-only" type="radio" name="setup" value={id} defaultChecked={!index} />{label}
          </label>
        ))}
      </div>
      <div className={styles.answers} aria-live="polite" aria-atomic="true">
        {example.choices.map(({ id, title, body }) => (
          <div key={id}><p className={styles.quote}>{title}</p><p>{body}</p></div>
        ))}
      </div>
    </fieldset>
  );
}

export function PartnerGuide({ guide }) {
  const { title, path, description, sections, heading, label, lead, readingTime, action, art, example, faq, sources, related } = guide;
  const schemas = [
    { ...articleJsonLd({ path, headline: title, description }), citation: sources.map(({ title, url }) => ({ "@type": "CreativeWork", name: title, url })) },
    breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/learn" }, { name: title, href: path }]),
    faqJsonLd(faq),
  ];
  const contents = [
    ...sections.map(({ id, label }) => ({ href: "#" + id, label })),
    { href: "#questions", label: "Common questions" },
    { href: "#sources", label: "Sources" },
  ];
  return (
    <>
      {schemas.map(item => (
        <script key={item["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(item).replace(/</g, "\\u003c") }} />
      ))}
      <GuideArticle path={path} title={title} pageClassName={featureClass + " " + styles.guide} enhancedContents contents={contents}
        opening={
          <GuideOpening path={path} label={label} readingTime={readingTime} heading={<>{heading[0]}{" "}<em>{heading[1]}</em></>}
            lead={lead} actions={<a href={contents[0].href}>{action} <ArrowDown size={17} aria-hidden="true" /></a>}>
            <div className={styles.visual} data-art={art}>
              <IllustrationMotion className={styles.frame}>
                <div className={styles.picture} aria-hidden="true"><GuidePicture art={art}/></div>
              </IllustrationMotion>
              <Example example={example} />
            </div>
          </GuideOpening>
        }>
        {sections.map(({ id, title, body }) => <GuideSection key={id} id={id} title={title}>{body}</GuideSection>)}
        <GuideFAQ items={faq} />
        <GuideSection id="sources" title="Sources">
          <ol className={styles.sources}>{sources.map(({ title, url }, index) => (
            <li key={url} id={`source-${index + 1}`}><a href={url}>{title} <ArrowUpRight size={15} aria-hidden="true" /></a></li>
          ))}</ol>
        </GuideSection>
        <GuideStoreLinks path={path} title="Get one practical Move every day." />
        <GuideRelated items={related} />
      </GuideArticle>
    </>
  );
}
