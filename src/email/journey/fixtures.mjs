// Test and preview fixtures: one brand pack and one sample stay per business that uses the kit.
// Brand values are each site's own (logo, type, colors, contact). Stay values are samples shaped
// like a Guesty reservation; codes, amounts, passwords and links are placeholders.

export const columbus = {
  key: "columbus",
  name: "The Columbus Hotel",
  site: "https://thecolumbushotel.com",
  siteLabel: "thecolumbushotel.com",
  email: "hello@thecolumbushotel.com",
  phone: "(646) 631-1343",
  tel: "+16466311343",
  address: "52 and 89 Cottage Street, Middletown, NY 10940",
  timeZone: "America/New_York",
  logo: {
    src: "https://thecolumbushotel.com/brand/columbus-lockup.png",
    w: 1103,
    h: 477,
    alt: "The Columbus Hotel, Middletown, NY",
  },
  logoOnDeep: {
    src: "https://thecolumbushotel.com/brand/columbus-lockup-cream.png",
    w: 1103,
    h: 477,
    alt: "The Columbus Hotel, Middletown, NY",
  },
  fontsHref:
    "https://fonts.googleapis.com/css2?family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,500;0,7..72,600;1,7..72,400&family=Schibsted+Grotesk:wght@400;500;600;700&display=swap",
  serif: "Literata,'Iowan Old Style',Charter,Georgia,serif",
  sans: "'Schibsted Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
  colors: {
    deep: "#16273d", // navy, from the site and the lockup
    accent: "#985614", // amber ink, text-safe on cream
    brass: "#b08d57", // hairlines only, never text
    brick: "#8a3a22",
    paper: "#fbf8f1",
    ground: "#f4eddf",
    cool: "#eef1f4",
    ink: "#1a1410",
    muted: "#5c5549",
    rule: "#d8ccb4",
    positive: "#2f6b47",
    warn: "#9a4a0c",
  },
  hold: { amount: "$300", hoursBefore: 48, releaseHoursAfter: 72 },
  cancellation: { refundWithinHours: 24, refundDaysBefore: 30 },
  rateNote: "Booking again? Our website rate runs about 10% under Booking.com.",
};

export const palisade = {
  key: "palisade",
  name: "Palisade Stays",
  site: "https://palisadestays.com",
  siteLabel: "palisadestays.com",
  email: "hello@palisadestays.com",
  phone: "(646) 631-1343",
  tel: "+16466311343",
  address: null,
  timeZone: "America/New_York",
  logo: {
    src: "https://palisadestays.com/assets/ps-logo-horizontal.png",
    w: 957,
    h: 236,
    alt: "Palisade Stays",
  },
  logoOnDeep: null,
  fontsHref:
    "https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Instrument+Sans:wght@400;500;600;700&display=swap",
  serif: "'EB Garamond',Garamond,'Iowan Old Style',Georgia,serif",
  sans: "'Instrument Sans',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
  colors: {
    deep: "#2a2d31",
    accent: "#7a5f2e",
    brass: "#b5975a",
    brick: "#7a3b2a",
    paper: "#fbfaf7",
    ground: "#efebe4",
    cool: "#eef0f1",
    ink: "#22252a",
    muted: "#585b60",
    rule: "#ddd6c9",
    positive: "#2f6b47",
    warn: "#8f4a12",
  },
  hold: null,
  cancellation: null,
  rateNote: null,
};

