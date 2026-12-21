import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { lintMessage } from "../index.mjs";
import * as F from "./fixtures.mjs";
import { KINDS, renderGuestEmail } from "./index.mjs";

const SETS = [
  ["columbus", F.columbus, F.columbus52406],
  ["roamNorth", F.roamNorth, F.rnsAvenue202],
  ["ohh", F.ohh, F.ohhChezCeci],
  ["palisade", F.palisade, F.palisadeLydecker],
] as const;

// Every approved render, locked. Jake approved the Folio look and these words on 2026-12-21 for
// Columbus, Roam North Stays and Owner Hosted Homes. A change here is a change to what guests see:
// show him the before and after, then update the hash. 2026-12-21: "before" gained the street
// address and the guide link under the form button (gaps found on the before/after board).
const APPROVED: Record<string, string> = {
  "columbus.booked": "df5350f112a29a48",
  "columbus.before": "8b08112547e78d8d",
  "columbus.nudge": "54492df96ff067b1",
  "columbus.codes": "9d44acfc9a7112dc",
  "columbus.after": "9b062f7d129ac871",
  "roamNorth.booked": "49be398bfc5eecfb",
  "roamNorth.before": "acad03567a591b3f",
  "roamNorth.nudge": "64cf1c951c3ba5ea",
  "roamNorth.codes": "4fa92ed1e9d260cf",
  "roamNorth.after": "a41b70960eaedc1e",
  "ohh.booked": "dd1420e95042ac00",
  "ohh.before": "31b1ff30a11c30d0",
  "ohh.nudge": "51386fc1e1496352",
  "ohh.codes": "3917dd826ed4b266",
  "ohh.after": "86ff9ed6162e3391",
  "palisade.booked": "2544c144bf7cddd7",
  "palisade.before": "4670689fc7e331a2",
  "palisade.nudge": "3c127f36bcddbe9d",
  "palisade.codes": "5bb1ee558c69d6c6",
  "palisade.after": "61dd50428074d09e",
};

const hash = (s: string) => createHash("sha256").update(s).digest("hex").slice(0, 16);

describe("guest journey emails", () => {
  for (const [name, brand, stay] of SETS) {
    for (const kind of KINDS) {
      const e = renderGuestEmail(kind, brand, stay);

      it(`${name} ${kind}: matches the approved render`, () => {
        expect(hash(e.html)).toBe(APPROVED[`${name}.${kind}`]);
      });

      it(`${name} ${kind}: passes the house email lint`, () => {
        // subject-shape: these subjects state the news ("Booked and paid: ...") by Jake's 12/21 pick,
        // not the "Business | what | name" shape of a receipt. img-alt: the lockup mark is
        // decorative (alt=""), the brand name follows it in live type. phone: every email carries the
        // guest line, (646) 631-1343, the business number on all three sites; Jake's own cell is
        // banned outright below.
        const found = lintMessage(e, {
          allow: ["subject-shape", "img-alt", "phone"],
          bannedPhones: ["2013215446"],
        });
        expect(found).toEqual([]);
      });

      it(`${name} ${kind}: no long dash, no exclamation mark`, () => {
        for (const s of [e.subject, e.preheader, e.text]) {
          expect(s).not.toMatch(/[\u2014\u2013!]/);
        }
      });

      it(`${name} ${kind}: the plain-text part carries the phone and confirmation`, () => {
        expect(e.text).toContain(brand.phone);
        expect(e.text).toContain(stay.confirmation);
      });

      it(`${name} ${kind}: door codes appear only in the codes email`, () => {
        for (const c of stay.codes) {
          const shows = e.html.includes(`>${c.code}<`) || e.text.includes(`: ${c.code}`);
          expect(shows).toBe(kind === "codes");
        }
      });
    }
  }

  it("shows a home's own clock: Chez Ceci times are Colorado time", () => {
    const e = renderGuestEmail("booked", F.ohh, F.ohhChezCeci);
    expect(e.text).toContain("Arrive: Friday, Jan 15, from 4:00 PM");
    expect(e.text).toContain("hosted by Sun Mountain Stays");
  });

  it("puts the guest's KeyCafe link before the codes", () => {
    const { text } = renderGuestEmail("codes", F.roamNorth, F.rnsAvenue202);
    expect(text.indexOf("Open your KeyCafe booking")).toBeLessThan(text.indexOf("KeyCafe pickup"));
  });

  it("names the hold only for a brand that places one", () => {
    expect(renderGuestEmail("booked", F.columbus, F.columbus52406).text).toContain(
      "$300 refundable hold",
    );
    expect(renderGuestEmail("booked", F.roamNorth, F.rnsAvenue202).text).not.toContain("hold");
  });

  it("sends the form nudge wording for the form the stay uses", () => {
    expect(renderGuestEmail("nudge", F.ohh, F.ohhChezCeci).subject).toBe(
      "Your code is waiting on your check-in form",
    );
    expect(renderGuestEmail("nudge", F.columbus, F.columbus52406).subject).toBe(
      "Your codes are waiting on your guest registration",
    );
  });

  it("works from a sparser record: no card, no calendar, untitled steps, a later code time", () => {
    const stay = {
      ...F.ohhChezCeci,
      paid: { amount: "$1,186.40" },
      calendarUrl: null,
      property: { ...F.ohhChezCeci.property, cityLine: undefined },
      arrival: [{ text: "Keypad on the front door." }],
      codesHour: "16:00",
    };
    const booked = renderGuestEmail("booked", F.ohh, stay);
    expect(booked.text).toContain("Paid on December 21.");
    expect(booked.text).not.toContain("Add to calendar");
    expect(booked.text).not.toContain("undefined");
    expect(booked.text).toContain("Fri, Jan 15, 4:00 PM: Your front door code arrives");
    const before = renderGuestEmail("before", F.ohh, stay);
    expect(before.text).toContain("1) Keypad on the front door.");
    expect(
      renderGuestEmail("nudge", F.ohh, {
        ...stay,
        registration: { ...stay.registration, done: false },
      }).subject,
    ).toBe("Your code is waiting on your check-in form");
  });
});

describe("a registration the site cannot see", () => {
  it("claims neither done nor not done before arrival", () => {
    const stay = {
      ...F.columbus52406,
      registration: { ...F.columbus52406.registration, done: null },
    };
    const e = renderGuestEmail("before", F.columbus, stay);
    expect(e.text).toContain(
      "Guest registration. Your codes arrive Tuesday at 12:00 PM, once it's done.",
    );
    expect(e.text).not.toMatch(/registration (not )?done\./i);
    expect(e.html).toContain("Open my guest registration");
    expect(e.html).toContain(stay.registration.url);
  });
});
