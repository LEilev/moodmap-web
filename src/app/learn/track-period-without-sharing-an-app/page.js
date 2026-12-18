import Link from "next/link";
import { PartnerGuide, guideMetadata } from "../PartnerGuide";

const guide = {
  path: "/learn/track-period-without-sharing-an-app",
  title: "Can You Track Your Partner’s Cycle Without Sharing an App?",
  heading: ["Can I track her cycle", "on my phone alone?"],
  label: "Privacy and setup",
  description: "Track your partner’s cycle with dates she chooses to share. Compare a calendar, MoodMap and linked apps, then check what appears on your lock screen.",
  lead: "Yes. With her okay, you can enter her period start date and usual cycle length in MoodMap on your phone. She can keep using her own app or skip tracking altogether.",
  readingTime: "3 min read",
  action: "Choose a setup",
  art: "solo",
  example: {
    label: "A text you could send",
    title: "“Want me to keep track too?”",
    body: "“I could keep the dates on my phone so we have your usual supplies here when you stay over.”",
  },
  sections: [
    {
      id: "choose-a-setup", label: "Three options", title: "How much do you actually need to share?",
      body: (
        <>
          <p>Start with the job you want to do. If she wants a spare box of tampons at your place, buy her brand and restock when the box runs low. You can do that without saving a single date.</p>
          <ul>
            <li><strong>A personal calendar</strong> works for a simple reminder. Check which calendar you selected before you save it. A family calendar may be visible to everyone in the household.</li>
            <li><strong>MoodMap on your phone</strong> gives you an estimated cycle day and a practical suggestion. There’s no invitation to accept, no linked account and no daily logging for her.</li>
            <li><strong>A linked tracker</strong> makes sense if she wants updates from her app to reach yours automatically. Check together which details the app shares and how she can stop sharing.</li>
          </ul>
        </>
      ),
    },
    {
      id: "update-a-date", label: "Changing dates", title: "What if her period starts earlier than expected?",
      body: (
        <>
          <p>Agree on how you’ll get updates. One couple might settle on a simple text whenever she wants him to update the date.</p>
          <blockquote>“Started yesterday. Can you grab the overnight ones on your way over?”</blockquote>
          <p>Pick up the right box. Then, in MoodMap’s calendar, tap <strong>New period started</strong>, choose yesterday and confirm it as day one. The estimates shift to the new start date. Her usual cycle length stays the same.</p>
          <p>If she skips an update, leave the date alone. A projected start date is still a guess. The next time you make plans, ask what she feels like doing.</p>
        </>
      ),
    },
    {
      id: "lock-screen", label: "Lock screen", title: "Who else could read the reminder?",
      body: (
        <>
          <p>Imagine your phone lighting up on the table at dinner. Before you save a personal reminder, check what someone sitting beside you could read.</p>
          <ul>
            <li>In MoodMap, turn off <strong>Show note text on the lock screen</strong> to hide your wording. Discreet mode also hides note text.</li>
            <li>On <a href="#source-1">iPhone</a>, look for Show Previews under Notifications and choose When Unlocked or Never.</li>
            <li>On <a href="#source-2">Android</a>, check the lock screen options under Notifications. Available controls vary by phone.</li>
          </ul>
          <p>Anyone who uses your unlocked phone may still see saved notes. On a shared device, agree on what belongs there before saving anything. See <Link href="/privacy-policy#section1">how MoodMap handles data</Link>.</p>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "Will MoodMap pick up edits she makes in her app?",
      a: "No. You enter the dates yourself. She can use a different tracker without giving you her login or sending a screenshot of her calendar.",
    },
    {
      q: "What if she wants me to stop tracking?",
      a: "Stop tracking, turn off the alerts and remove the dates, notes and reminders you saved about her. Check any separate calendar entries too. You can still keep her favorite supplies on hand.",
    },
    {
      q: "Can a date estimate tell us when it’s safe to skip contraception?",
      a: "No. MoodMap estimates cycle timing for everyday relationship guidance. It cannot confirm ovulation or identify safe days for unprotected sex.",
    },
  ],
  sources: [
    { title: "Apple Support — Change notification settings on iPhone", url: "https://support.apple.com/guide/iphone/change-notification-settings-iph7c3d96bab/ios" },
    { title: "Android Help — Control notifications on Android", url: "https://support.google.com/android/answer/9079661?hl=en" },
  ],
  related: [
    { label: "MoodMap vs Flo for Partners", href: "/learn/moodmap-vs-flo-for-partners" },
    { label: "Period tracker for men", href: "/learn/period-tracking-for-men" },
    { label: "How cycle estimates work", href: "/intelligence" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