// Roam North Stays: roamnorthstays.com, read 2026-12-21. The site sets the mark beside the name in
// live type (header .brand), so the email does the same: the name survives images-off.
export const roamNorth = {
  key: "roamNorth",
  name: "Roam North Stays",
  site: "https://roamnorthstays.com",
  siteLabel: "roamnorthstays.com",
  email: "zach@roamnorthstays.com",
  phone: "(646) 631-1343",
  tel: "+16466311343",
  address: "1101 Euclid Ave, Cleveland, OH 44115",
  timeZone: "America/New_York",
  logo: {
    src: "https://roamnorthstays.com/assets/brand/mark.png",
    w: 138,
    h: 144,
    alt: "Roam North Stays",
  },
  lockup: {
    mark: { src: "https://roamnorthstays.com/assets/brand/mark.png", w: 138, h: 144 },
    text: "Roam North Stays",
    size: "normal",
  },
  logoOnDeep: null,
  fontsHref:
    "https://fonts.googleapis.com/css2?family=Source+Serif+4:opsz,wght@8..60,400;8..60,500;8..60,600&family=Source+Sans+3:wght@400;500;600;700&display=swap",
  serif: "'Source Serif 4','Iowan Old Style',Charter,Georgia,serif",
  sans: "'Source Sans 3',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
  colors: {
    deep: "#181B1F", // --c-ink: headings, date numerals, the button
    onDeep: "#F3EEE7", // --cream: the site's button text
    accent: "#97371D", // --c-accent: links
    brass: "#97371D", // hairlines in the site's rust
    brick: "#842F18",
    paper: "#F9F6F1", // --c-ground
    ground: "#F0ECE5", // --c-surface
    cool: "#eef0f1",
    ink: "#181B1F",
    muted: "#44484D", // --c-muted
    rule: "#dedcd8", // --c-hairline (12% ink) drawn on the ground
    positive: "#2f6b47",
    warn: "#9a4a0c",
  },
  hold: null,
  cancellation: null,
  rateNote: null,
};

// Owner Hosted Homes: ownerhostedhomes.com and its own email brand (xenia-direct-booking
// src/lib/email/brand.ts, origin/main). Ruling 11/19: the home first, "hosted by" its host, OHH small.
export const ohh = {
  key: "ohh",
  name: "Owner Hosted Homes",
  legalName: "Owner Hosted Homes by Xenia",
  site: "https://ownerhostedhomes.com",
  siteLabel: "ownerhostedhomes.com",
  email: "ops@xenia.host",
  phone: "(646) 631-1343",
  tel: "+16466311343",
  address: null,
  timeZone: "America/New_York", // each home can set its own (stay.timeZone)
  logo: {
    src: "https://ownerhostedhomes.com/brand/xenia-mark.png",
    w: 384,
    h: 349,
    alt: "Owner Hosted Homes",
  },
  lockup: {
    mark: { src: "https://ownerhostedhomes.com/brand/xenia-mark.png", w: 384, h: 349 },
    text: "Owner Hosted Homes",
    size: "small",
  },
  logoOnDeep: null,
  fontsHref:
    "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400;6..72,500&family=Instrument+Sans:wght@400;500;600;700&display=swap",
  serif: "Newsreader,'Iowan Old Style',Charter,Georgia,serif",
  sans: "'Instrument Sans',-apple-system,BlinkMacSystemFont,'Segoe UI','Helvetica Neue',Arial,sans-serif",
  colors: {
    deep: "#33352d", // ink: headings and date numerals
    button: "#8f5330", // clay: the button, 6.1:1 on white
    onDeep: "#ffffff",
    accent: "#76431f", // link
    brass: "#55704a", // sage: the rule
    brick: "#8f5330",
    paper: "#ffffff",
    ground: "#f7f4ea", // surround
    cool: "#eef0f1",
    ink: "#33352d",
    muted: "#5e6055", // soft
    rule: "#e8e4d8", // line
    positive: "#55704a",
    warn: "#9a4a0c",
  },
  hold: null,
  cancellation: null,
  rateNote: null,
};

