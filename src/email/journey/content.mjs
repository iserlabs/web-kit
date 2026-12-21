// What each guest email after a direct booking SAYS, for any brand and any stay. folio.mjs decides
// how it is drawn. Approved by Jake on 2026-12-21 ("Approve all five"): plain words, no
// exclamation marks, no long dashes, no reply-time promise, and no door code before check-in day.

const H = 3600 * 1000;

function parts(iso, tz, opts) {
  return new Intl.DateTimeFormat("en-US", { timeZone: tz, ...opts }).format(new Date(iso));
}

export function clock(tz) {
  return {
    weekday: (d) => parts(d, tz, { weekday: "long" }),
    wd: (d) => parts(d, tz, { weekday: "short" }),
    monthDay: (d) => parts(d, tz, { month: "long", day: "numeric" }),
    mon: (d) => parts(d, tz, { month: "short" }),
    monDay: (d) => parts(d, tz, { month: "short", day: "numeric" }),
    day: (d) => parts(d, tz, { day: "numeric" }),
    year: (d) => parts(d, tz, { year: "numeric" }),
    time: (d) => parts(d, tz, { hour: "numeric", minute: "2-digit", hour12: true }),
    shift: (d, hours) => new Date(new Date(d).getTime() + hours * H).toISOString(),
  };
}

const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const listSentence = (xs) =>
  xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")}, and ${xs[xs.length - 1]}`;
export const telLink = (b) => `[${b.phone}](tel:${b.tel})`;
export const mapLink = (q, label) =>
  `[${label}](https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)})`;

/** The shared facts every email of one stay carries. */
function base(brand, stay) {
  const c = clock(stay.timeZone ?? brand.timeZone);
  const nights = Math.round(
    (new Date(stay.checkOut).getTime() - new Date(stay.checkIn).getTime() + 6 * H) / (24 * H),
  );
  const codesDay = stay.checkIn.slice(0, 10);
  // When the codes go out on check-in day: the site's real automation, 12:00 PM unless set.
  const codesAt = `${codesDay}T${stay.codesHour ?? "12:00"}:00${stay.checkIn.slice(19)}`;
  const hold = brand.hold
    ? {
        amount: brand.hold.amount,
        at: c.shift(stay.checkIn, -brand.hold.hoursBefore),
        release: c.shift(stay.checkIn, brand.hold.releaseHoursAfter),
      }
    : null;
  let cancel = null;
  if (brand.cancellation) {
    const a = new Date(c.shift(stay.bookedAt, brand.cancellation.refundWithinHours));
    const b = new Date(c.shift(stay.checkIn, -24 * brand.cancellation.refundDaysBefore));
    const until = (a > b ? a : b).toISOString();
    cancel = `Full refund if you cancel by ${c.wd(until)}, ${c.monDay(until)}, ${c.time(until)}. After that, the stay is not refundable.`;
  }
  const reg = stay.registration;
  const regAction =
    reg.name === "check-in form" ? "Finish my check-in form" : "Complete my registration";
  // A stay whose codes another system sends (codes: []) names how many with codeWord.
  const codeWord = stay.codeWord ?? (stay.codes.length === 1 ? "code" : "codes");
  return { c, nights, codesAt, hold, cancel, reg, regAction, codeWord };
}

function footer(brand, stay) {
  return {
    help: `Questions? Reply to this email or call ${telLink(brand)}.`,
    name: brand.legalName ?? brand.name,
    address: brand.address,
    site: `[${brand.siteLabel}](${brand.site})`,
    confirmation: `Confirmation ${stay.confirmation}`,
  };
}

export const KINDS = ["booked", "before", "nudge", "codes", "after"];

export const WHEN = {
  booked:
    "Minutes after the card is charged. Website bookings: at booking. Phone or invoice bookings: when the payment lands.",
  before: "3 days before check-in, 10:00 AM. A booking made inside 3 days skips it.",
  nudge: "Check-in day, 8:00 AM, only if the registration is still not done.",
  codes:
    "Check-in day, 12:00 PM, once registration and payment are in. Finished later: the minute it is done.",
  after: "Checkout day, 2:00 PM.",
};

