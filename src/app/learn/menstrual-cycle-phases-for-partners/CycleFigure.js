import Image from "next/image";
import { FIGURES, COCKTAIL_DATA } from "./figureData";
import SourceNumbers from "./SourceNumbers";
import science from "./CycleScience.module.css";

const HORMONES = ["Estradiol", "Progesterone", "LH"];
const WINDOWS = [
  { id: "menstruation", title: "Menstruation", signal: "Low estradiol and progesterone · Bleeding begins", tone: "rose", exampleDays: "1–5" },
  { id: "follicular", title: "Follicular", signal: "Estradiol rises · Follicle develops", tone: "green", exampleDays: "6–12" },
  { id: "ovulation", title: "Ovulation", signal: "LH surge · Egg release", tone: "amber", exampleDays: "13–15" },
  { id: "post-ovulation", title: "Post-Ovulation", signal: "Estradiol falls from peak · Progesterone rises", tone: "blue", exampleDays: "16–18" },
  { id: "luteal", title: "Luteal", signal: "High progesterone · Secondary estradiol rise", tone: "violet", exampleDays: "19–23" },
  { id: "pms", title: "PMS", signal: "Hormonal decline · Possible symptoms", tone: "pms", exampleDays: "24–28" },
];

export function ExampleTimeline() {
  return (
    <dl className={science.timeline}>
      {WINDOWS.map(({ id, title, tone, exampleDays }) => (
        <div key={id} data-tone={tone}>
          <dt>Days {exampleDays}</dt>
          <dd><a href={`#window-${id}`}>{title}</a></dd>
        </div>
      ))}
    </dl>
  );
}