export const columbus52406 = {
  guest: { first: "Jake", full: "Jake Lee" },
  unit: {
    code: "52-406",
    label: "Room 52-406",
    short: "Room 406",
    floor: "Room 406 is on the fourth floor, three flights up. There is no elevator.",
  },
  property: {
    name: "52 Cottage",
    street: "52 Cottage St",
    cityLine: "Middletown, NY 10940",
    mapQuery: "52 Cottage St, Middletown, NY 10940",
    guideUrl: "https://thecolumbushotel.com/guides/52-cottage",
    guideLabel: "the 52 Cottage guide",
    photo: {
      src: "https://thecolumbushotel.com/guides/52-cottage/cover-wide.jpg",
      w: 2400,
      h: 1350,
      alt: "The balcony at 52 Cottage Street, looking down the street",
      caption: "52 Cottage Street, Middletown",
      band: "img/52-cottage-band.jpg", // board preview; hosted on the site at build
    },
  },
  bookedAt: "2026-12-21T11:49:00-05:00",
  checkIn: "2027-01-12T16:00:00-05:00",
  checkOut: "2027-01-13T10:00:00-05:00",
  guests: 1,
  placeName: "The Columbus Hotel",
  codesWhat: "Your front door, room and parking gate codes arrive by email, with the Wi-Fi.",
  checkInNote: "Check-in opens, and your codes start working.",
  wayInShort: "Park across the street, then two keypad doors.",
  confirmation: "GY-hT4kq92M", // SAMPLE
  paid: { amount: "$218.94", card: "Visa ending 4242" }, // SAMPLE
  receipt: [
    ["Room 52-406, 1 night", "$159.00"],
    ["Cleaning", "$35.00"],
    ["Taxes", "$24.94"],
  ], // SAMPLE
  registration: {
    url: "https://guest-app.guesty.com/s/sample-columbus",
    name: "guest registration",
    asks: [
      "Your name and arrival time",
      "The name of each adult staying",
      "A photo ID and a selfie",
      "Your signature on the house terms",
    ],
    done: true,
  },
  arrival: [
    {
      title: "Park",
      text: "Free guest lot directly across the street, signed 53-55 Cottage Parking Lot. Take any open space. The gate code comes with your door codes, and the gate opens by itself when you drive out.",
    },
    {
      title: "Front door",
      text: "Walk to the entrance marked 52, at street level, and enter the building code.",
    },
    {
      title: "Upstairs",
      text: "Room 406 is on the fourth floor, three flights up. There is no elevator.",
    },
    { title: "Your room", text: "Enter your room code on the keypad at your door." },
  ],
  codes: [
    { label: "Front door, entrance 52", code: "4821" },
    { label: "Room 406", code: "7359" },
    { label: "Parking gate", code: "1739" },
  ], // SAMPLE
  codeTrouble:
    "A wrong code puts the lock on a short timeout. If it still won't open, call {phone} and we'll send your codes again.",
  wifi: { network: "52 Cottage St.", password: "sample-password" },
  checkoutSteps:
    "Put used towels in the tub, bag the trash for the dumpster behind the building, and pull the door shut. It locks itself, and there are no keys to return.",
  rules:
    "Registered guests only. No visitors, parties, events, smoking, vaping, cannabis or pets. Quiet hours are 9:00 PM to 8:00 AM.",
  perk: "Downstairs at 52 is an owner-run Mexican restaurant. Show your reservation for a complimentary drink with about $25 of food.",
  parkingShort: "Free guest lot directly across the street, signed 53-55 Cottage Parking Lot.",
  calendarUrl: "https://thecolumbushotel.com/trip/GY-hT4kq92M/calendar.ics",
  ratingUrl: (n) => `https://thecolumbushotel.com/trip/GY-hT4kq92M/rate?n=${n}`,
};

export const palisadeLydecker = {
  guest: { first: "Jake", full: "Jake Lee" },
  unit: { code: "Lydecker", label: "Lydecker Guesthouse", short: "the guesthouse", floor: null },
  property: {
    name: "Lydecker Guesthouse",
    street: "290 Lydecker St",
    cityLine: "Englewood, NJ 07631",
    mapQuery: "290 Lydecker St, Englewood, NJ 07631",
    guideUrl: "https://palisadestays.com/guides/lydecker",
    guideLabel: "the Lydecker guide",
    photo: {
      src: "https://palisadestays.com/guides/lydecker/cover-wide.jpg",
      w: 2400,
      h: 1350,
      alt: "Lydecker Guesthouse in Englewood, New Jersey",
      caption: "Lydecker Guesthouse, Englewood",
      band: "img/lydecker-band.jpg",
    },
  },
  bookedAt: "2026-12-21T11:49:00-05:00",
  checkIn: "2027-01-15T16:00:00-05:00", // SAMPLE dates
  checkOut: "2027-01-18T10:00:00-05:00",
  guests: 2,
  placeName: "Lydecker Guesthouse",
  codesWhat: "Your lockbox code arrives by email.",
  checkInNote: "Check-in opens.",
  wayInShort: "Park in the front loop, then the lockbox by the French door.",
  confirmation: "GY-p8Rw2LxQ", // SAMPLE
  paid: { amount: "$684.10", card: "Mastercard ending 0118" }, // SAMPLE
  receipt: [
    ["Lydecker Guesthouse, 3 nights", "$525.00"],
    ["Cleaning", "$85.00"],
    ["Taxes", "$74.10"],
  ], // SAMPLE
  registration: {
    url: "https://ownerhostedhomes.com/trip/sample/check-in",
    name: "check-in form",
    asks: ["Your details", "The rental agreement for this home", "A photo ID and a selfie"],
    done: false,
  },
  arrival: [
    {
      title: "Park",
      text: "Park in the front loop. You may drive down the driveway to unload, then move to the loop.",
    },
    {
      title: "Door",
      text: "The French door has a lockbox to its right. Its code comes in your check-in-day message.",
    },
  ],
  codes: [{ label: "Lockbox, right of the French door", code: "2604" }], // SAMPLE
  codeTrouble: "If the lockbox won't open, call {phone} and we'll walk you through it.",
  wifi: null,
  checkoutSteps: null,
  rules: null,
  perk: null,
  parkingShort: "Park in the front loop.",
  calendarUrl: "https://palisadestays.com/trip/GY-p8Rw2LxQ/calendar.ics",
  ratingUrl: (n) => `https://palisadestays.com/trip/GY-p8Rw2LxQ/rate?n=${n}`,
};

