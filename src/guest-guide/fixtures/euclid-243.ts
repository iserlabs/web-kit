import type { GuideModel, ItemV2, PhotoV2, VideoV2 } from "../model";

/**
 * Fixture: Apartment 243 at Euclid Grand, ported from the Alley Plate builder's
 * data for 243 (data243.json, with the later settled lines the live page at
 * roamnorthstays.com/stay/243 carries). Every line is that data's own,
 * verbatim. Kept out on purpose: the help line's real number, the apartment
 * Wi-Fi network name and the shared-spaces password, which are fixture values
 * of the same shape (this repo is public; a credential never belongs in it).
 * Photos are Zach's own stills and the listing's; the files are not in this repo.
 */
const DATA =
  "Euclid guide data243.json and units/243.json (COPY.md for apartment 243), read 2026-12-02";
const LIVE = "roamnorthstays.com/stay/243, the live guide, read 2026-12-02";
const D = "2026-12-02";
const it = (label: string, body: string, extra: Partial<ItemV2> = {}): ItemV2 => ({
  label,
  body,
  source: DATA,
  checked: D,
  ...extra,
});
const ph = (src: string, w: number, h: number, alt: string, room: string): PhotoV2 => ({
  src,
  width: w,
  height: h,
  alt,
  room,
  rights: "confirmed",
});
const video = (src: string, poster: string, alt: string): VideoV2 => ({
  src,
  type: "video/mp4",
  poster,
  alt,
  width: 352,
  height: 640,
  rights: "confirmed",
  source: DATA,
  checked: D,
});

/** Stand-ins of the same shape as the live values. */
const PHONE = "814-555-0148";
const NETWORK = "FXT-10101";

const PLATE_ALT =
  "Zach's photo of the alley wall, left to right: the far-left garage opening with his arrow and the words Key pickup inside here, the gray steel walk-in door behind a Now Open sign, a closed opening under a Do Not Enter sign, the opening under the Entrance sign, and his arrow to Euclid Grand parking";

