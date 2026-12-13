import Link from "next/link";
import GuideArticle, { GuideRelated, GuideSection, GuideStoreLinks, guideStyles as styles } from "../../../components/GuideArticle";
import { PRODUCT } from "../../../lib/product";
import { articleJsonLd, breadcrumbJsonLd, faqJsonLd } from "../../seo";
import CycleFigure from "./CycleFigure";
import SourceNumbers from "./SourceNumbers";
import { SLUG, TITLE, DESCRIPTION, READING_TIME, REFERENCES, FAQ } from "./guideData";
import science from "./CycleScience.module.css";

const GUIDE_OG = "/og/menstrual-cycle-phases-for-partners.jpg";
const GUIDE_OG_ALT = "MoodMap: menstrual cycle phases for partners — two main phases, six cycle windows.";

export const metadata = {
  title: "Menstrual Cycle Phases Guide for Partners",
  description: DESCRIPTION,
  alternates: { canonical: SLUG },
  openGraph: { title: TITLE, description: DESCRIPTION, url: SLUG, type: "article", images: [{ url: GUIDE_OG, width: 1200, height: 630, alt: GUIDE_OG_ALT }] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [{ url: GUIDE_OG, width: 1200, height: 630, alt: GUIDE_OG_ALT }] },
};

function CitedAnswer({ value }) {
  return value.split(/(\[\d+(?:(?:[–-]\d+)|(?:,\s*\d+))*\])/g).map((part, index) =>
    part.startsWith("[") ? <SourceNumbers key={index} value={part.slice(1, -1)} /> : part.replace(/ $/, "\u00a0"));
}

const contents = [
  { href: "#phase-overview", label: "The biological rhythm" },
  { href: "#hormonal-cocktail", label: "The hormonal cocktail" },
  { href: "#hormonal-signals", label: "The four main hormones" },
  { href: "#everyday-examples", label: "The six cycle windows" },
  { href: "#cycle-variation", label: "When timing varies" },
  { href: "#support", label: "Beyond period tracking" },
  { href: "#questions", label: "Common questions" },
  { href: "#scientific-references", label: "Scientific references" },
];