// Roam North Stays: The Avenue Loft (202) at Euclid Grand. Facts from roamnorthstays.com/lofts/202
// and the 202 guide (1101euclid.vercel.app/2nd-floor/202/), read 2026-12-21; the way in from
// xenia-direct-booking src/content/arrival.ts (EUCLID_ENTRY, same for all fourteen lofts).
export const rnsAvenue202 = {
  guest: { first: "Jake", full: "Jake Lee" },
  unit: {
    code: "202",
    label: "The Avenue Loft",
    short: "Loft 202",
    floor: "Loft 202 is on Level 2, on the Euclid Avenue side of Euclid Grand.",
    floorLabel: "Your loft",
  },
  property: {
    name: "Euclid Grand",
    street: "1101 Euclid Ave",
    cityLine: "Cleveland, OH 44115",
    mapQuery: "1101 Euclid Ave, Cleveland, OH 44115",
    guideUrl: "https://1101euclid.vercel.app/2nd-floor/202/",
    guideLabel: "the Avenue Loft guide",
    photo: null,
  },
  bookedAt: "2026-12-21T11:49:00-05:00",
  checkIn: "2027-01-12T16:00:00-05:00", // SAMPLE dates
  checkOut: "2027-01-14T10:00:00-05:00",
  guests: 2,
  placeName: "Euclid Grand",
  codesWhat: "Your KeyCafe pickup code, door code and Wi-Fi password arrive by email.",
  checkInNote: "Check-in opens. Your keys are ready in the KeyCafe box from 3:45 PM.",
  wayInShort: "Keys wait in the alley behind the building, at 1100 Chester Ave.",
  confirmation: "GY-r4Nm7KcW", // SAMPLE
  paid: { amount: "$412.36", card: "Visa ending 4242" }, // SAMPLE
  receipt: [
    ["The Avenue Loft, 2 nights", "$298.00"],
    ["Cleaning", "$65.00"],
    ["Taxes", "$49.36"],
  ], // SAMPLE
  registration: {
    url: "https://guest-app.guesty.com/s/sample-roam-north",
    name: "guest registration",
    asks: [
      "Your name and arrival time",
      "The name of each adult staying",
      "A photo ID and a selfie",
      "Your signature on the house terms",
    ],
    done: true,
  },
  arrival: [
    {
      title: "Head to the back",
      text: "Put 1100 Chester Ave into Google Maps, not Apple Maps. It leads to the alley behind the building. Stop on the left side of the alley.",
    },
    {
      title: "Pick up your keys",
      text: "Open the KeyCafe box on the left wall inside the garage opening, with your pickup code. Take the gray fob and the blue tag. The fob opens the garage, the building doors and the elevators, but not the apartment door.",
    },
    {
      title: "Park",
      text: "Drive to the garage door marked Entrance, on the right, and hold the fob to the reader. Park in space 238, level 2, down the ramp.",
    },
    { title: "Upstairs", text: "Hold the fob to the elevator reader and press 2." },
    {
      title: "Your door",
      text: "Press the house button on the keypad, then enter your door code and wait for the check mark.",
    },
  ],
  keyLink: { label: "Open your KeyCafe booking", href: "https://www.keycafe.com/" }, // SAMPLE: each guest's own link
  codes: [
    { label: "KeyCafe pickup, from 3:45 PM", code: "5172" },
    { label: "Loft 202 door", code: "8406" },
  ], // SAMPLE
  codesNote:
    "The pickup code opens the KeyCafe box from 3:45 PM. The door code works from 4:00 PM. Keep them to yourself.",
  codeTrouble:
    "The KeyCafe box opens your keys from 3:45 PM. If a code still won't work, call {phone} and we'll sort it out.",
  wifi: { network: "BRF-28581", password: "sample-password" }, // network real (202 guide), password SAMPLE
  checkoutSteps:
    "Take the fob and the blue tag back to the KeyCafe box in the alley, press Drop Off on the screen and type the same pickup code.",
  rules: "Quiet hours are 10:00 PM to 7:00 AM.",
  perk: null,
  parkingShort: "One dedicated space in the building's garage: space 238, level 2, down the ramp.",
  calendarUrl: "https://roamnorthstays.com/trip/GY-r4Nm7KcW/calendar.ics",
  ratingUrl: (n) => `https://roamnorthstays.com/trip/GY-r4Nm7KcW/rate?n=${n}`,
};