export function compose(kind, brand, stay) {
  const k = base(brand, stay);
  const { c, nights, codesAt, hold, cancel, reg, regAction, codeWord } = k;
  const first = stay.guest.first;
  const inDay = c.weekday(stay.checkIn);
  const place = stay.placeName ?? brand.name;
  const sameMonth = c.mon(stay.checkIn) === c.mon(stay.checkOut);
  const span = `${c.monDay(stay.checkIn)} to ${sameMonth ? c.day(stay.checkOut) : c.monDay(stay.checkOut)}`;
  const nightsLine = `${nights} night${nights === 1 ? "" : "s"}`;
  const guide = { label: `Open ${stay.property.guideLabel}`, href: stay.property.guideUrl };
  const where = mapLink(
    stay.property.mapQuery,
    [stay.property.street, stay.property.cityLine].filter(Boolean).join(", "),
  );
  const regAsks = stay.registration.asks;
  const out = {
    kind,
    when: WHEN[kind],
    brand,
    stay,
    first,
    footer: footer(brand, stay),
    photo: stay.property.photo,
    hostLine:
      kind === "booked" && stay.hostedBy
        ? `${stay.unit.label} in ${stay.property.town}, hosted by ${stay.hostedBy}.`
        : null,
  };

  if (kind === "booked") {
    return {
      ...out,
      subject: `Booked and paid: ${stay.unit.label}, ${span}`,
      preheader: `One step left before your ${codeWord} can go out: your ${reg.name}.`,
      status: { label: `Booked and paid, ${stay.paid.amount}`, tone: "positive" },
      headline: `${first}, you're booked.`,
      dates: {
        in: {
          label: "Arrive",
          weekday: inDay,
          wd: c.wd(stay.checkIn),
          monDay: c.monDay(stay.checkIn),
          day: c.day(stay.checkIn),
          mon: c.mon(stay.checkIn),
          year: c.year(stay.checkIn),
          time: `from ${c.time(stay.checkIn)}`,
        },
        out: {
          label: "Leave",
          weekday: c.weekday(stay.checkOut),
          wd: c.wd(stay.checkOut),
          monDay: c.monDay(stay.checkOut),
          day: c.day(stay.checkOut),
          mon: c.mon(stay.checkOut),
          year: c.year(stay.checkOut),
          time: `by ${c.time(stay.checkOut)}`,
        },
        nights: nightsLine,
        guests: `${stay.guests} guest${stay.guests === 1 ? "" : "s"}`,
        unit: stay.unit.label,
      },
      sentence: `${c.weekday(stay.checkIn)}, ${c.monthDay(stay.checkIn)}, to ${c.weekday(stay.checkOut)}, ${c.monthDay(stay.checkOut)}`,
      place: `${stay.unit.label}, ${where}`,
      where,
      paid: {
        label: "Paid in full",
        line: stay.paid.card
          ? `${stay.paid.amount} on ${stay.paid.card}, ${c.monthDay(stay.bookedAt)}.`
          : `${stay.paid.amount}, ${c.monthDay(stay.bookedAt)}.`,
      },
      action: {
        heading: `One step left: your ${reg.name}`,
        body: `We ask every guest who books direct for ${listSentence(regAsks.map(lowerFirst))}. Your door ${codeWord} can't go out until it's done.`,
        label: regAction,
        href: reg.url,
      },
      timelineHeading: "What happens next",
      timeline: [
        { when: "Today", text: `Complete your ${reg.name}.` },
        ...(hold
          ? [
              {
                when: `${c.wd(hold.at)}, ${c.monDay(hold.at)}, ${c.time(hold.at)}`,
                short: [`${c.wd(hold.at)}, ${c.monDay(hold.at)}`, c.time(hold.at)],
                text: `We place a ${hold.amount} refundable hold on your card. It's released 3 days after check-in.`,
              },
            ]
          : []),
        {
          when: `${c.wd(codesAt)}, ${c.monDay(codesAt)}, ${c.time(codesAt)}`,
          short: [`${c.wd(codesAt)}, ${c.monDay(codesAt)}`, c.time(codesAt)],
          text: stay.codesWhat,
        },
        {
          when: `${c.wd(stay.checkIn)}, ${c.monDay(stay.checkIn)}, ${c.time(stay.checkIn)}`,
          short: [`${c.wd(stay.checkIn)}, ${c.monDay(stay.checkIn)}`, c.time(stay.checkIn)],
          text: stay.checkInNote,
        },
      ].map((s, i) => (i === 0 ? { ...s, short: ["Today", "Now"] } : s)),
      factsHeading: "Good to know",
      facts: [
        stay.unit.floor && { label: stay.unit.floorLabel ?? "Your room", value: stay.unit.floor },
        { label: "Parking", value: stay.parkingShort },
        stay.rules && { label: "House rules", value: stay.rules },
        cancel && { label: "Cancellation", value: cancel },
      ].filter(Boolean),
      receipt: {
        heading: "Receipt",
        rows: stay.receipt,
        total: ["Total paid", stay.paid.amount],
        note: stay.paid.card
          ? `Charged to ${stay.paid.card} on ${c.monthDay(stay.bookedAt)}.`
          : `Paid on ${c.monthDay(stay.bookedAt)}.`,
      },
      links: [
        { label: `Read ${stay.property.guideLabel}`, href: stay.property.guideUrl },
        stay.calendarUrl && { label: "Add to calendar", href: stay.calendarUrl },
        ...(stay.moreLinks ?? []),
      ].filter(Boolean),
    };
  }

  if (kind === "before") {
    const done = reg.done;
    return {
      ...out,
      subject: `${inDay} at ${place}: how to get in`,
      preheader: `${stay.wayInShort} Your ${codeWord} arrive ${inDay} at ${c.time(codesAt)}.`,
      status: { label: "In 3 days", tone: "neutral" },
      headline: `See you ${inDay}, ${first}.`,
      lead: `Check-in from ${c.time(stay.checkIn)} on ${inDay}, ${c.monthDay(stay.checkIn)}, at ${where}. Here is the way in.`,
      arrivalHeading: "The way in",
      arrival: stay.arrival,
      // done === null: the site cannot tell whether the guest finished it, so say neither.
      regStatus:
        done === null
          ? {
              tone: "neutral",
              label: cap(reg.name),
              text: `Your ${codeWord} arrive ${inDay} at ${c.time(codesAt)}, once it's done.`,
            }
          : done
            ? {
                tone: "positive",
                label: `${cap(reg.name)} done`,
                text: `Your ${codeWord} arrive ${inDay} at ${c.time(codesAt)}.`,
              }
            : {
                tone: "warn",
                label: `${cap(reg.name)} not done`,
                text: `Your ${codeWord} can't go out until it is.`,
              },
      tracker: tracker(c, stay, done === true, codesAt),
      notes: [
        hold &&
          `On ${c.weekday(hold.at)} at ${c.time(hold.at)}, a ${hold.amount} refundable hold goes on your card.`,
      ].filter(Boolean),
      aside: stay.perk,
      action: done
        ? guide
        : { label: done === null ? `Open my ${reg.name}` : regAction, href: reg.url },
      // With the form still open the button is the form, so the guide rides as a link under it.
      guideLink: done ? null : guide,
    };
  }

  if (kind === "nudge") {
    return {
      ...out,
      subject: `Your ${codeWord} are waiting on your ${reg.name}`.replace("code are", "code is"),
      preheader: `Finish it and your ${codeWord} go out at ${c.time(codesAt)} today.`.replace(
        "code go",
        "code goes",
      ),
      status: { label: `${cap(reg.name)} not done`, tone: "warn" },
      headline:
        `${first}, your ${codeWord} go out at ${c.time(codesAt)} today, once your ${reg.name} is done.`.replace(
          "code go",
          "code goes",
        ),
      deadline: {
        label: `${cap(codeWord)} go out`.replace("Code go", "Code goes"),
        time: c.time(codesAt),
        day: `today, ${inDay}, ${c.monthDay(stay.checkIn)}`,
        sub: `If you finish after ${c.time(codesAt)}, they go out the minute you submit it.`,
      },
      tracker: tracker(c, stay, false, codesAt),
      asksHeading: "It asks for",
      asks: regAsks,
      action: { label: regAction, href: reg.url },
      help: `Trouble with the form? Call ${telLink(brand)}.`,
    };
  }

  if (kind === "codes") {
    return {
      ...out,
      subject: `Your ${codeWord} for ${stay.unit.label}, working from ${c.time(stay.checkIn)}`,
      preheader: `They work from ${c.time(stay.checkIn)} today.${stay.wifi ? " Wi-Fi and checkout are inside too." : " Checkout is inside too."}`,
      status: { label: `Today, ${inDay}, ${c.monthDay(stay.checkIn)}`, tone: "neutral" },
      headline: `Welcome, ${first}. Here ${stay.codes.length === 1 ? "is your code" : "are your codes"}.`,
      codes: stay.codes,
      keyLink: stay.keyLink ?? null,
      codesNote:
        stay.codesNote ??
        `${stay.codes.length === 1 ? "It works" : "They work"} from ${c.time(stay.checkIn)} today. Keep ${stay.codes.length === 1 ? "it" : "them"} to yourself.`,
      arrivalHeading: "The way in",
      arrival: stay.arrival,
      wifi: stay.wifi,
      trouble: stay.codeTrouble.replace("{phone}", telLink(brand)),
      checkout: `${c.weekday(stay.checkOut)} by ${c.time(stay.checkOut)}.${stay.checkoutSteps ? ` ${stay.checkoutSteps}` : ""}`,
      rules: stay.rules,
      action: guide,
    };
  }

  if (kind === "after") {
    return {
      ...out,
      subject: `How was your ${nights === 1 ? "night" : "stay"} at ${place}?`,
      preheader: "One tap to rate it. If anything fell short, it comes straight to us.",
      status: { label: "Checked out", tone: "neutral" },
      headline: `Thanks for staying with us, ${first}. How was it?`,
      rating: {
        ask: "Tap a number.",
        low: "Poor",
        high: "Excellent",
        urls: [1, 2, 3, 4, 5].map((n) => stay.ratingUrl(n)),
      },
      notes: [
        hold &&
          `Your ${hold.amount} hold is released on ${c.weekday(hold.release)}, ${c.monthDay(hold.release)}.`,
        brand.rateNote && brand.rateNote.replace("Our website", `[Our website](${brand.site})`),
      ].filter(Boolean),
    };
  }
  throw new Error(`unknown kind ${kind}`);
}

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function tracker(c, stay, regDone, codesAt) {
  return [
    { label: "Booked", state: "done" },
    { label: "Paid", state: "done" },
    { label: "Registered", state: regDone ? "done" : "open" },
    { label: "Codes", state: "waiting", when: `${c.wd(codesAt)} 12 PM` },
  ];
}
