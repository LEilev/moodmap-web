import Link from "next/link";
import { LockScreenExample } from "../CalendarExamples";
import { EarlyStoreLinks, PartnerGuide, guideMetadata } from "../PartnerGuide";

const path = "/learn/track-period-without-sharing-an-app";
const guide = {
  path,
  title: "Can You Track Her Period Without Sharing an App?",
  heading: ["Can you track her period", "without sharing an app?"],
  label: "Privacy and setup",
  description: "Track her period on your own phone with the dates she shares. See how to update them, avoid a shared calendar and hide note text on your lock screen.",
  lead: "Yes. She can keep her app to herself. Agree on what she wants you to remember, where you’ll save it and who else might see a reminder.",
  readingTime: "2 min read",
  downloadTitle: "Keep your own calendar on your phone.",
  action: "Check what’s private",
  art: "solo",
  example: {
    label: "A text you could send",
    title: "“Want me to keep track too?”",
    body: "“I could keep the dates on my phone so we have your usual supplies here when you stay over.”",
  },
  sections: [
    {
      id: "choose-a-setup", label: "What to save", title: "How much do you actually need to save?",
      body: (
        <>
          <p>Start with the job you want to do. If she wants a spare box of tampons at your place, buy her brand and restock when the box runs low. You can do that without saving a single date.</p>
          <p>If you both want to plan ahead, <Link href="/learn/period-tracking-for-men#get-started">set up MoodMap on your phone</Link> with one date she shares. Use the first day of her last period or the day she expects her next one. Her calendar, symptom history and login stay separate.</p>
          <EarlyStoreLinks path={path} placement="solo-after-setup" />
          <p>Saving a reminder in your phone’s calendar? Check the calendar name before you tap Save. “Pick up tampons for Friday” could show up on every phone linked to the family calendar.</p>
        </>
      ),
    },
    {
      id: "update-a-date", label: "Sharing updates", title: "How can she share just the start date?",
      body: (
        <>
          <p>Agree on a simple way for her to share a new date if she wants to. A text is enough.</p>
          <blockquote>“Started yesterday. Can you grab the overnight ones on your way over?”</blockquote>
          <p>Pick up the right box and <Link href="/learn/period-tracking-for-men#update-a-date">update the start date in MoodMap</Link>. The calendar adjusts the next estimate. Each time she shares a new start date, enter that day as day one.</p>
        </>
      ),
    },
    {
      id: "lock-screen", label: "Lock screen", title: "Who else could read the reminder?",
      body: (
        <>
          <p>Your phone lights up at dinner. What can the person next to you read? Try hiding the note below.</p>
          <LockScreenExample />
          <p>Your phone’s notification settings also control what appears on the lock screen.</p>
          <ul>
            <li>On <a href="#source-1">iPhone</a>, look for Show Previews under Notifications and choose When Unlocked or Never.</li>
            <li>On <a href="#source-2">Android</a>, check the lock screen options under Notifications. Available controls vary by phone.</li>
          </ul>
          <p>Anyone who uses your unlocked phone may still see saved notes. On a shared device, agree on what belongs there before saving anything. See <Link href="/privacy-policy#section1">how MoodMap handles data</Link>.</p>
          <p><Link href="/learn/period-tracking-for-men#get-started">Set up MoodMap on your phone →</Link></p>
        </>
      ),
    },
  ],
  faq: [
    {
      q: "How do I keep MoodMap up to date if she uses another app?",
      a: "Her app doesn’t sync with MoodMap. When she tells you her period has started, enter that date on your phone.",
    },
    {
      q: "What if she wants me to stop tracking?",
      a: "Stop tracking, turn off the alerts and remove the dates, notes and reminders you saved about her. Check any separate calendar entries too. You can still keep her favorite supplies on hand.",
    },
    {
      q: "What if we’re avoiding pregnancy?",
      a: "Use contraception every time, including on days outside the estimated fertile window. Pregnancy is possible on those days too. Use MoodMap’s calendar to plan everyday support.",
    },
  ],
  sources: [
    { title: "Apple Support — Change notification settings on iPhone", url: "https://support.apple.com/guide/iphone/change-notification-settings-iph7c3d96bab/ios" },
    { title: "Android Help — Control notifications on Android", url: "https://support.google.com/android/answer/9079661?hl=en" },
  ],
  related: [
    { label: "Compare separate and shared calendars", href: "/learn/best-period-tracking-apps-for-men#compare" },
    { label: "Period tracker for men", href: "/learn/period-tracking-for-men" },
    { label: "How cycle estimates work", href: "/intelligence" },
  ],
};

export const metadata = guideMetadata(guide);

export default function Page() {
  return <PartnerGuide guide={guide} />;
}