// Owner Hosted Homes: Chez Ceci (yale), hosted by Sun Mountain Stays. Facts from xenia-direct-booking
// homes.data.ts and arrival.ts (origin/main) and sun-mountain-stays guest-guides/yale.ts.
export const ohhChezCeci = {
  guest: { first: "Jake", full: "Jake Lee" },
  hostedBy: "Sun Mountain Stays",
  unit: { code: "yale", label: "Chez Ceci", short: "the house", floor: null },
  property: {
    name: "Chez Ceci",
    street: "135 Yale Avenue",
    cityLine: "Colorado Springs, CO 80904",
    town: "Colorado Springs",
    mapQuery: "135 Yale Avenue, Colorado Springs, CO 80904",
    guideUrl: "https://www.sunmountainstays.com/guides/yale",
    guideLabel: "the Chez Ceci guide",
    photo: null,
  },
  timeZone: "America/Denver",
  bookedAt: "2026-12-21T09:49:00-07:00",
  checkIn: "2027-01-15T16:00:00-07:00", // SAMPLE dates
  checkOut: "2027-01-18T10:00:00-07:00",
  guests: 4,
  placeName: "Chez Ceci",
  codesWhat: "Your front door code arrives by email, with the Wi-Fi.",
  checkInNote: "Check-in opens, and your code starts working.",
  wayInShort: "Park in the garage or driveway, then the keypad on the front door.",
  confirmation: "GY-c9Vz3HtE", // SAMPLE
  paid: { amount: "$1,186.40", card: "Visa ending 4242" }, // SAMPLE
  receipt: [
    ["Chez Ceci, 3 nights", "$915.00"],
    ["Cleaning", "$150.00"],
    ["Taxes", "$121.40"],
  ], // SAMPLE
  registration: {
    url: "https://ownerhostedhomes.com/trip/sample/check-in",
    name: "check-in form",
    asks: ["Your details", "The rental agreement for this home", "A photo ID and a selfie"],
    done: true,
  },
  arrival: [
    {
      title: "Park",
      text: "Two-car garage, two driveway spots and one street spot in front. The garage remote is on the console table tray.",
    },
    {
      title: "Front door",
      text: "Keypad on the front door. Enter your code, press the lock button and pull the door gently.",
    },
  ],
  codes: [{ label: "Front door keypad", code: "5318" }], // SAMPLE
  codeTrouble: "If the keypad won't open, call {phone} and we'll walk you through it.",
  wifi: { network: "CenturyLink8719", password: "sample-password" },
  checkoutSteps:
    "If you can, load and start the dishwasher and bag your trash for the bin in the garage. Leave used towels together in the bathroom and the beds as they are. Lock the front door when you leave.",
  rules:
    "Quiet hours are 10:00 PM to 8:00 AM. This is a very quiet street, so keep voices low outside at any hour.",
  perk: null,
  parkingShort: "Two-car garage, two driveway spots and one street spot in front.",
  calendarUrl: "https://ownerhostedhomes.com/trip/GY-c9Vz3HtE/calendar.ics",
  ratingUrl: (n) => `https://ownerhostedhomes.com/trip/GY-c9Vz3HtE/rate?n=${n}`,
};
