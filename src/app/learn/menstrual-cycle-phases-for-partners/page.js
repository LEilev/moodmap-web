import Link from "next/link";
import GuideOpening, { featureClass } from "../GuideOpening";
import PhaseFinder from "./PhaseFinder";
import WindowPicker from "./WindowPicker";
import GuideArticle, { GuideRelated, GuideSection, GuideStoreLinks, guideStyles as styles } from "../../../components/GuideArticle";
import { pageMetadata, articleJsonLd, breadcrumbJsonLd, faqJsonLd } from "../../seo";
import CycleFigure, { ExampleTimeline } from "./CycleFigure";
import SourceNumbers from "./SourceNumbers";
import { SLUG, TITLE, SEO_TITLE, DESCRIPTION, READING_TIME, REFERENCES, FAQ } from "./guideData";
import science from "./CycleScience.module.css";

const articleMetadata = pageMetadata({ title: SEO_TITLE, description: DESCRIPTION, path: SLUG });
// This headline already has a search-specific suffix. Keep a single title.
export const metadata = {
  ...articleMetadata,
  title: { absolute: SEO_TITLE },
  openGraph: { ...articleMetadata.openGraph, title: SEO_TITLE },
  twitter: { ...articleMetadata.twitter, title: SEO_TITLE },
};

function CitedAnswer({ value }) {
  return value.split(/(\[\d+(?:(?:[–-]\d+)|(?:,\s*\d+))*\])/g).map((part, index) =>
    part.startsWith("[") ? <SourceNumbers key={index} value={part.slice(1, -1)} /> : part);
}

const contents = [
  { href: "#phase-overview", label: "Two, four or six?" },
  { href: "#cycle-variation", label: "A 28-day example" },
  { href: "#everyday-examples", label: "The six cycle windows" },
  { href: "#support", label: "Timing a conversation" },
  { href: "#biological-rhythm", label: "Hormone changes" },
  { href: "#hormonal-cocktail", label: "Seven hormone profiles" },
  { href: "#hormonal-signals", label: "Four main hormones" },
  { href: "#questions", label: "Common questions" },
  { href: "#scientific-references", label: "Scientific references" },
];