export default function CyclePhasesForPartnersPage() {
  const schemas = [
    { ...articleJsonLd({ path: SLUG, headline: TITLE, description: DESCRIPTION }), image: `${PRODUCT.siteUrl}${GUIDE_OG}`, citation: REFERENCES.map(({ url }) => url) },
    breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/learn" }, { name: TITLE, href: SLUG }]),
    faqJsonLd(FAQ),
  ];
  return (
    <>
      {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}
      <GuideArticle path={SLUG} title={TITLE}
        lead={<>The menstrual cycle consists of two main ovarian phases: the <strong>follicular phase</strong> and the <strong>luteal phase</strong>. The follicular phase begins on the first day of menstruation and culminates in ovulation (egg release). In this day-based classification, the luteal phase begins the following day and continues until the next period if pregnancy does not occur.{"\u00a0"}<SourceNumbers value={"1, 2"} /></>}
        readingTime={READING_TIME}
        takeaway="Two main ovarian phases, six practical windows. Hormonal changes help explain how the same everyday experience can feel different across the cycle."
        contents={contents} enhancedContents pageClassName={science.sciencePage}>
        <div className={science.intro}>
          <p>Within these two phases are distinct stages, events and symptom windows, including menstruation, ovulation, post-ovulation and PMS.</p>
          <p>The hormonal environment changes substantially. Early follicular is not the same as late follicular. Early luteal is not the same as late luteal. And the days before a period can feel very different from the rest of the luteal phase.</p>
          <p>That is why MoodMap uses a more detailed cycle model, exploring the changing interplay of <strong>hormones, neurotransmitters, emotions and behavior</strong> throughout the menstrual cycle.</p>
        </div>
        <GuideSection id="phase-overview" title={"The Biological Rhythm"}>
          <p><strong>Build. Release. Prepare. Maintain. Reset.</strong></p>
          <p>During the follicular phase, the ovaries develop follicles, one typically becomes dominant, and rising estradiol helps rebuild the uterine lining. Sustained high estradiol leads to a surge in luteinizing hormone (LH), setting egg release in motion.{"\u00a0"}<SourceNumbers value={"1, 3"} /></p>
          <p>During the luteal phase, the remaining follicular cells form the corpus luteum, a temporary gland that produces progesterone and estradiol. The uterine lining becomes receptive to implantation. If pregnancy is not established, the corpus luteum regresses, ovarian hormone levels decline and menstruation begins again.{"\u00a0"}<SourceNumbers value={"1, 3"} /></p>
          <CycleFigure name="rhythm" />
        </GuideSection>

        <GuideSection id="hormonal-cocktail" title={"The Hormonal Cocktail"}>
          <p>Most of us are familiar with how hormones influence the way we feel.</p>
          <p><strong>Cortisol</strong> is associated with the feeling of stress and the body’s stress response.{"\u00a0"}<SourceNumbers value={"4, 28"} /><br />
            <strong>Melatonin</strong> promotes the feeling of sleepiness.{"\u00a0"}<SourceNumbers value={"5"} /><br />
            <strong>Ghrelin</strong> stimulates the feeling of hunger.{"\u00a0"}<SourceNumbers value={"6"} /></p>
          <p>Estradiol and progesterone are no exception.</p>
          <p>Although primarily known for their roles in reproduction, these hormones also influence signaling systems involving dopamine and serotonin{"\u00a0"}<SourceNumbers value={"7, 10, 13"} />, as well as glutamate{"\u00a0"}<SourceNumbers value={"8"} /> and GABA{"\u00a0"}<SourceNumbers value={"9"} /> — chemical messengers involved in motivation, reward, emotional well-being, learning, memory and stress regulation.</p>
          <p><strong>Hormones have effects of their own, but they also work in combination. Together, they can influence the way we feel and respond in ways that depend on their particular combination.</strong>{"\u00a0"}<SourceNumbers value={"10, 13, 30"} /></p>
          <p>Rising estradiol in the presence of low progesterone creates a different biological environment from the one that develops in mid-luteal, when both hormones are elevated. The picture changes again when their levels decline before menstruation.{"\u00a0"}<SourceNumbers value={"2, 3"} /></p>
          <p>Her quality of sleep, workload, relationships, previous experiences and the demands of everyday life also shape her psychological state. Hormonal changes can influence how the brain processes and responds to these experiences.{"\u00a0"}<SourceNumbers value={"7, 13, 28, 30"} /></p>
          <p>A conversation, a romantic gesture, an unexpected change of plans or a stressful situation may therefore be experienced differently at different points in her cycle.{"\u00a0"}<SourceNumbers value={"18, 22, 26, 30"} /></p>
          <p><strong>The stimulus may be the same. The biological response can be different. And your response should reflect that.</strong></p>
          <p>Understanding this changing hormonal environment is at the heart of MoodMap.</p>
          <h3 className={science.windowHeading}>Same hormones. Different combinations.</h3>
          <p>The following profiles illustrate how the hormonal environment evolves. Notice the steep estradiol rise before egg release, the progesterone rise afterward, and the different balance of both hormones in the middle of the luteal phase.{"\u00a0"}<SourceNumbers value={"2, 3"} /></p>
          <CycleFigure name="cocktail" />
          <CycleFigure name="context" />
          <aside className={science.earlyProduct} aria-label="Explore MoodMap's daily hormone explanations">
            <p className={science.kicker}>Beyond period tracking</p>
            <h3>The right knowledge. At the right time.</h3>
            <p>Understanding her cycle is one thing. Keeping track of its changing biology every day is another.</p>
            <p><strong>We&apos;ve done the research. MoodMap brings it to you.</strong></p>
            <ul className={science.downloadBenefits}>
              <li>Automatic cycle estimates based on the dates you enter.</li>
              <li>Daily hormone explanations.</li>
              <li>Insights into emotions, motivation and desire.</li>
              <li>Practical relationship guidance.</li>
              <li>Optional notifications to help you keep up with the cycle.</li>
            </ul>
            <p><strong>Less research. Less guesswork. More understanding.</strong></p>
            <GuideStoreLinks path={SLUG} placement="guide-hormonal-cocktail" title="Discover something new about her cycle." subscriptionNote="Free to download. Optional MoodMap Premium subscription." />
          </aside>
        </GuideSection>

        <GuideSection id="hormonal-signals" title={"Meet the Four Main Hormones"}>
          <div className={science.tableWrap}><table className={science.hormoneTable}>
<thead>
<tr>
<th scope="col">Hormone</th>
<th scope="col">Biological role</th>
</tr>
</thead>
<tbody>
<tr>
<td><strong>FSH</strong> — Follicle-stimulating hormone</td>
<td>Supports ovarian follicle development.{"\u00a0"}<SourceNumbers value={"1"} /></td>
</tr>
<tr>
<td><strong>Estradiol</strong> (E2) — the principal estrogen during the reproductive years</td>
<td>Supports endometrial growth and influences signaling in the brain.{"\u00a0"}<SourceNumbers value={"1, 7"} /></td>
</tr>
<tr>
<td><strong>LH</strong> — Luteinizing hormone</td>
<td>Its surge initiates the processes leading to egg release.{"\u00a0"}<SourceNumbers value={"1"} /></td>
</tr>
<tr>
<td><strong>Progesterone</strong> (P4)</td>
<td>Prepares the uterine lining for implantation.{"\u00a0"}<SourceNumbers value={"1"} /> Contributes to higher post-ovulatory temperature{"\u00a0"}<SourceNumbers value={"23"} /> and is a precursor of allopregnanolone.{"\u00a0"}<SourceNumbers value={"9"} /></td>
</tr>
</tbody>
</table></div>
          <p>The brain, pituitary gland and ovaries communicate through feedback loops. Most of the time ovarian hormones restrain hormone release from the brain–pituitary system. Sustained high estradiol before ovulation temporarily changes that feedback, helping trigger the LH surge.{"\u00a0"}<SourceNumbers value={"1"} /></p>
          <CycleFigure name="feedback" />
        </GuideSection>

        <GuideSection id="everyday-examples" title={"The Six Cycle Windows Explained"}>
          <p>MoodMap uses six practical windows to explore the cycle in greater detail. The app&apos;s estimated ovulation window may span the biological phase boundary, while its PMS window marks the days before menstruation when symptoms may occur.</p>
          <CycleFigure name="windows" />
          <h3 id="window-menstruation" className={science.windowHeading}>1. Menstruation — Low Hormones. Active Chemistry.</h3>
          <p className={science.signal}><strong>Biological signal: Low estradiol and progesterone; bleeding begins.</strong>{"\u00a0"}<SourceNumbers value={"1–3"} /></p>
          <p>The preceding progesterone fall initiates changes in the uterine lining, including inflammation, tissue breakdown and prostaglandin release. Prostaglandins drive uterine contractions; they can also contribute to digestive symptoms.{"\u00a0"}<SourceNumbers value={"1, 11"} /> Cramps, nausea, bloating, loose stools, headaches and fatigue can overlap.{"\u00a0"}<SourceNumbers value={"11, 12"} /></p>
          <p>For women who experience PMS, the start of menstruation can also bring emotional relief, even while physical symptoms arrive. Symptoms may take a few days to settle.{"\u00a0"}<SourceNumbers value={"2, 29"} /></p>
          <p><strong>She may feel emotionally better and physically worse at the same time.</strong></p>
          <p className={science.response}><strong>What this means for you:</strong> Make something easier. Handle dinner, find her heating pad or take care of a task she would otherwise have to organize. A bathroom break may involve much more than you see. Keep the evening flexible and enjoy the company she wants.</p>
          <h3 id="window-follicular" className={science.windowHeading}>2. Follicular — The Return of Momentum</h3>
          <p className={science.signal}><strong>Biological signal: Rising estradiol; progesterone remains low.</strong>{"\u00a0"}<SourceNumbers value={"1–3"} /></p>
          <p>As the dominant follicle develops and menstrual symptoms ease, some women experience renewed energy and motivation.{"\u00a0"}<SourceNumbers value={"1, 29, 30"} /> Estradiol interacts with reward-related brain systems.{"\u00a0"}<SourceNumbers value={"7, 13"} /> Brain-imaging experiments have found stronger responses in certain reward circuits during the follicular phase than during the luteal phase.{"\u00a0"}<SourceNumbers value={"13, 14"} /></p>
          <h4 className={science.subheading}>Excitement vs. Happiness</h4>
          <p>Anticipating something rewarding and enjoying the reward itself are distinct processes in the brain. You can be excited about a trip before it happens, and content when you are finally there.{"\u00a0"}<SourceNumbers value={"15"} /></p>
          <p>This distinction is useful when thinking about cycle-related changes in motivation. Greater reward responsiveness may make anticipation, plans and new experiences especially interesting, without implying that everyday happiness follows the same pattern.{"\u00a0"}<SourceNumbers value={"13–15, 30"} /></p>
          <p className={science.response}><strong>What this means for you:</strong> Bring ideas. Take an interest in her ambitions and the things she is excited about. When she tells you about something important to her, give her more than a distracted “nice.” Create something worth remembering together.</p>
          <h3 id="window-ovulation" className={science.windowHeading}>3. Ovulation — When Desire Meets Opportunity</h3>
          <p className={science.signal}><strong>Biological signal: Sustained high estradiol triggers the LH surge; egg release follows.</strong>{"\u00a0"}<SourceNumbers value={"1"} /></p>
          <p>Estradiol reaches its main peak around the late follicular and periovulatory transition. Progesterone begins rising around ovulation.{"\u00a0"}<SourceNumbers value={"1–3"} /></p>
          <p>Daily hormone and diary studies have linked higher estradiol and lower progesterone to stronger reported sexual desire.{"\u00a0"}<SourceNumbers value={"16"} /> Larger diary studies have also found increases in desire for one&apos;s partner and sexual initiation around the fertile window.{"\u00a0"}<SourceNumbers value={"17"} /> The timing and strength of these changes differ between women.{"\u00a0"}<SourceNumbers value={"18"} /></p>
          <p className={science.response}><strong>What this means for you:</strong> Bring confidence, humor and initiative. Make time for a good evening, flirt back, hold eye contact and give her a genuine compliment. When attraction is mutual, let her see that you enjoy being wanted.</p>
          <p><strong>Don&apos;t be a spectator in your own relationship.</strong></p>
          <h3 id="window-post-ovulation" className={science.windowHeading}>4. Post-Ovulation — A Different Kind of Pleasure</h3>
          <p className={science.signal}><strong>Biological signal: Estradiol falls from its main peak as progesterone begins to rise.</strong>{"\u00a0"}<SourceNumbers value={"1–3"} /></p>
          <p>As the corpus luteum develops, the balance of ovarian hormones changes.{"\u00a0"}<SourceNumbers value={"1–3"} /> Progesterone can be converted into allopregnanolone, a neuroactive steroid that enhances the action of GABA at GABA-A receptors, part of the brain&apos;s inhibitory signaling system.{"\u00a0"}<SourceNumbers value={"9"} /></p>
          <h4 className={science.subheading}>Affection vs. Heat</h4>
          <p>The initial urge for sex, the enjoyment of intimacy and the desire for emotional closeness are distinct experiences. They need not change together. Research on sexual desire and social affiliation points to different patterns across the cycle.{"\u00a0"}<SourceNumbers value={"16, 19"} /></p>
          <p>A good night can follow you into the next day. In diary studies of newlywed couples, sexual satisfaction remained elevated for about 48 hours after sex — a phenomenon known as sexual afterglow.{"\u00a0"}<SourceNumbers value={"20"} /> This is a general relationship finding, not a finding specific to post-ovulation.</p>
          <p className={science.response}><strong>What this means for you:</strong> Do not let romance end when ovulation does. If you shared a wonderful night, kiss her the following morning. Tell her what you are still smiling about. Sometimes the slow burn is every bit as rewarding as the spark.</p>
          <h3 id="window-luteal" className={science.windowHeading}>5. Luteal — The Biology of Closeness</h3>
          <p className={science.signal}><strong>Biological signal: Progesterone approaches its peak and estradiol has a smaller second rise; both decline later.</strong>{"\u00a0"}<SourceNumbers value={"1–3"} /></p>
          <h4 className={science.subheading}>The People Who Matter</h4>
          <p>The motivation for social connection can increase during the luteal phase, especially toward people she already feels close to. Within-person fluctuations in progesterone were positively associated with this motivation in some analyses; the inverse association with estradiol was more consistent.{"\u00a0"}<SourceNumbers value={"19"} /></p>
          <p>The relationship may run both ways. In a randomized experiment involving 160 female students, a conversation designed to build interpersonal closeness produced higher salivary progesterone afterward than a neutral task.{"\u00a0"}<SourceNumbers value={"21"} /></p>
          <p>Together, these findings suggest a possible feedback loop: hormonal changes may influence the motivation for closeness, and social experiences can influence hormonal responses.{"\u00a0"}<SourceNumbers value={"19, 21"} /></p>
          <CycleFigure name="closeness" />
          <h4 className={science.subheading}>Relaxed Doesn&apos;t Mean Stress-Resistant</h4>
          <p>A woman can feel genuinely relaxed and affectionate while still finding additional demands difficult. A meta-analysis found a small average increase in cortisol reactivity to acute stress in the luteal phase compared with the follicular phase.{"\u00a0"}<SourceNumbers value={"22"} /> Physiological stress reactivity and the subjective feeling of stress are related but distinct.{"\u00a0"}<SourceNumbers value={"28"} /></p>
          <p>Progesterone contributes to the rise in body temperature after ovulation.{"\u00a0"}<SourceNumbers value={"23"} /> Sleep-spindle activity also increases during the luteal phase. Some women experience poorer sleep as premenstrual symptoms emerge.{"\u00a0"}<SourceNumbers value={"24"} /></p>
          <p>Energy intake is another interesting difference. A meta-analysis found average daily intake was approximately 168 kcal higher in the luteal phase than the follicular phase.{"\u00a0"}<SourceNumbers value={"25"} /> That is a difference in food intake, not a prescribed extra calorie requirement or a finding specific to PMS.</p>
          <p className={science.response}><strong>What this means for you:</strong> Make room for the people and experiences that feel good to her. Good food, meaningful conversation, affection and time together can all be valuable. Familiar doesn&apos;t have to mean boring. Familiar can be deeply satisfying.</p>
          <h3 id="window-pms" className={science.windowHeading}>6. PMS — When the Same Load Hits Harder</h3>
          <p className={science.signal}><strong>Biological signal: Estradiol and progesterone decline toward menstruation.</strong>{"\u00a0"}<SourceNumbers value={"1–3"} /></p>
          <p>PMS, or premenstrual syndrome, describes recurring symptoms that occur before menstruation and improve around or after its onset.{"\u00a0"}<SourceNumbers value={"2, 29"} /> MoodMap gives the premenstrual symptom window its own place within the luteal phase.</p>
          <p>As progesterone changes, so does exposure to its neuroactive metabolite allopregnanolone. Research into PMDD, a more severe premenstrual disorder, implicates sensitivity to changing ovarian hormone and neurosteroid signals.{"\u00a0"}<SourceNumbers value={"9, 26"} /> In a hormone-suppression and add-back experiment, symptoms returned when estradiol and progesterone were reintroduced in women with PMDD who had responded to ovarian suppression.{"\u00a0"}<SourceNumbers value={"26"} /></p>
          <p><strong>Her hormones don&apos;t have to be abnormal for her experience to be difficult.</strong>{"\u00a0"}<SourceNumbers value={"9, 26"} /></p>
          <p>Irritability, anxiety, low mood, fatigue, headaches, breast tenderness, appetite changes and disrupted sleep can occur together.{"\u00a0"}<SourceNumbers value={"9, 24, 29"} /> The deadline, the noise, the traffic, the extra decision — the demands of everyday life may be the same, but how manageable they feel can change.{"\u00a0"}<SourceNumbers value={"28–30"} /> The last straw doesn&apos;t have to weigh much.</p>
          <p className={science.response}><strong>What this means for you:</strong> Take initiative. Sort out dinner, reduce unnecessary noise and stay in command of your own emotions. If a disagreement arises, listen to the concern, take responsibility for your part and say what you need to say without making one problem into three.</p>
          <p><strong>Be the mountain, not another storm.</strong></p>
          <p>If premenstrual symptoms repeatedly disrupt daily life, professional assessment can help identify PMS, PMDD or another condition.{"\u00a0"}<SourceNumbers value={"29"} /> Severe or disruptive menstrual pain and bleeding also deserve assessment.{"\u00a0"}<SourceNumbers value={"11, 31"} /></p>
        </GuideSection>
        <GuideSection id="cycle-variation" title="Why the dates move">
          <p>A 28-day cycle is an illustration. Cycle length and ovulation timing vary from cycle to cycle.{"\u00a0"}<SourceNumbers value="2, 27" /></p>
          <p>{PRODUCT.settingsSummary}</p>
          <p><Link href="/intelligence#model-fit">See how MoodMap estimates cycle timing and where its model fits.</Link></p>
        </GuideSection>
        <GuideSection id="support" title="Beyond Period Tracking">
          <div className={science.productCallout}>
            <h3 className={science.windowHeading}>Don&apos;t just track her cycle. Understand it.</h3>
            <p>Explore the changing interplay of hormones, neurotransmitters, emotions and behavior throughout the menstrual cycle.</p>
            <p>Now you know how the cycle works. But where is she in her cycle today?</p>
            <p>Start with a period-start date she chooses to share, review the cycle settings, and update the date when her next period begins. MoodMap brings the relevant biology, timing and practical guidance together on your phone.</p>
            <p>No daily research or symptom diary required.</p>
            <dl className={science.featureGrid}>
              <div><dt>Hormones</dt><dd>Discover the modeled biological context behind each day.</dd></div>
              <div><dt>Daily Brief</dt><dd>Connect biology with emotions, motivation and everyday experience.</dd></div>
              <div><dt>Cycle Intelligence</dt><dd>Explore the changing hormonal rhythm and its biological transitions.</dd></div>
              <div><dt>Command Deck</dt><dd>Turn understanding into practical action through PLAN, READ, BOND and SELF.</dd></div>
              <div><dt>Notifications</dt><dd>Bring optional cycle-related insights and reminders into your day.</dd></div>
            </dl>
            <p><strong>Understand the biology. Recognize the patterns. Make better decisions.</strong></p>
            <GuideStoreLinks path={SLUG} placement="guide-inline" title="Get today's cycle context in MoodMap" subscriptionNote="Free to download. Optional MoodMap Premium subscription." />
          </div>
          <p>Keep exploring: <Link href="/learn/support-partner-during-pms">support your partner during PMS</Link> or read the <Link href="/learn/luteal-phase-relationships">luteal-phase relationship guide</Link>.</p>
        </GuideSection>
        <GuideSection id="questions" title="Frequently Asked Questions">
          <div className={styles.faq}>
            {FAQ.map(({ q, a }) => <details key={q}><summary>{q}</summary><p><CitedAnswer value={a} /></p></details>)}
          </div>
        </GuideSection>
        <GuideSection id="scientific-references" title="Scientific References">
          <p>The {REFERENCES.length} references below include original studies, scientific reviews and specialist medical literature. Published research informs the biological explanations. The relationship examples are MoodMap&apos;s practical editorial applications.</p>
          <ol className={science.references}>
            {REFERENCES.map(({ number, author, title, url, note }) => (
              <li key={number} id={`ref-${number}`} value={number}>
                <span className={science.referenceNumber}>{String(number).padStart(2, "0")}</span>
                <div><strong>{author}</strong>{" "}<a href={url} target="_blank" rel="noopener noreferrer">{title}</a>{note && <> {note}</>}</div>
              </li>
            ))}
          </ol>
          <p className={styles.finePrint}>Published by MoodMap editorial. <Link href="/about#maker">About the maker and editorial responsibility.</Link></p>
        </GuideSection>
        <GuideStoreLinks path={SLUG} title="Bring cycle knowledge into everyday life" subscriptionNote="Free to download. Optional MoodMap Premium subscription." />
        <GuideRelated items={[{ href: "/learn/period-tracking-for-men", label: "Period tracking for men" }, { href: "/learn/menstrual-cycle-day-by-day-for-partners", label: "A 28-day cycle overview" }, { href: "/intelligence", label: "Cycle Intelligence" }, { href: "/learn/fertile-window-explained", label: "Fertile-window context and its limits" }]} />
      </GuideArticle>
    </>
  );
}
