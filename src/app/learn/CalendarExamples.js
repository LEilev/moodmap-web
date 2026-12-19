import Image from "next/image";
import { Bell, CalendarDays, Clock3, Eye, EyeOff } from "lucide-react";
import { DAILY_EXAMPLES, PMS_ALERT, PRIVATE_REMINDER, REMINDER_TITLE, SHOW_NOTE_TEXT } from "../../lib/notification-examples.mjs";
import ExampleTabs from "./ExampleTabs";
import ui from "./CalendarExamples.module.css";

// Each example uses fixed content. There are no saved dates, reminders or settings here.
export function Example({ name, title, children }) {
  return (
    <figure className={ui.example} data-calendar-example={name}>
      <figcaption>
        <Image src="/favicon-96x96.png" width={26} height={26} alt="" unoptimized />
        MoodMap
        <span>{title}</span>
      </figcaption>
      {children}
    </figure>
  );
}

function LockScreenNote({ visible }) {
  const Icon = visible ? Eye : EyeOff;
  return (
    <div className={ui.paper}>
      <div className={ui.label}><Icon size={17} aria-hidden="true" /> {REMINDER_TITLE} · 5:30 PM</div>
      <div className={ui.headline}>{visible ? "Pick up the overnight pads." : PRIVATE_REMINDER}</div>
    </div>
  );
}

export function LockScreenExample() {
  const label = SHOW_NOTE_TEXT;
  return (
    <Example name="lock-screen" title="Lock screen example">
      <div className={ui.prompt}>{label}</div>
      <ExampleTabs id="lock-screen-preview" label={label} options={[
        { label: "On", content: <LockScreenNote visible /> },
        { label: "Off", content: <LockScreenNote visible={false} /> },
      ]} />
      <p className={ui.hint}>This preview won’t change your settings. In MoodMap, switching this off or using Discreet mode hides the note text.</p>
    </Example>
  );
}

const week = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function CalendarWeek({ days }) {
  const friday = week.indexOf("Fri");
  const start = friday - days;
  return (
    <div className={ui.paper}>
      <div className={ui.week} aria-hidden="true">
        {week.map((name, index) => (
          <span key={name} className={index === friday ? ui.period : index >= start && index < friday ? ui.pms : undefined}>
            {name}
          </span>
        ))}
      </div>
      <dl className={ui.legend}>
        <div><dt>Estimated PMS window</dt><dd>{week[start]} – Thu</dd></div>
        <div><dt>Expected period</dt><dd>Friday</dd></div>
      </dl>
    </div>
  );
}

export function PmsWindowExample() {
  return (
    <Example name="pms-window" title="PMS window example">
      <div className={ui.prompt}>Your period is due Friday. When do the rough days usually start?</div>
      <ExampleTabs id="pms-window-preview" label="Days before the expected period" options={
        [3, 5].map(days => ({ label: days + " days", content: <CalendarWeek days={days} /> }))
      } />
      <p className={ui.hint}>He can adjust the PMS window for free to match the timing you describe. You decide which dates to share. The texts above don’t include dates or set up alerts.</p>
    </Example>
  );
}

export function RepeatExample() {
  return (
    <Example name="repeat" title="His reminder · Example">
      <div className={ui.paper}>
        <div className={ui.label}><CalendarDays size={17} aria-hidden="true" /> Period · Day 1</div>
        <div className={ui.headline}>Check the freezer. If we’re out, pick up dinner on the way home.</div>
        <div className={ui.time}><Clock3 size={16} aria-hidden="true" /> Remind me <b>4:30 PM</b></div>
      </div>
      <div className={ui.prompt}>Repeat</div>
      <ExampleTabs id="repeat-preview" label="Repeat this personal reminder" initial={2} options={[
        { label: "Off", content: <div><strong>Free</strong> · He gets one reminder on the date he chose. He can save up to three notes, each with its own reminder.</div> },
        { label: "Next cycle", content: <div><strong>Premium</strong> · Remind him once more on the day your next period is expected to start.</div> },
        { label: "Every cycle", content: <div><strong>Premium</strong> · Bring it back on the expected first day of each period, even if that falls on a different weekday.</div> },
      ]} />
      <p className={ui.hint}>Repeats follow the same day of the phase whenever that day exists. He updates the start date when you share it.</p>
    </Example>
  );
}

function Alert({ label, message, premium = false }) {
  return (
    <div className={ui.paper}>
      <div className={ui.label}><Bell size={16} aria-hidden="true" />{label}</div>
      <div className={ui.headline}>{message.hook}</div>
      <div className={ui.message}>{premium ? message.body + "\n" + message.premiumAddition : message.body}</div>
    </div>
  );
}

export function HisPhoneExample() {
  return (
    <Example name="on-his-phone" title="On his phone · Examples">
      <ExampleTabs id="his-phone-preview" label="What he can see on his phone" options={[
        {
          label: "His note",
          content: (
            <>
              <div className={ui.paper}>
                <div className={ui.label}><Clock3 size={16} aria-hidden="true" /> Personal reminder · Written by him</div>
                <div className={ui.headline}>{REMINDER_TITLE}</div>
                <div>Pads with wings. Her usual chocolate. Pick them up on the way home.</div>
              </div>
              <p className={ui.hint}>He can save up to three notes for free, each with an optional one-time reminder. Premium lets him repeat reminders by cycle.</p>
            </>
          ),
        },
        {
          label: "Daily",
          content: (
            <>
              <Alert label="Daily insight · Free" message={DAILY_EXAMPLES.period} />
              <p className={ui.hint}>In the app, he gets today’s full hormone explanation and one Move with its WHY for free. Premium adds a tip to the notification.</p>
            </>
          ),
        },
        {
          label: "Cycle alert",
          content: (
            <>
              <Alert label="Optional · Premium" message={PMS_ALERT} premium />
              <p className={ui.hint}>This date is an example. He can adjust the estimated PMS window to fit the timing you describe.</p>
            </>
          ),
        },
      ]} />
    </Example>
  );
}
