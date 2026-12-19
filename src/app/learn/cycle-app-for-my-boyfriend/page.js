import Link from "next/link";
import { HisPhoneExample } from "../CalendarExamples";
import MessageCard from "../MessageCard";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const tracker = "/learn/period-tracking-for-men";
const guide = {
  path: "/learn/cycle-app-for-my-boyfriend",
  title: "Is There an App to Help My Boyfriend Understand My Cycle?",
  heading: ["A cycle app", "for my boyfriend?"],
  label: "Choosing an app for him",
  description: "He can get daily cycle insights and period reminders on his own phone. See what MoodMap sends him, what stays private and how to suggest it.",
  lead: <><strong>Yes. He can use MoodMap on his own phone.</strong> If you choose to share your period start date and usual cycle length, he can get daily insights and practical ideas. You can keep your own app.</>,
  readingTime: "2 min read",
  art: "pair",
  action: "See what he gets",
  example: {
    label: "The text you want to get",
    title: "“I stopped at the pharmacy.”",
    body: "“Got the ones with wings this time. And I remembered the chocolate.”",
  },
  sections: [
    {
      id: "how-it-works", label: "On his phone", title: "How does he follow my cycle without linking accounts?",
      body: <>
        <p>He installs MoodMap and enters the first day of your last period and your usual cycle length. The calendar estimates where you are in your cycle. The daily explanation connects the expected hormone pattern to things you might notice, like a change in energy.</p>
        <p>He gets one practical suggestion each day for free. If you’ve told him what helps, he can save his own idea too. “Check the bathroom cabinet before grocery day” might do more for you than another “How are you feeling?” text.</p>
        <p>His calendar follows the dates he enters. If your next period starts early or late, he can update the date when you tell him. <Link href="/learn/track-period-without-sharing-an-app#update-a-date">Here’s one way to keep that simple.</Link></p>
      </>,
    },
    {
      id: "reminders", label: "Tips and alerts", title: "Can he get a notification before my period?",
      body: <>
        <p><strong>Yes. Premium includes optional Cycle alerts.</strong> He can get a heads-up before your estimated PMS window starts.</p>
        <h3>What will he actually see?</h3>
        <p>You tell him which pads to buy. He writes it down. Compare that reminder with the two alerts MoodMap can send him.</p>
        <HisPhoneExample />
        <p><a href="#send">See the message you can send him →</a></p>
        <h3>What does he get for free?</h3>
        <p>He chooses the time and days for a daily insight on his phone. He can open MoodMap for one free Move and the reason it helps. With Premium, a practical tip appears in the daily notification too. <a href="#source-3">[3]</a> <Link href="/pro#phase-pms" data-mm-placement="guide-preview">Compare Free and Premium daily notifications during PMS →</Link></p>
        <h3>Can he set his own reminders?</h3>
        <p>Yes. He can save up to three notes and set one-time reminders for free. If he wants the pharmacy reminder again, Premium lets him repeat it next cycle or every cycle on the same day of that phase, when it exists. <Link href="/pro#compare">See the full comparison</Link>.</p>
      </>,
    },
    {
      id: "send", label: "Send him the setup", title: "How do I suggest it without managing another app for him?",
      body: <>
        <p>The link takes him straight to the three setup steps. You can decide together which dates to share when he’s ready.</p>
        <MessageCard message="Would you try this on your phone? I can tell you which dates I’m happy to share. Could you take care of the setup?" href={tracker + "#get-started"} />
      </>,
    },
    {
      id: "privacy", label: "What stays private", title: "Can he see my symptoms or my private period log?",
      body: <>
        <p>MoodMap uses what he enters on his own phone. Your Flo account, symptom log and private notes stay separate. Talk about what he’ll save and who can read his notification previews. Both iPhone and Android have <Link href="/learn/track-period-without-sharing-an-app#lock-screen">lock screen controls</Link>. <a href="#source-1">[1]</a> <a href="#source-2">[2]</a></p>
        <h3>What if I want support without tracking?</h3>
        <p>You can send a guide without sharing any dates.</p>
        <MessageCard label="A guide without tracking" message="I’d like to keep my dates private. These ideas are pretty close to what I mean when I say I need a hand. Could we pick one together?" href="/learn/support-partner-during-pms#what-helps" />
      </>,
    },
  ],
  faq: [
    { q: "Do we both need to install MoodMap?", a: "No. He can use it on his own iPhone or Android phone. You can keep your current tracker or use no app at all." },
    { q: "Will my boyfriend get a notification as soon as I log a period in Flo?", a: "Your trackers work separately. He updates the start date in MoodMap when you choose to tell him." },
    { q: "What if I change my mind about sharing dates?", a: "Tell him you want to stop. Ask him to turn off alerts and remove saved dates, reminders and notes about you, including any copies in a separate calendar." },
    { q: "What if he already knows when my period is coming?", a: "Tell him one thing you’d love him to handle on his own. He can use his phone to remember the plan. The part you’ll notice is whether he follows through." },
  ],
  sources: [
    { title: "Apple Support — Change notification settings on iPhone", url: "https://support.apple.com/guide/iphone/change-notification-settings-iph7c3d96bab/ios" },
    { title: "Android Help — Control notifications on Android", url: "https://support.google.com/android/answer/9079661?hl=en" },
    { title: "MoodMap — Free and Premium features", url: "https://moodmap-app.com/pro" },
  ],
  related: [
    { href: "/learn/explain-pms-to-your-boyfriend", label: "How to explain PMS to him" },
    { href: "/learn/help-without-asking", label: "When you’re tired of reminding him" },
    { href: "/learn/moodmap-vs-flo-for-partners", label: "MoodMap or Flo for Partners?" },
  ],
};

export const metadata = guideMetadata(guide);
export default function Page() {
  return <PartnerGuide guide={guide} />;
}