function WindowNavigation() {
  return (
    <div className={science.figureBody}>
      <p className={science.kicker}>Cycle windows</p>
      <h3 className={science.figureHeading}>Six windows. Six biological signals.</h3>
      <nav aria-label="Jump to a cycle window" className={science.windowGrid}>
        {WINDOWS.map(({ id, title, signal, tone }, index) => (
          <a key={id} href={`#window-${id}`} className={science.windowCard} data-tone={tone}>
            <span className={science.windowNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
            <span><strong>{title}</strong><span className={science.windowSignal}>{signal}</span></span>
            <span className={science.windowArrow} aria-hidden="true">↓</span>
          </a>
        ))}
      </nav>
    </div>
  );
}

function HormoneData() {
  return (
    <>
      <details className={science.dataDetails}>
        <summary>Explore seven hormone profiles and study ranges</summary>
        <div className={science.cocktailCards} aria-label="Measured subphase medians">
          <div className={science.mobileFigureTitle}>
            <p className={science.kicker}>The hormonal cocktail · Measured serum medians</p>
            <h4 className={science.figureHeading}>Same hormones. Seven different profiles.</h4>
          </div>
          {COCKTAIL_DATA.map(({ phase, description, n, values }) => (
            <div className={science.cocktailCard} key={phase}>
              <strong>{phase}</strong>
              <span className={science.cardNote}>{description}</span>
              <dl>{HORMONES.map((name, index) => (
                <div key={name}><dt>{name}</dt><dd>{values[index]}</dd></div>
              ))}</dl>
              <span className={science.cardNote}>{n}</span>
            </div>
          ))}
        </div>
        <div className={science.dataScroll} role="region" aria-label="Measured hormone medians and 5th–95th percentiles" tabIndex={0}>
          <table className={science.dataTable}>
            <thead><tr><th scope="col">Study bin</th><th scope="col">Estradiol (pmol/L)</th><th scope="col">Progesterone (nmol/L)</th><th scope="col">LH (IU/L)</th></tr></thead>
            <tbody>
              {COCKTAIL_DATA.map(({ phase, n, values, ranges }) => (
                <tr key={phase}>
                  <th scope="row">{phase}<small>{n}</small></th>
                  {values.map((value, index) => <td key={HORMONES[index]}>{value.split(" ")[0]}<small>{ranges[index]}</small></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Median (5th–95th percentile) of the study distribution. Not a universal clinical reference interval; assay-specific. Source: <a href="#ref-3">Anckaert et al. (2021), Table 1</a>.</p>
      </details>
    </>
  );
}

// A readable HTML rendering of each dense diagram on narrow screens. The
// original SVG is still available via a full-size link. No page overflow.
function MobileDiagram({ name }) {
  if (name === "rhythm") return (
    <div className={science.mobileDiagram}>
      <p className={science.kicker}>The biological rhythm</p>
      <h3 className={science.figureHeading}>Build. Release. Prepare. Maintain. Reset.</h3>
      <Image src="/illustrations/cycle-phases/rhythm-mobile.svg" width={340} height={212} unoptimized className={science.diagramImage} alt="Illustrative estradiol, progesterone, LH and FSH curves across a 28-day cycle. Estradiol and LH peak near ovulation; progesterone peaks after it." />
      <div className={science.rhythmMini}>
        <div data-tone="green"><strong>Follicular phase</strong><span>Early · Mid · Late</span><p>Menstruation, follicle development and rising estradiol.</p><strong>Build → Release</strong><span>Ovulation (egg release)</span></div>
        <div data-tone="violet"><strong>Luteal phase</strong><span>Early · Mid · Late</span><p>Progesterone rises; both ovarian hormones decline before the next period.</p><strong>Prepare → Maintain → Reset</strong><span>Possible premenstrual symptoms</span></div>
      </div>
    </div>
  );
  if (name === "context") return (
    <div className={science.mobileDiagram}>
      <p className={science.kicker}>Biology in context</p>
      <h4 className={science.figureHeading}>The same stimulus can feel different.</h4>
      <div className={science.flowPair}><div data-tone="green"><strong>Hormonal environment</strong><span>Estradiol, progesterone and other signals</span></div><div data-tone="violet"><strong>Everyday circumstances</strong><span>Sleep, workload, stress and experiences</span></div></div>
      <span className={science.flowArrow} aria-hidden="true">↓</span>
      <div className={science.flowNode} data-tone="green"><strong>Processing &amp; subjective experience</strong><span>The brain integrates multiple influences.</span></div>
      <span className={science.flowArrow} aria-hidden="true">↓</span>
      <div className={science.flowNode} data-tone="amber"><strong>Observe. Understand. Respond.</strong></div>
    </div>
  );
  if (name === "feedback") return (
    <div className={science.mobileDiagram}>
      <p className={science.kicker}>Hormonal signals</p>
      <h3 className={science.figureHeading}>The brain–ovary feedback system</h3>
      <div className={science.flowNode} data-tone="green"><strong>Hypothalamus</strong><span>GnRH pulses</span></div>
      <span className={science.flowArrow} aria-hidden="true">↓</span>
      <div className={science.flowNode} data-tone="green"><strong>Pituitary</strong><span>FSH and LH</span></div>
      <span className={science.flowArrow} aria-hidden="true">↓</span>
      <div className={science.flowNode} data-tone="violet"><strong>Ovary</strong><span>Estradiol, progesterone and inhibins</span></div>
      <p className={science.flowNote}>↺ Negative feedback helps regulate hormone release during most of the cycle.</p>
      <h4 className={science.figureHeading}>The ovulatory switch</h4>
      <div className={science.flowNode} data-tone="amber"><strong>Sustained high estradiol → Positive feedback → LH surge</strong><span>Egg release follows.</span></div>
    </div>
  );
  if (name === "closeness") return (
    <div className={science.mobileDiagram}>
      <p className={science.kicker}>The biology of closeness</p>
      <h4 className={science.figureHeading}>The Progesterone–Closeness Loop</h4>
      <div className={science.flowNode} data-tone="violet"><strong>Ovarian hormone variation</strong><span>Estradiol and progesterone</span></div>
      <p className={science.flowNote}>↓ Observed association</p>
      <div className={science.flowNode} data-tone="violet"><strong>Affiliation motivation</strong><span>Desire for social connection</span></div>
      <p className={science.flowNote}>↓ Proposed connection</p>
      <div className={science.flowNode} data-tone="violet"><strong>Social interaction</strong><span>Experiences of closeness</span></div>
      <p className={science.flowNote}>↓ Experimental evidence</p>
      <div className={science.flowNode} data-tone="violet"><strong>Hormonal response</strong><span>Salivary progesterone</span></div>
      <p className={science.flowNote}>↺ Proposed feedback; the full loop has not been established.</p>
    </div>
  );
  return null;
}

export default function CycleFigure({ name }) {
  const figure = FIGURES[name];
  const cocktail = name === "cocktail";
  const src = `/illustrations/cycle-phases/${name}.svg`;
  return (
    <figure className={science.figure} data-cycle-figure={name}>
      {name === "windows" ? <WindowNavigation /> : <>
        <div className={cocktail ? science.cocktailDiagram : science.diagram}>
          <Image src={src} alt={figure.alt} width={figure.width} height={figure.height} unoptimized className={science.diagramImage} />
        </div>
        {cocktail ? <HormoneData /> : <MobileDiagram name={name} />}
        <a className={science.fullFigure} href={src} target="_blank" rel="noopener noreferrer">View full-size illustration <span aria-hidden="true">↗</span></a>
      </>}
      <figcaption>{figure.caption}{figure.sources && <>{" "}<SourceNumbers value={figure.sources} /></>}</figcaption>
    </figure>
  );
}
