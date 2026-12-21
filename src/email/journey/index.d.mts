/** The five guest emails after a direct booking, in send order. */
export type GuestEmailKind = "booked" | "before" | "nudge" | "codes" | "after";

export declare const KINDS: GuestEmailKind[];
/** When each email goes out, in plain words. */
export declare const WHEN: Record<GuestEmailKind, string>;

export interface GuestBrand {
  key: string;
  name: string;
  /** Footer name when it differs, e.g. "Owner Hosted Homes by Xenia". */
  legalName?: string;
  site: string;
  siteLabel: string;
  email: string;
  phone: string;
  /** E.164, for tel: links. */
  tel: string;
  address: string | null;
  /** IANA zone used unless the stay sets its own. */
  timeZone: string;
  logo: { src: string; w: number; h: number; alt: string };
  /** A mark beside the name in live type, for brands whose site sets the name as text. */
  lockup?: { mark: { src: string; w: number; h: number }; text: string; size: "normal" | "small" };
  logoOnDeep?: { src: string; w: number; h: number; alt: string } | null;
  fontsHref: string;
  serif: string;
  sans: string;
  colors: {
    deep: string;
    button?: string;
    onDeep?: string;
    accent: string;
    brass: string;
    brick: string;
    paper: string;
    ground: string;
    cool: string;
    ink: string;
    muted: string;
    rule: string;
    positive: string;
    warn: string;
  };
  /** Refundable hold before check-in, or null. */
  hold: { amount: string; hoursBefore: number; releaseHoursAfter: number } | null;
  cancellation: { refundWithinHours: number; refundDaysBefore: number } | null;
  rateNote: string | null;
}

export interface GuestStep {
  /** Optional: a step can be one sentence. */
  title?: string;
  text: string;
}

export interface GuestStay {
  guest: { first: string; full: string };
  /** The host, when the brand is a platform (Owner Hosted Homes). */
  hostedBy?: string;
  /** IANA zone of the home, when it differs from the brand's. */
  timeZone?: string;
  unit: { code: string; label: string; short: string; floor: string | null; floorLabel?: string };
  property: {
    name: string;
    street: string;
    cityLine?: string;
    town?: string;
    mapQuery: string;
    guideUrl: string;
    guideLabel: string;
    photo: unknown;
  };
  /** ISO 8601 with offset. */
  bookedAt: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  placeName: string;
  codesWhat: string;
  checkInNote: string;
  wayInShort: string;
  confirmation: string;
  /** card: "Visa ending 4242" when the record holds it. */
  paid: { amount: string; card?: string };
  receipt: [string, string][];
  /** done: true, false, or null when the site cannot tell (the email then claims neither). */
  registration: { url: string; name: string; asks: string[]; done: boolean | null };
  arrival: GuestStep[];
  /** A link that must come before the codes (the guest's own KeyCafe booking). */
  keyLink?: { label: string; href: string };
  codes: { label: string; code: string }[];
  /** "code" or "codes", when the codes come from another system and `codes` is empty. */
  codeWord?: "code" | "codes";
  codesNote?: string;
  /** "HH:MM" on check-in day when the codes go out; default "12:00". */
  codesHour?: string;
  /** "{phone}" is replaced with the brand's phone link. */
  codeTrouble: string;
  wifi: { network: string; password: string } | null;
  checkoutSteps: string | null;
  rules: string | null;
  perk: string | null;
  parkingShort: string;
  calendarUrl?: string | null;
  /** More links under the first email, after the guide and calendar (a trip page). */
  moreLinks?: { label: string; href: string }[];
  ratingUrl: (n: number) => string;
}

export interface GuestEmail {
  kind: GuestEmailKind;
  look: "folio";
  when: string;
  subject: string;
  preheader: string;
  html: string;
  text: string;
}

export declare function renderGuestEmail(
  kind: GuestEmailKind,
  brand: GuestBrand,
  stay: GuestStay,
): GuestEmail;
export declare function compose(
  kind: GuestEmailKind,
  brand: GuestBrand,
  stay: GuestStay,
): Record<string, unknown>;
export declare function clock(
  timeZone: string,
): Record<string, (d: string, hours?: number) => string>;
