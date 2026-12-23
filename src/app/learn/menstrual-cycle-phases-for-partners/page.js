import Link from "next/link";
import { ArrowDown } from "lucide-react";
import GuideOpening, { featureClass } from "../GuideOpening";
import WindowPicker from "./WindowPicker";
import GuideArticle, { GuideRelated, GuideSection, GuideStoreLinks, guideStyles as styles } from "../../../components/GuideArticle";
import { pageMetadata, articleJsonLd, breadcrumbJsonLd, faqJsonLd } from "../../seo";
import CycleFigure, { ExampleTimeline } from "./CycleFigure";
import SourceNumbers from "./SourceNumbers";
import { SLUG, TITLE, DESCRIPTION, READING_TIME, REFERENCES, FAQ } from "./guideData";
import science from "./CycleScience.module.css";

export const metadata = pageMetadata({ title: "Menstrual Cycle Phases Guide for Partners", description: DESCRIPTION, path: SLUG });

function CitedAnswer({ value }) {
  return value.split(/(\[\d+(?:(?:[–-]\d+)|(?:,\s*\d+))*\])/g).map((part, index) =>
    part.startsWith("[") ? <SourceNumbers key={index} value={part.slice(1, -1)} /> : part);
}

const contents = [
  { href: "#phase-overview", label: "Two, four or six?" },
  { href: "#everyday-examples", label: "The six cycle windows" },
  { href: "#cycle-variation", label: "A 28-day example" },
  { href: "#biological-rhythm", label: "The biological rhythm" },
  { href: "#hormonal-cocktail", label: "The hormonal cocktail" },
  { href: "#hormonal-signals", label: "The four main hormones" },
  { href: "#support", label: "Timing a conversation" },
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
            lead={<><strong>What changes across her cycle?</strong> Pick a window to see how she might feel and how you can respond.</>}
            actions={<a href="#phase-overview">Two phases, four stages, six windows <ArrowDown size={18} aria-hidden="true" /></a>}>
            <WindowPicker />
          </GuideOpening>
        }>
        <GuideSection id="phase-overview" title="How many phases does the menstrual cycle have?">
          <p>The ovarian cycle has two main phases, follicular and luteal. You may also know the four familiar stages. MoodMap uses six windows to show how things can change within a phase.</p>
          <dl className={science.counts}>
            <div><dt><span>2</span> Ovarian phases</dt>
              <dd>The <strong>follicular phase</strong> begins on the first day of menstruation and ends with ovulation. In the day-based model used here, the <strong>luteal phase</strong> starts the following day and lasts until the next period if pregnancy does not occur. <SourceNumbers value="1, 2" /></dd></div>
            <div><dt><span>4</span> Familiar stages</dt>
              <dd>Menstruation, follicular, ovulation and luteal. The labels describe different aspects of the same cycle. Menstruation overlaps with the start of the follicular phase. Ovulation is the release of an egg. <SourceNumbers value="1, 2" /></dd></div>
            <div><dt><span>6</span> MoodMap windows</dt>
              <dd>We give the days <strong>just after ovulation</strong> and the <strong>PMS window</strong> their own space. The beginning and end of the luteal phase can feel very different. <SourceNumbers value="2, 3, 29" /></dd></div>
          </dl>
          <aside className={science.earlyProduct} aria-label="Cycle tracking for partners">
            <h3>Which window might she be in today?</h3>
            <p>Count the first day of bleeding as Day 1. If her period started seven days ago, today is Day 8. In our 28-day example, that’s the follicular window.</p>
            <p>Only know when she expects her next period? You can use that date too, if she wants to share it. <strong>Today’s full hormone explanation is free.</strong></p>
            <Link href="/learn/period-tracking-for-men#get-started">See the three setup steps →</Link>
            <GuideStoreLinks path={SLUG} compact placement="guide-window-overview" subscriptionNote="Free to use. Optional MoodMap Premium subscription." />
          </aside>
        </GuideSection>

        <GuideSection id="everyday-examples" title={"The Six Cycle Windows Explained"}>
          <p>Pick a window to see which hormones are changing, how she might feel and what you can do to help.</p>
          <CycleFigure name="windows" />
          <h3 id="window-menstruation" className={science.windowHeading}>1. Menstruation — Low Hormones. Active Chemistry.</h3>
          <p className={science.signal}><strong>Biological signal: Low estradiol and progesterone; bleeding begins.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p>The preceding progesterone fall initiates changes in the uterine lining, including inflammation, tissue breakdown and prostaglandin release. Prostaglandins drive uterine contractions; they can also contribute to digestive symptoms.{" "}<SourceNumbers value={"1, 11"} /> Cramps, nausea, bloating, loose stools, headaches and fatigue can overlap.{" "}<SourceNumbers value={"11, 12"} /></p>
          <p>For women who experience PMS, the start of menstruation can also bring emotional relief, even while physical symptoms arrive. Symptoms may take a few days to settle.{" "}<SourceNumbers value={"2, 29"} /></p>
          <p><strong>She may feel emotionally better and physically worse at the same time.</strong></p>
          <p className={science.response}><strong>What this means for you:</strong> Make something easier. Handle dinner, find her heating pad or take care of a task she would otherwise have to organize. A bathroom break may involve much more than you see. Keep the evening flexible and enjoy the company she wants.
            <Link className={science.preview} data-mm-placement="guide-preview" href="/pro#phase-period">Preview the Day 1 notification <span aria-hidden="true">→</span></Link>
          </p>
          <h3 id="window-follicular" className={science.windowHeading}>2. Follicular — The Return of Momentum</h3>
          <p className={science.signal}><strong>Biological signal: Rising estradiol; progesterone remains low.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p>As the dominant follicle develops and menstrual symptoms ease, some women experience renewed energy and motivation.{" "}<SourceNumbers value={"1, 29, 30"} /> Estradiol interacts with reward-related brain systems.{" "}<SourceNumbers value={"7, 13"} /> Brain-imaging experiments have found stronger responses in certain reward circuits during the follicular phase than during the luteal phase.{" "}<SourceNumbers value={"13, 14"} /></p>
          <h4 className={science.subheading}>Excitement vs. Happiness</h4>
          <p>Anticipating something rewarding and enjoying the reward itself are distinct processes in the brain. You can be excited about a trip before it happens, and content when you are finally there.{" "}<SourceNumbers value={"15"} /></p>
          <p>This distinction is useful when thinking about cycle-related changes in motivation. Greater reward responsiveness may make anticipation, plans and new experiences especially interesting, without implying that everyday happiness follows the same pattern.{" "}<SourceNumbers value={"13–15, 30"} /></p>
          <p className={science.response}><strong>What this means for you:</strong> Bring ideas. Take an interest in her ambitions and the things she is excited about. When she tells you about something important to her, give her more than a distracted “nice.” Create something worth remembering together.</p>
          <h3 id="window-ovulation" className={science.windowHeading}>3. Ovulation — When Desire Meets Opportunity</h3>
          <p className={science.signal}><strong>Biological signal: Sustained high estradiol triggers the LH surge; egg release follows.</strong>{" "}<SourceNumbers value={"1"} /></p>
          <p>Estradiol reaches its main peak around the late follicular and periovulatory transition. Progesterone begins rising around ovulation.{" "}<SourceNumbers value={"1–3"} /></p>
          <p>Daily hormone and diary studies have linked higher estradiol and lower progesterone to stronger reported sexual desire.{" "}<SourceNumbers value={"16"} /> Larger diary studies have also found increases in desire for one&apos;s partner and sexual initiation around the fertile window.{" "}<SourceNumbers value={"17"} /> The timing and strength of these changes differ between women.{" "}<SourceNumbers value={"18"} /></p>
          <p className={science.response}><strong>What this means for you:</strong> Bring confidence, humor and initiative. Make time for a good evening, flirt back, hold eye contact and give her a genuine compliment. When attraction is mutual, let her see that you enjoy being wanted.
            <Link className={science.preview} data-mm-placement="guide-preview" href="/pro#phase-ovulation">Preview the ovulation notification <span aria-hidden="true">→</span></Link>
          </p>
          <p><strong>Don&apos;t be a spectator in your own relationship.</strong></p>
          <p><Link href="/learn/hormones-attraction-and-intimacy#attraction">Does her cycle change who she finds attractive?</Link></p>
          <h3 id="window-post-ovulation" className={science.windowHeading}>4. Post-Ovulation — A Different Kind of Pleasure</h3>
          <p className={science.signal}><strong>Biological signal: Estradiol falls from its main peak as progesterone begins to rise.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p>As the corpus luteum develops, the balance of ovarian hormones changes.{" "}<SourceNumbers value={"1–3"} /> Progesterone can be converted into allopregnanolone, a neuroactive steroid that enhances the action of GABA at GABA-A receptors, part of the brain&apos;s inhibitory signaling system.{" "}<SourceNumbers value={"9"} /></p>
          <h4 className={science.subheading}>Affection vs. Heat</h4>
          <p>The initial urge for sex, the enjoyment of intimacy and the desire for emotional closeness are distinct experiences. They need not change together. Research on sexual desire and social affiliation points to different patterns across the cycle.{" "}<SourceNumbers value={"16, 19"} /></p>
          <p>A good night can follow you into the next day. In diary studies of newlywed couples, sexual satisfaction remained elevated for about 48 hours after sex — a phenomenon known as sexual afterglow.{" "}<SourceNumbers value={"20"} /> This is a general relationship finding, not a finding specific to post-ovulation.</p>
          <p className={science.response}><strong>What this means for you:</strong> Do not let romance end when ovulation does. If you shared a wonderful night, kiss her the following morning. Tell her what you are still smiling about. Sometimes the slow burn is every bit as rewarding as the spark.</p>
          <h3 id="window-luteal" className={science.windowHeading}>5. Luteal — The Biology of Closeness</h3>
          <p className={science.signal}><strong>Biological signal: Progesterone approaches its peak and estradiol has a smaller second rise; both decline later.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <h4 className={science.subheading}>The People Who Matter</h4>
          <p>The motivation for social connection can increase during the luteal phase, especially toward people she already feels close to. Within-person fluctuations in progesterone were positively associated with this motivation in some analyses; the inverse association with estradiol was more consistent.{" "}<SourceNumbers value={"19"} /></p>
          <p>The relationship may run both ways. In a randomized experiment involving 160 female students, a conversation designed to build interpersonal closeness produced higher salivary progesterone afterward than a neutral task.{" "}<SourceNumbers value={"21"} /></p>
          <p>Together, these findings suggest a possible feedback loop: hormonal changes may influence the motivation for closeness, and social experiences can influence hormonal responses.{" "}<SourceNumbers value={"19, 21"} /></p>
          <CycleFigure name="closeness" />
          <h4 className={science.subheading}>Relaxed Doesn&apos;t Mean Stress-Resistant</h4>
          <p>A woman can feel genuinely relaxed and affectionate while still finding additional demands difficult. A meta-analysis found a small average increase in cortisol reactivity to acute stress in the luteal phase compared with the follicular phase.{" "}<SourceNumbers value={"22"} /> Physiological stress reactivity and the subjective feeling of stress are related but distinct.{" "}<SourceNumbers value={"28"} /></p>
          <p>Progesterone contributes to the rise in body temperature after ovulation.{" "}<SourceNumbers value={"23"} /> Sleep-spindle activity also increases during the luteal phase. Some women experience poorer sleep as premenstrual symptoms emerge.{" "}<SourceNumbers value={"24"} /></p>
          <p>Energy intake is another interesting difference. A meta-analysis found average daily intake was approximately 168 kcal higher in the luteal phase than the follicular phase.{" "}<SourceNumbers value={"25"} /> That is a difference in food intake, not a prescribed extra calorie requirement or a finding specific to PMS.</p>
          <p className={science.response}><strong>What this means for you:</strong> Make room for the people and experiences that feel good to her. Good food, meaningful conversation, affection and time together can all be valuable. Familiar doesn&apos;t have to mean boring. Familiar can be deeply satisfying.</p>
          <p><Link href="/learn/hormones-attraction-and-intimacy#closeness">Can she want more closeness and less sex?</Link></p>
          <h3 id="window-pms" className={science.windowHeading}>6. PMS — When the Same Load Hits Harder</h3>
          <p className={science.signal}><strong>Biological signal: Estradiol and progesterone decline toward menstruation.</strong>{" "}<SourceNumbers value={"1–3"} /></p>
          <p>PMS, or premenstrual syndrome, describes recurring symptoms that occur before menstruation and improve around or after its onset.{" "}<SourceNumbers value={"2, 29"} /> MoodMap gives the premenstrual symptom window its own place within the luteal phase.</p>
          <p>As progesterone changes, so does exposure to its neuroactive metabolite allopregnanolone. Research into PMDD, a more severe premenstrual disorder, implicates sensitivity to changing ovarian hormone and neurosteroid signals.{" "}<SourceNumbers value={"9, 26"} /> In a hormone-suppression and add-back experiment, symptoms returned when estradiol and progesterone were reintroduced in women with PMDD who had responded to ovarian suppression.{" "}<SourceNumbers value={"26"} /></p>
          <p><strong>Her hormones don&apos;t have to be abnormal for her experience to be difficult.</strong>{" "}<SourceNumbers value={"9, 26"} /></p>
          <p>Irritability, anxiety, low mood, fatigue, headaches, breast tenderness, appetite changes and disrupted sleep can occur together.{" "}<SourceNumbers value={"9, 24, 29"} /> The deadline, the noise, the traffic, the extra decision — the demands of everyday life may be the same, but how manageable they feel can change.{" "}<SourceNumbers value={"28–30"} /> The last straw doesn&apos;t have to weigh much.</p>
          <p className={science.response}><strong>What this means for you:</strong> Take initiative. Sort out dinner, reduce unnecessary noise and stay in command of your own emotions. If a disagreement arises, listen to the concern, take responsibility for your part and say what you need to say without making one problem into three.
            <Link className={science.preview} data-mm-placement="guide-preview" href="/pro#phase-pms">Preview the PMS notification <span aria-hidden="true">→</span></Link>
          </p>
          <p><Link href="/learn/support-partner-during-pms#pms-examples">Try six situations from the PMS window</Link>, from a noisy living room to a dinner reservation that suddenly feels too late.</p>
          <p>If premenstrual symptoms repeatedly disrupt daily life, professional assessment can help identify PMS, PMDD or another condition.{" "}<SourceNumbers value={"29"} /> Severe or disruptive menstrual pain and bleeding also deserve assessment.{" "}<SourceNumbers value={"11, 31"} /></p>
        </GuideSection>
        <GuideSection id="cycle-variation" title="Why the dates move">
          <p>Day one is the first day of her period. The next period starts a new count, even if it comes earlier or later than expected. Cycle length and ovulation timing can vary.{" "}<SourceNumbers value="2, 27" /></p>
          <h3>A 28-day cycle at a glance</h3>
          <p>Here’s how MoodMap groups the days in an example with five days of bleeding and a five-day PMS window. Select a window to see what it means.</p>
          <ExampleTimeline />
          <p>In this example, MoodMap estimates ovulation around day 14. The app groups days 13–15 into a single ovulation window. The <Link href="/learn/fertile-window-explained">fertile window</Link> covers a wider span.</p>
          <p><Link href="/intelligence#model-fit">See how MoodMap uses her dates to estimate each cycle window.</Link></p>
        </GuideSection>

        <GuideSection id="biological-rhythm" title={"The Biological Rhythm"}>
          <p><strong>Build. Release. Prepare. Maintain. Reset.</strong></p>
          <p>During the follicular phase, the ovaries develop follicles, one typically becomes dominant, and rising estradiol helps rebuild the uterine lining. Sustained high estradiol leads to a surge in luteinizing hormone (LH), setting egg release in motion.{" "}<SourceNumbers value={"1, 3"} /></p>
          <p>During the luteal phase, the remaining follicular cells form the corpus luteum, a temporary gland that produces progesterone and estradiol. The uterine lining becomes receptive to implantation. If pregnancy is not established, the corpus luteum regresses, ovarian hormone levels decline and menstruation begins again.{" "}<SourceNumbers value={"1, 3"} /></p>
          <CycleFigure name="rhythm" />
        </GuideSection>

        <GuideSection id="hormonal-cocktail" title={"The Hormonal Cocktail"}>
          <p>Most of us are familiar with how hormones influence the way we feel.</p>
          <p><strong>Cortisol</strong> is associated with the feeling of stress and the body’s stress response.{" "}<SourceNumbers value={"4, 28"} /><br />
            <strong>Melatonin</strong> promotes the feeling of sleepiness.{" "}<SourceNumbers value={"5"} /><br />
            <strong>Ghrelin</strong> stimulates the feeling of hunger.{" "}<SourceNumbers value={"6"} /></p>
          <p>Estradiol and progesterone are no exception.</p>
          <p>Although primarily known for their roles in reproduction, these hormones also influence signaling systems involving dopamine and serotonin{" "}<SourceNumbers value={"7, 10, 13"} />, as well as glutamate{" "}<SourceNumbers value={"8"} /> and GABA{" "}<SourceNumbers value={"9"} /> — chemical messengers involved in motivation, reward, emotional well-being, learning, memory and stress regulation.</p>
          <p><strong>Hormones have effects of their own, but they also work in combination. Together, they can influence the way we feel and respond in ways that depend on their particular combination.</strong>{" "}<SourceNumbers value={"10, 13, 30"} /></p>
          <p>Rising estradiol in the presence of low progesterone creates a different biological environment from the one that develops in mid-luteal, when both hormones are elevated. The picture changes again when their levels decline before menstruation.{" "}<SourceNumbers value={"2, 3"} /></p>
          <p>Her quality of sleep, workload, relationships, previous experiences and the demands of everyday life also shape her psychological state. Hormonal changes can influence how the brain processes and responds to these experiences.{" "}<SourceNumbers value={"7, 13, 28, 30"} /></p>
          <p>A conversation, a romantic gesture, an unexpected change of plans or a stressful situation may therefore be experienced differently at different points in her cycle.{" "}<SourceNumbers value={"18, 22, 26, 30"} /></p>
          <p><strong>The same invitation can feel exciting one day and exhausting another.</strong></p>
          <p>MoodMap helps you recognize the difference. If she’s looking forward to seeing you but a night out sounds exhausting, bring dinner to her.</p>
          <h3 className={science.windowHeading}>Same hormones. Different combinations.</h3>
          <p>The following profiles illustrate how the hormonal environment evolves. Notice the steep estradiol rise before egg release, the progesterone rise afterward, and the different balance of both hormones in the middle of the luteal phase.{" "}<SourceNumbers value={"2, 3"} /></p>
          <CycleFigure name="cocktail" />
          <CycleFigure name="context" />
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

        <GuideSection id="support" title="How can I put this into practice?">
          <h3>Timing a difficult conversation</h3>
          <p>You need to sort out the weekend. She walks in after work, drops her bag and goes straight for the couch. Before you ask her to make three decisions, work out which one actually needs an answer tonight.</p>
          <p className={science.response}>“I need to give the sitter an answer by seven. Are we still on for Saturday? I can sort out the rest tomorrow.”</p>
          <p>If you agree to talk tomorrow, bring it up yourself. For a conversation that’s already getting heated, see <Link href="/learn/support-partner-during-pms#what-to-avoid">how to take a break and come back to the issue</Link>.</p>
          <p>MoodMap Free lets you preview today’s <strong>Daily Brief</strong> and <strong>Risk Assessment</strong>. See how the day might feel for her and what you could misread. The <strong>Command Deck</strong> gives you a free Move each day with the full WHY behind it. <Link href="/pro#compare">Compare Free and Premium</Link>.</p>
          <GuideStoreLinks path={SLUG} placement="guide-inline" title="Read today’s hormone explanation for free." subscriptionNote="Free to use. Optional MoodMap Premium subscription." />
        </GuideSection>
        <GuideSection id="questions" title="Frequently Asked Questions">
          <div className={styles.faq}>
            {FAQ.map(({ q, a }) => <details key={q}><summary>{q}</summary><p><CitedAnswer value={a} /></p></details>)}
          </div>
        </GuideSection>
        <GuideSection id="scientific-references" title="Scientific References">
          <p>These {REFERENCES.length} sources include original studies, scientific reviews and specialist medical literature. MoodMap draws on this research to explain the biology behind everyday moments.</p>
          <ol className={science.references}>
            {REFERENCES.map(({ number, author, title, url, note }) => (
              <li key={number} id={`ref-${number}`} value={number}>
                <span className={science.referenceNumber}>{String(number).padStart(2, "0")}</span>
                <div><strong>{author}</strong>{" "}<a href={url} target="_blank" rel="noopener noreferrer">{title}</a>{note && <> {note}</>}</div>
              </li>
            ))}
          </ol>
          <p className={styles.finePrint}>Published by MoodMap editorial. <Link href="/about#editorial">How we write our guides.</Link></p>
        </GuideSection>
        <GuideStoreLinks path={SLUG} title="See what today might bring." subscriptionNote="Free to use. Optional MoodMap Premium subscription." />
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