export const euclid243Fixture: GuideModel = {
  slug: "euclid-243",
  name: "Apartment 243",
  summary: {
    value: "On the second floor of Euclid Grand, 1101 Euclid Ave, downtown Cleveland.",
    source: DATA,
    checked: D,
  },
  address: {
    value: { street: "1101 Euclid Ave", city: "Cleveland", state: "OH", zip: "44115" },
    mapUrl: "https://www.google.com/maps/search/?api=1&query=1101+Euclid+Ave,+Cleveland,+OH+44115",
    source: DATA,
    checked: D,
  },
  arrive: {
    value: "1100 Chester Ave, the alley behind the building. Use Google Maps, not Apple Maps.",
    mapUrl:
      "https://www.google.com/maps/dir/?api=1&destination=1100+Chester+Ave,+Cleveland,+OH+44115&travelmode=driving",
    source: DATA,
    checked: D,
  },
  glance: [
    {
      label: "Keys",
      value: "3:45 PM",
      line: "KeyCafe box in the alley, ready at 3:45 PM",
      source: DATA,
      checked: D,
    },
    {
      label: "Check-in",
      value: "4 PM",
      line: "4 PM. Your door code works from 4 PM.",
      source: DATA,
      checked: D,
    },
    {
      label: "Checkout",
      value: "10 AM",
      line: "10 AM. Keys back in the KeyCafe box.",
      source: DATA,
      checked: D,
    },
    {
      label: "Parking",
      value: "211",
      line: "Space 211, level 2, down the ramp",
      source: DATA,
      checked: D,
    },
  ],
  checkIn: { value: "4:00 PM", source: DATA, checked: D },
  checkOut: { value: "10:00 AM", source: DATA, checked: D },
  entry: {
    lock: {
      value:
        "A keypad lock on the apartment door: the house button, bottom left, and the lock button, bottom right. The gray fob does not open this lock.",
      source: DATA,
      checked: D,
    },
    hideLock: true,
    steps: {
      value: [
        "Press the house button, bottom left, first. Then type your door code. Wait 2 to 3 seconds for the check mark, then open the door. The gray fob does not open this lock.",
        "Close the door firmly and press the lock button, bottom right.",
      ],
      source: DATA,
      checked: D,
    },
    codeDelivery: {
      value: "In your check-in message, sent on the day you arrive",
      source: DATA,
      checked: D,
    },
    walk: {
      title: "Arrival steps",
      intro:
        "Your keys are in a KeyCafe box in the alley behind the building, not at the front door on Euclid Ave. Driving? Pick up the keys first, then drive into the garage. Space 211 is held for you.",
      steps: [
        {
          title: "Go to 1100 Chester Ave.",
          text: [
            "Put 1100 Chester Ave into Google Maps, not Apple Maps. It takes you into the alley behind the building, off Chester Ave. The alley looks like a back service entrance with garage openings. That is the right place.",
          ],
          photo: "media/alley-zach.jpg",
          link: {
            label: "Directions in Google Maps",
            href: "https://www.google.com/maps/dir/?api=1&destination=1100+Chester+Ave,+Cleveland,+OH+44115&travelmode=driving",
          },
        },
        {
          title: "Stop on the left side of the alley.",
          text: [
            "Driving? Stop in the short-stop spaces on the left, by the small Euclid Grand Parking signs on the wall. Do not drive into the KeyCafe opening.",
          ],
          photo: "media/alley-left.jpg",
        },
        {
          title: "Open the KeyCafe box.",
          text: [
            "It is on the left wall, just inside the garage opening on the far left. When you are standing at the box, open the KeyCafe link from your check-in message: it connects to the box by Bluetooth. Or press Key Pickup on the screen and type your KeyCafe code from the same message. Your keys are ready from 3:45 PM.",
          ],
          fix: `Still stuck? Call ${PHONE}.`,
          photo: "media/keycafe-box.jpg",
          video: video(
            "media/keycafe-pickup.mp4",
            "media/keycafe-pickup-poster.jpg",
            "Key pickup at the box, 12 seconds",
          ),
        },
        {
          title: "Take the gray fob and the blue tag.",
          text: [
            "A small door on the box opens. Take the ring, then close the door.",
            "Gray fob: opens the garage, the building doors, the elevators and the gym. It does not open your apartment door. That uses your door code.",
            "Blue tag: only for returning the keys.",
            "One fob comes with each apartment, so a group shares it. Keep both all stay. A lost fob costs $500.",
          ],
          photo: "media/fob-tag.jpg",
        },
        {
          title: "Driving: the garage door marked Entrance, on the right.",
          text: [
            "Hold the gray fob to the reader and the door opens. Not the Five Iron Golf garage door. You don't need a parking pass.",
          ],
          branch: { text: "On foot? Skip to step 8.", to: 8 },
          photo: "media/entrance-zach.jpg",
        },
        {
          title: "Down to level 2 and space 211.",
          text: [
            "Level 2 is down the ramp from the entrance, the bottom level. Park in space 211. It is held for you.",
          ],
          fix: "Someone in your space? Park in an unmarked space on level P2, on the side away from the elevators, and message us.",
        },
        {
          title: "Elevator up from the garage.",
          text: ["Hold the fob to the reader in the elevator, then press 2.", "Now go to step 10."],
        },
        {
          title: "On foot: the gray door to the right of the KeyCafe opening.",
          text: [
            "Hold the gray fob to the black reader for a few seconds, until it beeps and the door unlocks.",
          ],
          photo: "media/gray-door-zach.jpg",
        },
        {
          title: "Up the stairs, through the garage, into the lobby.",
          text: [
            "Walk up the stairs and straight through the parking garage. At the back-left corner, hold the fob to the reader and go into the lobby. In the elevator, hold the fob to the reader, then press 2.",
          ],
        },
        { title: "Find 243.", text: ["Follow the signs on the wall to 243."] },
        {
          title: "House button, your code, then the check mark.",
          text: [
            "Press the house button, bottom left, first. Then type your door code. Wait 2 to 3 seconds for the check mark, then open the door. The gray fob does not open this lock.",
          ],
          fix: `Still locked out after the check mark? Call ${PHONE}.`,
        },
        {
          title: "Lock it when you go out.",
          text: ["Close the door firmly and press the lock button, bottom right."],
        },
      ],
      source: DATA,
      checked: D,
    },
  },
  parking: { value: "Space 211, level 2, down the ramp", source: DATA, checked: D },
  wifi: {
    kind: "in-message",
    line: {
      value: `${NETWORK}. The password is in your check-in message.`,
      source: "fixture value, same shape as the live line",
      checked: D,
    },
  },
  contact: {
    label: `Message us in your booking app. No reply? Text or call ${PHONE}.`,
    phone: PHONE,
    sms: true,
    emergencyLine: "Call 911. The address is 1101 Euclid Ave, Cleveland, OH 44115.",
    firstLine: `Message us in your booking app first. Then text or call ${PHONE}.`,
    textBody: "Hi, I'm in apartment 243.",
    source: DATA,
    checked: D,
  },
  sections: [
    {
      id: "house",
      title: "Your apartment",
      groups: { "": { lines: true }, "Every apartment": { lines: true } },
      items: [
        it("Bedrooms", "Two bedrooms and two baths. One bedroom is up on the mezzanine."),
        it(
          "Mezzanine bed",
          "Watch your head on the mezzanine bed: the wall edge above the bed sticks out. Sit up slowly.",
        ),
        it("Bedroom TV", "Bedroom 1, the one with the balcony, has a TV."),
        it("String lights", "The string lights plug in at the wall. There is no switch."),
        it(
          "Gym",
          "The gym is the building's shared fitness center, not one inside the apartment. The gray fob opens it.",
        ),
        it("Kitchen", "Kitchen: a Keurig, salt, pepper and oil.", { group: "Every apartment" }),
        it(
          "Washer and dryer",
          "Washer and dryer: in the hallway closet. Pods are there. If the dryer stops partway, empty the water tank in its top left corner into the sink.",
          { group: "Every apartment" },
        ),
        it(
          "TV",
          "TV: smart TVs, so use your own streaming logins, and log out before you leave. If the Roku remote's batteries die, the Roku phone app works as a remote on the apartment Wi-Fi.",
          { group: "Every apartment" },
        ),
        it(
          "Electrical panel",
          "An outlet, light, TV, router or washer stops working: find the electrical panel in the main room or a bedroom. Flip the breaker in the middle off, then on. Never used a panel? Message us and we'll talk you through it.",
          { group: "Every apartment" },
        ),
      ],
    },
    {
      id: "good-to-know",
      title: "Good to know",
      groups: {
        "Wi-Fi": { lines: true, compact: true },
        "Staying warm": { lines: true, compact: true },
        "Sleeping setup": { lines: true, compact: true },
        Trash: { lines: true, compact: true },
        Parking: {},
        "Early check-in and late checkout": { id: "early-late" },
        "Building amenities": {
          id: "building",
          intro: "Shared with residents and other guests. The gray fob opens them.",
          photo: "media/rooftop-dusk.jpg",
        },
      },
      items: [
        it("Network", `Network: ${NETWORK}`, { group: "Wi-Fi" }),
        it(
          "Where the password is",
          "The password is in your check-in message, with the network name.",
          {
            group: "Wi-Fi",
          },
        ),
        it(
          "Older devices",
          "There is also a network ending in -2G, with the same password, for older devices.",
          { group: "Wi-Fi" },
        ),
        it(
          "When it is down",
          "Wi-Fi down? Check the breaker first (Your apartment, item 4). Then message us.",
          {
            group: "Wi-Fi",
          },
        ),
        it(
          "Shared spaces",
          "Shared spaces (lobby, lounge, rooftop): the network name is posted on the wall. The password is FixtureWifi.",
          { group: "Wi-Fi", source: "fixture value, same shape as the live line" },
        ),
        it(
          "Thermostat",
          "The thermostat is near the entrance to the apartment. The heat and air are central. 72 F is a comfortable setting. Keep the windows and outside doors closed so it can keep up.",
          { group: "Staying warm" },
        ),
        it(
          "Warm and cool rooms",
          "The mezzanine bedroom stays warm. Downstairs, by the floor-to-ceiling windows, runs cooler on cold days, so use the thermostat by the entrance.",
          { group: "Staying warm" },
        ),
        it(
          "An extra guest",
          "Bringing an extra guest? Here is what your apartment has for them. Anything missing, message us.",
          { group: "Sleeping setup" },
        ),
        it(
          "Air mattress sheets",
          "The air mattress has one set of clean sheets and pillows in the closet.",
          { group: "Sleeping setup" },
        ),
        it("Sofa bed", "A sofa bed and an air mattress in the living room.", {
          group: "Sleeping setup",
        }),
        it("Trash chute", "The trash chute is by the elevators on your floor.", { group: "Trash" }),
        it("Chute full", "If the chute is full, message us.", { group: "Trash" }),
        it(
          "Your space",
          "One free space in the garage under the building comes with 243: space 211, on level 2, down the ramp. It is held for you. Spaces in the 200s are on level 2, the bottom level, down the ramp from the entrance. Spaces in the 100s are on level 1.",
          { group: "Parking" },
        ),
        it(
          "Someone in your space",
          "Park in an unmarked space on level P2, on the side away from the elevators, and message us.",
          { group: "Parking" },
        ),
        it("Driving out", "Pull up to the exit inside the garage and it opens.", {
          group: "Parking",
        }),
        it(
          "Charging an electric car",
          "Spaces 280 to 284 on level 2 have chargers. First come, first served.",
          { group: "Parking" },
        ),
        it(
          "A second car or a visitor",
          "The paid AirGarage lot right next door has hourly and nightly parking. Cars go in at 1801 Chester Ave. The walk-in door is at 1801 E 12th St.",
          {
            group: "Parking",
            link: { label: "Map", href: "https://maps.app.goo.gl/mshn45adc7iH7BK86" },
            photo: "media/airgarage-map.jpg",
          },
        ),
        it(
          "Tall vehicles",
          "The garage fits vehicles up to 6 ft 8 in. Most cars, an F-150 and a Chevy Tahoe fit. Taller? Message us before you arrive. Overnight, use the signed Euclid Grand spaces in the alley by the KeyCafe box. They are first come, first served. Please don't block the gray steel door or park in Five Iron Golf's lot. Another option: the Euclid Prospect Gateway Garage at 740 Euclid Ave has about 7 ft of clearance.",
          { group: "Parking" },
        ),
        it(
          "Parking pass",
          "You don't need one. The gray fob opens the garage. If your apartment has an old pass, leave it where you found it.",
          { group: "Parking" },
        ),
        it("Arriving early", "Message us first.", {
          group: "Early check-in and late checkout",
        }),
        it(
          "Leaving later",
          "Message us and we'll check whether a later checkout is available. Checkout until noon is $25, once we confirm it.",
          { group: "Early check-in and late checkout", source: LIVE },
        ),
        it("Gym", "The building's shared fitness center.", {
          group: "Building amenities",
          key: "good-to-know.building-gym",
        }),
        it(
          "Rooftop",
          "Press PH in the elevator. Shared gas grill, a dining table and chairs, sun loungers and an outdoor sofa. Turn the gas off after cooking and leave the grill clean, or a cleaning fee applies.",
          { group: "Building amenities" },
        ),
        it(
          "Game room",
          "Just off the elevators on the 2nd floor, open 9 AM to midnight. Two pool tables, ping pong, shuffleboard, arcade games and a big TV.",
          { group: "Building amenities" },
        ),
        it(
          "Five Iron Golf",
          "In the same building. Go in from the front entrance on Euclid Ave, or through the back entrance in the garage.",
          { group: "Building amenities" },
        ),
        it("Dog park and business center", "The fob opens both.", {
          group: "Building amenities",
        }),
        it(
          "Deliveries",
          "Amazon and Instacart deliver to 1101 Euclid Ave. Meet the driver at the door; a package may be left in the vestibule.",
          { group: "Building amenities" },
        ),
      ],
    },
    {
      id: "rules",
      title: "House rules",
      groups: { "": { lines: true } },
      items: [
        it("Quiet hours", "Quiet hours are 10 PM to 7 AM."),
        it(
          "Guests",
          "Up to 7 guests overnight. Visiting family is welcome; overnight guests never go over that number.",
        ),
        it("Parties", "No parties or events. An unauthorized party or event is charged $1,000."),
        it(
          "Smoking",
          "No smoking or vaping inside the apartment or anywhere in the building. Smoking inside is charged $500.",
        ),
        it(
          "Dogs",
          "Dogs welcome, up to 2, $100 per dog per stay. No cats. Message us first: every dog needs our OK before arrival. Booking.com stays can't include pets.",
        ),
        it("Toilets", "Flush only toilet paper."),
        it(
          "Broken things",
          "Broke something? Tell us right away. If it's minor, there's usually no charge. A larger cost we agree with you before you leave.",
        ),
        it("Lost fob", "Lost fob or keys: $500."),
      ],
    },
    {
      id: "checkout",
      title: "Checkout",
      intro: "Out by 10 AM on your last morning. Before you go, please:",
      items: [
        it("Empty the washer and dryer.", ""),
        it("Take the trash to the chute.", "(Trash section.)"),
        it("Lock the door.", "Close it firmly and press the lock button, bottom right."),
        it(
          "Take the keys to the KeyCafe box.",
          "The same box in the alley where you picked them up.",
          { photo: "media/d1/plate.jpg", pin: 3 },
        ),
        it(
          "Open your KeyCafe link at the box.",
          "It connects by Bluetooth and walks you through the drop-off. Or tap Key Drop Off on the screen and type the same code.",
          {
            video: video(
              "media/keycafe-return.mp4",
              "media/keycafe-return-poster.jpg",
              "Key drop-off at the box, 18 seconds",
            ),
          },
        ),
        it(
          "Hold the blue tag where the screen shows.",
          "The blue tag, not the gray fob. The ring goes in the bin that opens. Push it closed.",
          { photo: "media/tag-scan.jpg", more: ["media/fob-tag.jpg"] },
        ),
      ],
      after: {
        value: [
          'If the box says "key fob not recognized," you scanned the gray fob. Use the round blue and white tag.',
          "Box still won't take the keys? Put the ring in the unlocked black box beside the KeyCafe unit, close the lid, and send us a photo of it there. We'll take it from there.",
        ],
        source: DATA,
        checked: D,
      },
      note: {
        value: "An old parking pass, if your apartment has one, stays where you found it.",
        source: LIVE,
        checked: D,
      },
    },
    {
      id: "help",
      title: "Help",
      items: [
        it(
          "Fix it yourself",
          `Your KeyCafe code doesn't work: the box opens your keys from 3:45 PM. Open the link only when you are at the box. Still refused? Call ${PHONE}.\nThe door code doesn't work: press the house button first, then wait for the check mark. Still locked out? Call ${PHONE}.\nPower or Wi-Fi out: the breaker (Your apartment).\nDryer stops partway: empty its water tank (Your apartment).\nCheckout box trouble: see Checkout.`,
          { source: LIVE },
        ),
        it(
          "Safety",
          "If the fire alarm sounds, a voice tells you what to do. Don't use the elevator. The stairwell is to the right of the elevators.\nThe fire extinguisher is under the kitchen sink. The first aid kit is in the top right kitchen drawer. Smoke and carbon monoxide alarms are in the apartment.",
        ),
      ],
    },
  ],
  tables: [
    {
      chapter: "good-to-know",
      title: "Arriving early",
      rows: [
        { item: "3 PM", price: "free, when your apartment is ready." },
        { item: "2 PM", price: "$25." },
        { item: "1 PM", price: "$35." },
        { item: "Noon", price: "$45." },
      ],
      terms:
        "Each one once we confirm the apartment is ready. Your keys and door code are moved to the new time. Only need to park early? Early parking is $25. A paid early check-in includes it.",
      source: LIVE,
      checked: D,
    },
  ],
  nearby: [],
  photos: [
    ph("media/d1/plate.jpg", 1266, 760, PLATE_ALT, "Alley"),
    ph(
      "media/alley-zach.jpg",
      900,
      1328,
      "The alley behind Euclid Grand, with Zach's arrows to the key pickup opening on the left and to Euclid Grand parking on the right",
      "Alley",
    ),
    {
      ...ph(
        "media/alley-left.jpg",
        900,
        1080,
        "A car stopped on the left side of the alley, with an arrow to the key pickup opening",
        "Alley",
      ),
      focus: "50% 40%",
    },
    {
      ...ph(
        "media/keycafe-box.jpg",
        1280,
        1153,
        "The KeyCafe box: a screen, a reader and rows of small numbered doors",
        "KeyCafe box",
      ),
      focus: "30% 60%",
    },
    {
      ...ph(
        "media/fob-tag.jpg",
        900,
        1046,
        "The gray fob and the round blue KeyCafe tag on one ring",
        "Keys",
      ),
      focus: "50% 55%",
    },
    {
      ...ph(
        "media/entrance-zach.jpg",
        850,
        1100,
        "The garage openings on the right side of the alley, with an arrow to Euclid Grand parking",
        "Alley",
      ),
      focus: "50% 30%",
    },
    {
      ...ph(
        "media/gray-door-zach.jpg",
        1066,
        1600,
        "The gray steel door in the alley, to the right of the key pickup opening, marked Enter Building",
        "Alley",
      ),
      focus: "50% 45%",
    },
    ph(
      "media/tag-scan.jpg",
      900,
      675,
      "A hand holding the round blue tag to the reader on the KeyCafe box",
      "KeyCafe box",
    ),
    ph(
      "media/243-13.jpg",
      1440,
      958,
      "Coral sofa below a green Browns wall, with tall glass doors behind",
      "Living room",
    ),
    ph(
      "media/243-14.jpg",
      1440,
      960,
      "Kitchen island with stools beneath red and blue walls hung with Cleveland pennants",
      "Kitchen",
    ),
    ph(
      "media/airgarage-map.jpg",
      750,
      1024,
      "Map of the AirGarage lot next door, with the car entry on Chester Ave and the walk-in door on E 12th St",
      "Map",
    ),
    ph(
      "media/rooftop-dusk.jpg",
      1280,
      854,
      "The Euclid Grand rooftop at dusk: string lights over the deck, a brick wall and the downtown towers behind",
      "Rooftop",
    ),
  ],
  area: {
    title: "Things to do",
    intro: "Game night, a show, a long weekend: our Cleveland Guide has it.",
    link: { label: "Cleveland Guide", href: "https://roamnorthstays.com/guide" },
    links: [
      { label: "Downtown", href: "https://roamnorthstays.com/guide/downtown" },
      { label: "Game weekend", href: "https://roamnorthstays.com/guide/game-weekend" },
      { label: "Theater weekend", href: "https://roamnorthstays.com/guide/theater-weekend" },
      { label: "Family weekend", href: "https://roamnorthstays.com/guide/family-weekend" },
      { label: "2 days", href: "https://roamnorthstays.com/guide/2-days" },
      { label: "3 days", href: "https://roamnorthstays.com/guide/3-days" },
      { label: "5 days", href: "https://roamnorthstays.com/guide/5-days" },
    ],
    source: DATA,
    checked: D,
  },
  closing: {
    thanks:
      "Thank you for staying with Roam North Stays at Euclid Grand. Anything about your booking itself goes to your host in the booking app.",
    text: "Guest services by Xenia.",
    source: DATA,
    checked: D,
  },
  look: {
    cover: {
      kind: "type",
      title: ["Apartment", "243"],
      feature: "On the second floor of Euclid Grand, 1101 Euclid Ave, downtown Cleveland.",
      source: DATA,
      checked: D,
    },
    plates: { house: ["media/243-13.jpg", "media/243-14.jpg"] },
    plate: {
      src: "media/d1/plate.jpg",
      pins: [
        { step: 2, x: 112, y: 668 },
        { step: 3, x: 250, y: 420, covers: [4] },
        { step: 8, x: 548, y: 378, covers: [9] },
        { step: 5, x: 1025, y: 392, covers: [6, 7] },
      ],
      routes: [
        { kind: "stop", d: "M112,668 C140,580 200,480 250,420" },
        { kind: "foot", d: "M250,420 C290,530 430,566 500,548 C546,536 550,470 548,378" },
        { kind: "drive", d: "M250,420 C300,610 600,612 800,586 C960,566 1025,520 1025,392" },
      ],
    },
  },
};