export default function CyclePhasesForPartnersPage() {
  const schemas = [
    { ...articleJsonLd({ path: SLUG, headline: TITLE, description: DESCRIPTION }), citation: REFERENCES.map(({ url }) => url) },
    breadcrumbJsonLd([{ name: "Home", href: "/" }, { name: "Guides", href: "/learn" }, { name: TITLE, href: SLUG }]),
    faqJsonLd(FAQ),
  ];
  return (
    <>
      {schemas.map((schema, index) => <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />)}
      <GuideArticle path={SLUG} title={TITLE} contents={contents} pageClassName={`${featureClass} ${science.sciencePage}`}
        opening={
          <GuideOpening path={SLUG} readingTime={READING_TIME} label="The science of her cycle"
            heading={<>Menstrual cycle phases{" "}<em>for partners</em></>}
            actions={<PhaseFinder />}>
            <WindowPicker />
          </GuideOpening>
        }>
        <GuideSection id="phase-overview" title="How many phases does the menstrual cycle have?">
          <dl className={science.counts}>
            <div><dt><span>2</span> Ovarian phases</dt>
              <dd>Ovulation separates the <strong>follicular</strong> and <strong>luteal</strong> phases. <SourceNumbers value="1, 2" /></dd></div>
            <div><dt><span>4</span> Familiar stages</dt>
              <dd>Count menstruation and ovulation too. Bleeding overlaps the early follicular phase. <SourceNumbers value="1, 2" /></dd></div>
            <div><dt><span>6</span> MoodMap windows</dt>
              <dd>The app also marks post-ovulation and an adjustable PMS window.</dd></div>
          </dl>
        </GuideSection>

        <GuideSection id="cycle-variation" title="What do the days of a 28-day cycle look like?">
          <p className={science.exampleLabel}>Example only · 28-day cycle · 5 bleeding days · 5 PMS days</p>
          <ExampleTimeline />
          <p>This example uses a 5-day PMS window. MoodMap starts with 3 days. You can adjust that setting.</p>
          <p><strong>Why can Day 24 show up in two different windows?</strong> With a 3-day PMS window, Day 24 falls in MoodMap’s luteal window. A 5-day setting puts it in the PMS window. The setting changes when you see the guidance. Her biology stays the same.</p>
          <h3 className={science.subheading}>How do I count her cycle day?</h3>
          <p>The first day of her period is Day 1. Add one to the number of days since it started. If it began 7 days ago, today is Day 8. When her next period begins, the count restarts. Cycle length and ovulation timing can vary. <SourceNumbers value="2, 27" /></p>
          <p>In this example, MoodMap estimates ovulation around Day 14. The app groups Days 13–15 into a single ovulation window. The <Link href="/learn/fertile-window-explained">fertile window</Link> covers a wider span.</p>
          <p>MoodMap estimates timing from calendar dates. It can’t measure hormone levels, confirm ovulation or tell you how your partner feels. This example assumes a natural cycle. Irregular cycles or hormonal contraception can make the estimate less useful.</p>
          <p>Use these estimates for everyday planning. Don’t use them for contraception or fertility planning. <Link href="/intelligence#model-fit">See how MoodMap estimates each window.</Link></p>
          <p>Only know when she expects her next period? You can use that date in the app if she wants to share it. <Link href="/learn/period-tracking-for-men#get-started">Set up cycle tracking in three steps</Link>.</p>
        </GuideSection>

        <GuideSection id="everyday-examples" title="The six MoodMap windows explained">
          <CycleFigure name="windows" />
          <h3 id="window-menstruation" className={science.windowHeading}>Menstruation · Why cramps and relief can overlap</h3>
          <p className={science.signal}><strong>Bleeding begins while estradiol and progesterone are low.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p className={science.response}><strong>She laughs at your joke, then doubles over.</strong> Give her a moment. “How are the cramps?” If she’s feeling sick, ask what she can stomach and take care of dinner.
            <Link className={science.preview} data-mm-placement="guide-preview" href="/pro#phase-period">Preview the Day 1 notification <span aria-hidden="true">→</span></Link>
          </p>
          <p>The preceding progesterone fall initiates changes in the uterine lining, including inflammation, tissue breakdown and prostaglandin release. Prostaglandins drive uterine contractions and can also contribute to digestive symptoms.{" "}<SourceNumbers value={"1, 11"} /> Cramps, nausea, bloating, loose stools, headaches and fatigue can overlap.{" "}<SourceNumbers value={"11, 12"} /></p>
          <p>For women who experience PMS, the start of menstruation can also bring emotional relief, even while physical symptoms arrive. Symptoms may take a few days to settle.{" "}<SourceNumbers value={"2, 29"} /></p>
          <p><strong>She may feel emotionally better and physically worse at the same time.</strong></p>

          <h3 id="window-follicular" className={science.windowHeading}>Follicular window · Rising estradiol and returning energy</h3>
          <p className={science.signal}><strong>Estradiol rises while progesterone stays low.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p className={science.response}><strong>She’s talking about that weekend trip again.</strong> Give her more than a distracted “nice.” Find out when the last train leaves and offer to book the tickets.
            <Link className={science.preview} href="/learn/period-tracking-for-men#examples">See how daily guidance works <span aria-hidden="true">→</span></Link>
          </p>
          <p>As the dominant follicle develops and menstrual symptoms ease, some women experience renewed energy and motivation.{" "}<SourceNumbers value={"1, 29, 30"} /> Estradiol interacts with reward-related brain systems.{" "}<SourceNumbers value={"7, 13"} /> Brain-imaging experiments have found stronger responses in certain reward circuits during the follicular phase than during the luteal phase.{" "}<SourceNumbers value={"13, 14"} /></p>
          <h4 className={science.subheading}>Excitement vs. Happiness</h4>
          <p>Anticipating something rewarding and enjoying the reward itself are distinct processes in the brain. You can be excited about a trip before it happens, and content when you are finally there.{" "}<SourceNumbers value={"15"} /></p>
          <p>This distinction is useful when thinking about cycle-related changes in motivation. Greater reward responsiveness may make anticipation, plans and new experiences especially interesting, without implying that everyday happiness follows the same pattern.{" "}<SourceNumbers value={"13–15, 30"} /></p>

          <h3 id="window-ovulation" className={science.windowHeading}>Ovulation window · What can change in sexual desire?</h3>
          <p className={science.signal}><strong>Sustained high estradiol triggers the LH surge. Egg release follows.</strong>{" "}<SourceNumbers value={"1"} /></p>
          <p className={science.response}><strong>She’s been flirting with you all afternoon.</strong> Put your phone down. Hold her gaze and tell her what caught your eye. Let her response guide what comes next.
            <Link className={science.preview} data-mm-placement="guide-preview" href="/pro#phase-ovulation">Preview the ovulation notification <span aria-hidden="true">→</span></Link>
          </p>
          <p>Estradiol reaches its main peak around the late follicular and periovulatory transition. Progesterone begins rising around ovulation.{" "}<SourceNumbers value={"1–3"} /></p>
          <p>Daily hormone and diary studies have linked higher estradiol and lower progesterone to stronger reported sexual desire.{" "}<SourceNumbers value={"16"} /> Larger diary studies have also found increases in desire for one&apos;s partner and sexual initiation around the fertile window.{" "}<SourceNumbers value={"17"} /> The timing and strength of these changes differ between women.{" "}<SourceNumbers value={"18"} /></p>
          <p><strong>Don&apos;t be a spectator in your own relationship.</strong></p>
          <p><Link href="/learn/hormones-attraction-and-intimacy#attraction">Does her cycle change who she finds attractive?</Link></p>

          <h3 id="window-post-ovulation" className={science.windowHeading}>Post-ovulation · What changes as progesterone rises?</h3>
          <p className={science.signal}><strong>Estradiol falls from its main peak as progesterone begins to rise.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p className={science.response}><strong>Last night was good. Let her know this morning.</strong> Kiss her on your way to the kitchen and tell her which part you’re still smiling about.
            <Link className={science.preview} href="/learn/hormones-attraction-and-intimacy#closeness">Can she want more closeness and less sex? <span aria-hidden="true">→</span></Link>
          </p>
          <p>As the corpus luteum develops, the balance of ovarian hormones changes.{" "}<SourceNumbers value={"1–3"} /> Progesterone can be converted into allopregnanolone, a neuroactive steroid that enhances the action of GABA at GABA-A receptors, part of the brain&apos;s inhibitory signaling system.{" "}<SourceNumbers value={"9"} /></p>
          <h4 className={science.subheading}>Affection vs. Heat</h4>
          <p>The initial urge for sex, the enjoyment of intimacy and the desire for emotional closeness are distinct experiences. They need not change together. Research on sexual desire and social affiliation points to different patterns across the cycle.{" "}<SourceNumbers value={"16, 19"} /></p>
          <p>A good night can follow you into the next day. In diary studies of newlywed couples, sexual satisfaction remained elevated for about 48 hours after sex — a phenomenon known as sexual afterglow.{" "}<SourceNumbers value={"20"} /> The studies followed newlyweds across different days. They did not isolate the days after ovulation.</p>

          <h3 id="window-luteal" className={science.windowHeading}>Luteal window · Sleep, stress and closeness</h3>
          <p className={science.signal}><strong>Progesterone approaches its peak and estradiol has a smaller second rise. Both decline later.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p className={science.response}><strong>She slept badly but still wants company.</strong> Keep the part of your evening she’s looking forward to. “I’ll take care of dinner. Let’s watch our show on the couch.”
            <Link className={science.preview} href="/learn/luteal-phase-relationships">Explore the luteal phase in relationships <span aria-hidden="true">→</span></Link>
          </p>
          <h4 className={science.subheading}>The People Who Matter</h4>
          <p>The motivation for social connection can increase during the luteal phase, especially toward people she already feels close to. Within-person fluctuations in progesterone were positively associated with this motivation in some analyses. The inverse association with estradiol was more consistent.{" "}<SourceNumbers value={"19"} /></p>
          <p>The relationship may run both ways. In a randomized experiment involving 160 female students, a conversation designed to build interpersonal closeness produced higher salivary progesterone afterward than a neutral task.{" "}<SourceNumbers value={"21"} /></p>
          <p>These findings suggest a possible feedback loop. Hormonal changes may influence the motivation for closeness, and social experiences can influence hormonal responses. The full loop remains a hypothesis.{" "}<SourceNumbers value={"19, 21"} /></p>
          <CycleFigure name="closeness" />
          <h4 className={science.subheading}>Relaxed Doesn&apos;t Mean Stress-Resistant</h4>
          <p>A woman can feel genuinely relaxed and affectionate while still finding additional demands difficult. A meta-analysis found a small average increase in cortisol reactivity to acute stress in the luteal phase compared with the follicular phase.{" "}<SourceNumbers value={"22"} /> Physiological stress reactivity and the subjective feeling of stress are related but distinct.{" "}<SourceNumbers value={"28"} /></p>
          <p>Progesterone contributes to the rise in body temperature after ovulation.{" "}<SourceNumbers value={"23"} /> Sleep-spindle activity also increases during the luteal phase. Some women experience poorer sleep as premenstrual symptoms emerge.{" "}<SourceNumbers value={"24"} /></p>
          <p>A meta-analysis found average daily intake was approximately 168 kcal higher in the luteal phase than the follicular phase.{" "}<SourceNumbers value={"25"} /> That average can’t tell you how hungry she’ll feel tonight or how much she needs to eat.</p>

          <h3 id="window-pms" className={science.windowHeading}>PMS window · When everyday demands can feel heavier</h3>
          <p className={science.signal}><strong>Estradiol and progesterone decline toward menstruation.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p className={science.response}><strong>She’s tired of asking you to fix the shower.</strong> The frustration might pass by tomorrow. The leak won’t. Call the plumber.
            <Link className={science.preview} data-mm-placement="guide-preview" href="/pro#phase-pms">Preview the PMS notification <span aria-hidden="true">→</span></Link>
          </p>
          <p>PMS, or premenstrual syndrome, describes recurring symptoms that occur before menstruation and improve around or after its onset.{" "}<SourceNumbers value={"2, 29"} /> MoodMap gives the premenstrual symptom window its own place within the luteal phase.</p>
          <p>As progesterone changes, so does exposure to its neuroactive metabolite allopregnanolone. Research into PMDD, a more severe premenstrual disorder, implicates sensitivity to changing ovarian hormone and neurosteroid signals.{" "}<SourceNumbers value={"9, 26"} /> In a hormone-suppression and add-back experiment, symptoms returned when estradiol and progesterone were reintroduced in women with PMDD who had responded to ovarian suppression.{" "}<SourceNumbers value={"26"} /></p>
          <p><strong>Her hormones don&apos;t have to be abnormal for her experience to be difficult.</strong>{" "}<SourceNumbers value={"9, 26"} /></p>
          <p>Irritability, anxiety, low mood, fatigue, headaches, breast tenderness, appetite changes and disrupted sleep can occur together.{" "}<SourceNumbers value={"9, 24, 29"} /> The deadline, the noise, the traffic, the extra decision — the demands of everyday life may be the same, but how manageable they feel can change.{" "}<SourceNumbers value={"28–30"} /> The last straw doesn’t have to weigh much.</p>
          <p><Link href="/learn/support-partner-during-pms#pms-examples">Try six PMS situations</Link>, from a noisy living room to a dinner reservation that suddenly feels too late.</p>
          <p>If premenstrual symptoms repeatedly disrupt daily life, professional assessment can help identify PMS, PMDD or another condition.{" "}<SourceNumbers value={"29"} /> Severe or disruptive menstrual pain and bleeding also deserve assessment.{" "}<SourceNumbers value={"11, 31"} /></p>
        </GuideSection>
        <GuideSection id="support" title="How can I time a difficult conversation?">
          <p>You need to sort out the weekend. She walks in after work, drops her bag and goes straight for the couch. Before you ask her to make three decisions, work out which one actually needs an answer tonight.</p>
          <p className={science.response}>“I need to give the sitter an answer by seven. Are we still on for Saturday? I can sort out the rest tomorrow.”</p>
          <p>If you agree to talk tomorrow, bring it up yourself. If things are already getting heated, see <Link href="/learn/support-partner-during-pms#what-to-avoid">how to take a break and come back to the issue</Link>.</p>
          <p>Sometimes she’s waiting for news and there’s no decision to make. Put your phone away and offer her your hand. A <a href="https://pubmed.ncbi.nlm.nih.gov/17201784/">hand-holding study</a> examined the brain’s response to stress while holding a spouse’s hand. It didn’t test whether the effect changes across the cycle.</p>
          <p>Preview today’s <strong>Daily Brief</strong> and <strong>Risk Assessment</strong> for free to see what you might misread. <Link href="/learn/period-tracking-for-men#date-at-home">See a free Move and its WHY</Link> or <Link href="/pro#compare">compare Free and Premium</Link>.</p>
          <GuideStoreLinks path={SLUG} placement="guide-inline" title="Know what needs an answer tonight." subscriptionNote="One free Move today. Come back tomorrow for the next one." />
        </GuideSection>

        <GuideSection id="biological-rhythm" title="How do hormones change across the cycle?">
          <p>During the follicular phase, several follicles begin to develop in the ovaries. One typically becomes dominant. Rising estradiol helps rebuild the uterine lining. Sustained high estradiol leads to a surge in luteinizing hormone (LH), setting egg release in motion.{" "}<SourceNumbers value={"1, 3"} /></p>
          <p>During the luteal phase, the remaining follicular cells form the corpus luteum, a temporary gland that produces progesterone and estradiol. The uterine lining becomes receptive to implantation. If pregnancy is not established, the corpus luteum regresses, ovarian hormone levels decline and menstruation begins again.{" "}<SourceNumbers value={"1, 3"} /></p>
          <CycleFigure name="rhythm" />
        </GuideSection>

        <GuideSection id="hormonal-cocktail" title="How do hormone patterns differ between days?">
          <p>Before ovulation, estradiol climbs while progesterone remains low. Later, both can be high. Both typically fall before her next period. <SourceNumbers value="2, 3" /></p>
          <p>To understand how shifts like these can affect everyday life, think of three other hormones.</p>
          <p><strong>Cortisol</strong> is associated with the feeling of stress and the body’s stress response.{" "}<SourceNumbers value={"4, 28"} /><br />
            <strong>Melatonin</strong> promotes the feeling of sleepiness.{" "}<SourceNumbers value={"5"} /><br />
            <strong>Ghrelin</strong> stimulates the feeling of hunger.{" "}<SourceNumbers value={"6"} /></p>
          <p>Estradiol and progesterone influence signaling systems involving dopamine and serotonin{" "}<SourceNumbers value={"7, 10, 13"} />, as well as glutamate{" "}<SourceNumbers value={"8"} /> and GABA{" "}<SourceNumbers value={"9"} /> — chemical messengers involved in motivation, reward, emotional well-being, learning, memory and stress regulation.</p>
          <p><strong>The effect of one hormone can depend on what the others are doing.</strong>{" "}<SourceNumbers value={"10, 13, 30"} /></p>
          <p>Her quality of sleep, workload, relationships, previous experiences and the demands of everyday life also shape her psychological state. Hormonal changes can influence how the brain processes and responds to these experiences.{" "}<SourceNumbers value={"7, 13, 28, 30"} /></p>
          <p>A conversation, a romantic gesture, an unexpected change of plans or a stressful situation may therefore be experienced differently at different points in her cycle.{" "}<SourceNumbers value={"18, 22, 26, 30"} /></p>
          <p><strong>The same invitation can feel exciting one day and exhausting another.</strong></p>
          <p>MoodMap helps you recognize the difference. If she’s looking forward to seeing you but a night out sounds exhausting, bring dinner to her.</p>
          <h3 className={science.windowHeading}>Same hormones. Different combinations.</h3>
          <p>The following profiles illustrate how the hormonal environment evolves. Notice the steep estradiol rise before egg release, the progesterone rise afterward, and the different balance of both hormones in the middle of the luteal phase.{" "}<SourceNumbers value={"2, 3"} /></p>
          <CycleFigure name="cocktail" />
          <p>These are study medians. MoodMap uses six windows for daily guidance and shows five estimated hormone patterns in the app.</p>
          <CycleFigure name="context" />
        </GuideSection>

        <GuideSection id="hormonal-signals" title="What do FSH, estradiol, LH and progesterone do?">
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
<td>Supports ovarian follicle development.{" "}<SourceNumbers value={"1"} /></td>
</tr>
<tr>
<td><strong>Estradiol</strong> (E2) — the principal estrogen during the reproductive years</td>
<td>Supports endometrial growth and influences signaling in the brain.{" "}<SourceNumbers value={"1, 7"} /></td>
</tr>
<tr>
<td><strong>LH</strong> — Luteinizing hormone</td>
<td>Its surge initiates the processes leading to egg release.{" "}<SourceNumbers value={"1"} /></td>
</tr>
<tr>
<td><strong>Progesterone</strong> (P4)</td>
<td>Prepares the uterine lining for implantation.{" "}<SourceNumbers value={"1"} /> Contributes to higher post-ovulatory temperature{" "}<SourceNumbers value={"23"} /> and is a precursor of allopregnanolone.{" "}<SourceNumbers value={"9"} /></td>
</tr>
</tbody>
</table></div>
          <p>The brain, pituitary gland and ovaries communicate through feedback loops. Most of the time ovarian hormones restrain hormone release from the brain–pituitary system. Sustained high estradiol before ovulation temporarily changes that feedback, helping trigger the LH surge.{" "}<SourceNumbers value={"1"} /></p>
          <CycleFigure name="feedback" />
        </GuideSection>

        <GuideSection id="questions" title="Frequently asked questions">
          <div className={styles.faq}>
            {FAQ.map(({ q, a }) => <details key={q}><summary>{q}</summary><p><CitedAnswer value={a} /></p></details>)}
          </div>
        </GuideSection>
        <GuideSection id="scientific-references" title="Scientific references">
          <h3>How we put this guide together</h3>
          <p>The references explain the biology. The calendar examples use MoodMap’s timing model. The suggestions for partners are written by <Link href="/about#editorial">MoodMap editorial</Link>.</p>
          <p>These {REFERENCES.length} sources include original studies, scientific reviews and specialist medical literature.</p>
          <ol className={science.references}>
            {REFERENCES.map(({ number, author, title, url, note }) => (
              <li key={number} id={`ref-${number}`} value={number}>
                <span className={science.referenceNumber}>{String(number).padStart(2, "0")}</span>
                <div><strong>{author}</strong>{" "}<a href={url} target="_blank" rel="noopener noreferrer">{title}</a>{note && <> {note}</>}</div>
              </li>
            ))}
          </ol>
        </GuideSection>
        <GuideStoreLinks path={SLUG} title="Track her cycle on your phone." subscriptionNote="Free to use. Optional Premium subscription." />
        <GuideRelated items={[
          { href: "/learn/period-tracking-for-men", label: "Period tracking for men" },
          { href: "/learn/support-partner-during-pms", label: "Supporting her during PMS" },
          { href: "/learn/luteal-phase-relationships", label: "The luteal phase in relationships" },
          { href: "/learn/hormones-attraction-and-intimacy", label: "Hormones, attraction and intimacy" },
        ]} />
      </GuideArticle>
    </>
  );
}
