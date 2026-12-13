import type { GuideModel, ItemV2, PhotoV2, PickV2 } from "../model";

/**
 * Fixture: Peak Experience, ported from the live hand-built guide
 * (peakexperiences.co/guide/peakhouse). Every line is the live page's own,
 * verbatim, except three kept out on purpose: the exterior camera rule (no
 * camera mention in any guest guide), the host's cell number and the Wi-Fi
 * network and password, which are fixture values of the same shape (this repo
 * is public; a credential or a private number never belongs in it). Photos
 * are the listing's own and the licensed local photographs the live page
 * credits; the files are not in this repo.
 */
const LIVE = "peakhouse.html, the live guide (peakexperiences.co/guide/peakhouse), read 2026-12-02";
const D = "2026-12-02";
const it = (label: string, body: string, extra: Partial<ItemV2> = {}): ItemV2 => ({
  label,
  body,
  source: LIVE,
  checked: D,
  ...extra,
});
const ph = (src: string, w: number, h: number, alt: string, room: string, credit?: string) =>
  ({
    src,
    width: w,
    height: h,
    alt,
    room,
    rights: "confirmed",
    ...(credit ? { credit } : {}),
  }) satisfies PhotoV2;
const maps = (q: string) => `https://www.google.com/maps/search/?api=1&query=${q}`;
const dir = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${q}`;
const pick = (p: Omit<PickV2, "source" | "checked">): PickV2 => ({
  ...p,
  source: LIVE,
  checked: D,
});

/** A stand-in for the host's cell, same shape; the live page prints the real one. */
const PHONE = "(719) 555-0142";

const photos: PhotoV2[] = [
  ph(
    "img/house/cover-v2.jpg",
    2400,
    1597,
    "The front of the house at dusk, windows lit, with Pikes Peak and the Front Range under a pink sky",
    "Exterior",
  ),
  ph(
    "img/house/front-door.jpg",
    1440,
    960,
    "The arched wooden double front doors with leaded glass, opening onto the entry hall",
    "Entry",
  ),
  ph(
    "img/house/living.jpg",
    1440,
    960,
    "Living room with a stone gas fireplace, sectional sofa and a wall of windows facing the mountains",
    "Living room",
  ),
  ph(
    "img/house/kitchen.jpg",
    1440,
    960,
    "Kitchen with wood cabinetry, double wall ovens and a center island",
    "Kitchen",
  ),
  ph(
    "img/house/primary-v2.jpg",
    1600,
    1067,
    "Primary suite with a king bed in white bedding, a stone gas fireplace and windows facing the mountains",
    "Primary suite",
  ),
  ph(
    "img/house/dining-v2.jpg",
    1600,
    1067,
    "Formal dining room with the table extended and eight upholstered chairs under a candle chandelier",
    "Dining room",
  ),
  ph(
    "img/house/primary-bath.jpg",
    1440,
    958,
    "Primary bathroom with a freestanding soaking tub and glass shower",
    "Primary bath",
  ),
  ph(
    "img/house/lounge.jpg",
    1440,
    960,
    "Lower-level movie lounge with oversized leather motion seats",
    "Movie lounge",
  ),
  ph(
    "img/house/hottub.jpg",
    1920,
    1278,
    "The private hot tub on the rear deck at sunset, with the mountains on the horizon",
    "Hot tub",
  ),
  ph(
    "img/house/deck-view.jpg",
    2560,
    1713,
    "The view from the deck: a green lawn falling away to the Front Range and Pikes Peak under a clear sky",
    "Deck",
  ),
  ph(
    "img/house/aerial.jpg",
    2560,
    1707,
    "Aerial view of the house on its open acreage with the Front Range and Pikes Peak behind",
    "Aerial",
  ),
  ph(
    "img/gotg.jpg",
    1920,
    919,
    "Garden of the Gods red rock formations with Pikes Peak behind",
    "Garden of the Gods",
    "Garden of the Gods with Pikes Peak by CaroleHenson (CC BY-SA 4.0), via Wikimedia Commons",
  ),
  ph(
    "img/chapel.jpg",
    1280,
    954,
    "The aluminum spires of the Cadet Chapel at the U.S. Air Force Academy",
    "Air Force Academy",
    "Air Force Academy Cadet Chapel by Carol M. Highsmith (public domain, Library of Congress), via Wikimedia Commons",
  ),
  ph(
    "img/peak.jpg",
    1400,
    930,
    "Pikes Peak above the foothills west of Colorado Springs",
    "Pikes Peak",
    "Pikes Peak by Milan Suvajac (CC BY-SA 4.0), via Wikimedia Commons",
  ),
  ph(
    "img/manitou.jpg",
    1280,
    960,
    "Historic brick storefronts on the main street of Manitou Springs",
    "Manitou Springs",
    "Manitou Springs by John Lloyd (CC BY 2.0), via Wikimedia Commons",
  ),
  ph(
    "img/picks/gunther.jpg",
    1600,
    1066,
    "A Gunther Toody's booth with a burger, cheese fries and a sundae under red diner seats",
    "Gunther Toody's",
    "Restaurant photos courtesy of Gunther Toody's, ViewHouse, Lazy Dog Restaurants (via KSL) and Cowboy Star",
  ),
  ph(
    "img/picks/viewhouse.jpg",
    1600,
    1066,
    "The View House patio in Colorado Springs, with umbrellas, white tablecloths and the rooftop deck above",
    "View House",
    "Restaurant photos courtesy of Gunther Toody's, ViewHouse, Lazy Dog Restaurants (via KSL) and Cowboy Star",
  ),
  ph(
    "img/picks/lazydog.jpg",
    1200,
    800,
    "Lazy Dog's BBQ bison meatloaf on mashed potatoes with spinach, gravy and crispy onions",
    "Lazy Dog",
    "Restaurant photos courtesy of Gunther Toody's, ViewHouse, Lazy Dog Restaurants (via KSL) and Cowboy Star",
  ),
  ph(
    "img/picks/cowboystar.jpg",
    1600,
    1067,
    "The Cowboy Star dining room in Colorado Springs, with tufted leather booths under warm Edison bulbs",
    "Cowboy Star",
    "Restaurant photos courtesy of Gunther Toody's, ViewHouse, Lazy Dog Restaurants (via KSL) and Cowboy Star",
  ),
];

export const peakHouseFixture: GuideModel = {
  slug: "peak-house",
  name: "Peak Experience",
  summary: {
    value:
      "Four suites, a private hot tub and Pikes Peak views from both levels, on 2.5 acres at the north end of Colorado Springs.",
    source: LIVE,
    checked: D,
  },
  address: {
    value: { street: "7310 Antelope Ln", city: "Colorado Springs", state: "CO", zip: "80920" },
    mapUrl: dir("7310+Antelope+Ln+Colorado+Springs+CO+80920"),
    note: "About a mile from Woodmen Road and I-25.",
    source: LIVE,
    checked: D,
  },
  checkIn: { value: "4:00 PM", source: LIVE, checked: D },
  checkOut: { value: "10:00 AM", source: LIVE, checked: D },
  glance: [
    {
      label: "Check-in",
      value: "4:00 PM",
      line: "Self check-in with your door code.",
      source: LIVE,
      checked: D,
    },
    {
      label: "Check-out",
      value: "10:00 AM",
      line: "Five small things before you go, listed below.",
      source: LIVE,
      checked: D,
    },
  ],
  timesNote: {
    value:
      "Early check-in or late checkout by the hour: $40 for one hour, $60 for two, $80 for three, $100 for four. Ask a day ahead.",
    source: LIVE,
    checked: D,
  },
  entry: {
    lock: {
      value: "A Yale keypad lock on the front door. The door doesn't lock by itself.",
      source: LIVE,
      checked: D,
    },
    hideLock: true,
    steps: {
      value: [
        "Press the Yale button at the top of the keypad to wake the lock, enter your code, then press the checkmark button.",
        "The door doesn't lock by itself. Press the Yale button on the keypad to lock it each time you head out, and check it before you leave for good.",
      ],
      source: LIVE,
      checked: D,
    },
    codeDelivery: {
      value:
        "Your code is the last four digits of the phone number on your reservation. It works from 4:00 PM on your arrival day.",
      source: LIVE,
      checked: D,
    },
    ifCodeFails: {
      value: [
        "If the keypad doesn't work, text me for the code to the combination box on the railing next to the door. There's a key inside that opens the front door.",
      ],
      source: LIVE,
      checked: D,
    },
    doorRows: {
      value: [
        {
          label: "To unlock",
          text: "Your code is the last four digits of the phone number on your reservation. Press the Yale button at the top of the keypad to wake the lock, enter your code, then press the checkmark button. It works from 4:00 PM on your arrival day.",
        },
        {
          label: "To lock",
          text: "The door doesn't lock by itself. Press the Yale button on the keypad to lock it each time you head out, and check it before you leave for good.",
        },
        {
          label: "Backup",
          text: "If the keypad doesn't work, text me for the code to the combination box on the railing next to the door. There's a key inside that opens the front door.",
        },
      ],
      source: LIVE,
      checked: D,
    },
    walk: {
      title: "Getting into 7310 Antelope Ln",
      intro:
        "The house sits on 2.5 acres about a mile from Woodmen Road and I-25. Once you're on the deck it feels remote, but dining, shopping and the interstate are minutes away. Colorado Springs Airport is 17 miles south.",
      steps: [
        {
          title: "Drive to the house",
          text: ["From Denver International it's about 80 miles south on I-25."],
          link: {
            label: "Directions to the house",
            href: dir("7310+Antelope+Ln+Colorado+Springs+CO+80920"),
          },
        },
        {
          title: "Park in the main driveway",
          text: [
            "There's plenty of room. The gravel drive to the right of the main garage belongs to the separate apartment, so please leave it clear.",
          ],
        },
        {
          title: "Let yourself in",
          text: [
            "Your code is the last four digits of the phone number on your reservation. Press the Yale button at the top of the front-door keypad, enter your code, then press the checkmark button. It works from 4:00 PM on your arrival day. There are two or three steps up at the front entrance.",
          ],
        },
        {
          title: "Move into your garage",
          text: [
            "The two-car garage nearest the front door is yours. The openers are on the kitchen table. Please don't park in front of the other two-car door, near the gate, and leave the gate itself to the apartment.",
          ],
        },
        {
          title: "Text me when you're in",
          text: [
            "One line is plenty. If anything isn't right when you walk in, tell me that evening and I'll fix it the next morning.",
          ],
        },
      ],
      source: LIVE,
      checked: D,
    },
  },
  parking: {
    value:
      "The two-car garage nearest the front door is yours; the openers are on the kitchen table. Or use the main driveway.\n\nKeep clear: the gravel drive to the right of the main garage (it's the apartment's), and the other two-car door near the gate.\n\nYou won't need the gate. It's off to the side and leads to the apartment and the detached garage, so please don't park there or drive through it or around the back of the house.",
    source: LIVE,
    checked: D,
  },
  wifi: {
    kind: "printed",
    network: { value: "FixtureLink 01", source: "fixture value", checked: D },
    password: { value: "fxtr4242abcd9", source: "fixture value", checked: D },
  },
  contact: {
    label:
      "Or message through the Airbnb app. I've been a Colorado Springs Realtor for 28 years, so if you have a question about the city, ask me.",
    name: "Tiffany",
    phone: PHONE,
    sms: true,
    emergencyLine: "For anything life-threatening, call 911 first and me second.",
    source: LIVE,
    checked: D,
  },
  sections: [
    {
      id: "first-hour",
      title: "First hour",
      items: [
        it(
          "The lower-level apartment",
          "A separate one-bedroom apartment is locked off on the lower level. It isn't part of your rental and may be occupied while you're here. It has its own entrance and parking, and you don't share any rooms, doors or amenities with it. All 5,000 square feet of the main house are yours.\n\nSound carries through the floors, so please keep things gentle between 10:00 PM and 7:00 AM. The detached garage isn't part of the rental either. We keep the mower and snow equipment there and need to reach it.",
        ),
        it(
          "Snow and ice",
          "We clear the driveway, the front walk and the steps after any snowfall, usually by mid-morning, with the steps done first. If you're arriving or leaving while it's snowing, text me and I'll have the steps cleared for you.",
        ),
      ],
    },
    {
      id: "house",
      title: "Four suites, two levels",
      groups: { Beds: { lines: true } },
      intro:
        "The main level holds the kitchen, living and dining rooms, the office and two of the suites. The other two suites, the movie lounge and the ping-pong table are downstairs. Every bedroom has its own bathroom.",
      items: [
        it(
          "Primary suite",
          "Main level. Tempur-Pedic bed with adjustable bases, mountain views, deck access, a sitting area with a gas fireplace, and a freestanding soaking tub.",
          { room: true, bed: "King" },
        ),
        it("Main-level suite", "Main level, with its own bathroom. New hybrid mattress.", {
          room: true,
          bed: "Queen",
        }),
        it("Lower-level king", "Downstairs, with its own bathroom. New hybrid mattress.", {
          room: true,
          bed: "King",
        }),
        it("Lower-level queen", "Downstairs, with its own bathroom. New hybrid mattress.", {
          room: true,
          bed: "Queen",
        }),
        it(
          "Air mattress",
          "For one more adult, by arrangement before you arrive. A setup fee applies, so confirm the amount with me first.",
          { room: true, bed: "Small queen" },
        ),
        it("Pack ’n Play", "For one infant or toddler. Already here, no charge.", {
          room: true,
          bed: "Crib",
        }),
        it(
          "Pillows and blankets",
          "Each bed has four or five pillows in different fills and lofts, so you can find the one you like, and every suite has extra blankets.",
          { group: "Beds" },
        ),
        it(
          "Kitchen",
          "Double ovens, a five-burner gas stove, dishwasher, microwave, toaster oven and toaster, with pots and pans for a full dinner.",
        ),
        it(
          "Coffee and tea",
          "Keurig and drip coffee makers, a selection of coffees, sugar and creamer. Tea and cooking spices too.",
        ),
        it(
          "Dining",
          "The formal table has an extension leaf and extra chairs for the whole group. The kitchen table seats six, plus two at the breakfast bar.",
        ),
        it(
          "Fireplaces",
          "Two gas fireplaces, in the living room and the primary suite, both yours to use. The switch is on the wall near each one.",
        ),
        it(
          "Downstairs",
          "A movie lounge with oversized leather motion seats, a ping-pong table, two oversized bean bags, and Uno, Monopoly, mini Jenga and puzzles. Sign in to your own streaming accounts on the TV, and sign out before you leave.",
        ),
        it(
          "Heat and air",
          "Air conditioning on the main level, thermostat in the main hallway. The lower level stays naturally cool and has its own thermostat for heat, on the wall at the base of the stairs.",
        ),
        it("Work", "A dedicated office on the main level and high-speed Wi-Fi throughout."),
        it(
          "Laundry",
          "Washer and dryer in the laundry room off the garage entry, detergent in the closet opposite them.",
        ),
        it(
          "The grill",
          "On the rear deck, connected to the house gas line, so there's no propane tank to swap. Please burn off the grates and put the cover back on after you cook.",
        ),
        it(
          "Blinds",
          "Between stays we keep the blinds closed to protect the house from the sun and hold the temperature. Open them however you like.",
        ),
        it(
          "Touch lamps",
          "The two floor lamps in the main-level family room turn on with a touch of the silver disc at the top of the stem. The lamps on the primary suite nightstands turn on when you touch the base.",
        ),
      ],
    },
    {
      id: "good-to-know",
      title: "Good to know",
      groups: {
        "Hot tub": {
          id: "hottub",
          title: "The hot tub, 15 minutes at a time",
          intro:
            "Year-round, sheltered on the rear deck, with two reclining lounge seats, and only for main-house guests. It's kept at 99°F, and you're welcome to turn it up, to no more than 104°F. At this altitude a soak hits harder than at sea level, so drink water and keep each one to about 15 minutes.",
          photo: "img/house/hottub.jpg",
        },
        "With kids": {
          id: "families",
          title: "Kids: Pack ’n Play and high chair",
          intro:
            "A Pack ’n Play and a high chair are always here at no extra charge. The Pack ’n Play is in the closet of the main-level queen suite and the high chair is in the laundry room closet. There's nothing to request.",
        },
        Altitude: {
          title: "You're above 6,000 feet",
          intro:
            "Most guests feel fine. A few get a headache or tire faster on the first day, and these four habits take care of most of it.",
          figures: [
            { value: "14,115 ft", label: "Pikes Peak summit, in view from the house" },
            { value: "6,035 ft", label: "Colorado Springs, where you’re sleeping" },
          ],
        },
      },
      items: [
        it(
          "Lift the cover",
          "First unclip all five clips, then fold the cover back onto the lifter.",
          {
            group: "Hot tub",
          },
        ),
        it(
          "Use the hot tub towels",
          "They're kept in the primary closet. Please leave the bath towels inside.",
          { group: "Hot tub" },
        ),
        it(
          "Cover it every time",
          "Close and clip the cover after every soak. It keeps the water hot for the next person and keeps small children out.",
          { group: "Hot tub" },
        ),
        it(
          "Tell me if the water looks off",
          "Cloudy, foamy or cooler than usual, text me rather than adding anything. The water care is handled for you.",
          { group: "Hot tub" },
        ),
        it(
          "Hot tub safety",
          "No glass in or near the tub. Children always with an adult, and the federal safety advice is no hot tub for children under five. If you're pregnant or have a heart condition, check with your doctor first, and skip it after a few drinks.",
          { group: "Hot tub" },
        ),
        it(
          "The stairs",
          "Two suites and the movie lounge are downstairs. If you have a crawler or a new walker, the main-level suites keep everyone on one floor at night.",
          { group: "With kids" },
        ),
        it(
          "The deck and the tub",
          "The rear deck sits high off the lawn and the hot tub is outdoors. Keep the deck door closed and the cover clipped whenever small children are up and about.",
          { group: "With kids" },
        ),
        it(
          "Drink more water than you think you need",
          "The air here is dry and you lose water faster. Start the day you arrive.",
          { group: "Altitude" },
        ),
        it(
          "Go easy on the first night's drinks",
          "Alcohol hits harder at altitude, and harder still in the hot tub.",
          { group: "Altitude" },
        ),
        it(
          "Wear sunscreen, even in winter",
          "The sun is stronger up here, and snow reflects it back at you.",
          { group: "Altitude" },
        ),
        it(
          "Hike early in summer",
          "Afternoon thunderstorms build over the mountains on most summer days. Plan to be off high ground by early afternoon. Pikes Peak's summit is 14,115 feet, so bring a warm layer for the top, even in July.",
          { group: "Altitude" },
        ),
      ],
    },
    {
      id: "rules",
      title: "House rules",
      intro: "They're short, and they match what you agreed to when you booked.",
      items: [
        it(
          "Eight guests, up to ten",
          "Eight in the four beds, plus one infant in the Pack ’n Play and one adult on the air mattress if we've arranged it. The guest count you booked is the count that stays overnight.",
        ),
        it(
          "Quiet hours, 10:00 PM to 7:00 AM",
          "Out of consideration for anyone staying in the apartment below, and for the neighbors.",
        ),
        it(
          "Daytime visitors welcome",
          "Friends are welcome to stop by during the day. Parties and events aren't allowed, and Airbnb doesn't permit them either.",
        ),
        it(
          "No pets",
          "Service animals are welcome as the law provides. Emotional support animals aren't covered.",
        ),
        it(
          "The booking guest is 21 or older",
          "And that person stays in the house for the whole stay.",
        ),
        it(
          "No smoking or vaping indoors",
          "Outdoors only, away from the doors and the hot tub, and well away from the apartment below so the smoke doesn't reach its guest.",
        ),
        it(
          "Something broke?",
          "Tell me. It happens in every house, and it's much easier to fix before the next guest arrives.",
        ),
      ],
    },
    {
      id: "checkout",
      title: "Checkout by 10:00 AM",
      intro: "No need to strip the beds or wash dishes by hand. Five things and you're done.",
      items: [
        it("Start the dishwasher", "Load what's left and run it."),
        it("Gather the used towels", "Leave them in the bathroom of each suite."),
        it(
          "Take the trash out",
          "Bags go in the bins in your garage. We take the bins out for Monday pickup, so there's nothing to haul to the road. There's no recycling pickup here.",
        ),
        it("Cover the hot tub", "Cover on, every strap clipped."),
        it(
          "Lock up",
          "Close all the windows, put the garage openers back on the kitchen table, close the garage, and lock the front door with the Yale button on the keypad, since it doesn't lock by itself. Text me once you're on the road.",
        ),
      ],
    },
    {
      id: "help",
      title: "Emergencies: call 911 first",
      intro: "Then call me. For everything else, text me any time of day.",
      items: [
        it(
          "Nearest emergency room",
          "UCHealth Memorial Hospital North\n4050 Briargate Parkway\nOpen 24 hours. (719) 364-5000",
          {
            link: {
              label: "Directions to the ER",
              href: dir("UCHealth+Memorial+Hospital+North+4050+Briargate+Pkwy+Colorado+Springs+CO"),
            },
          },
        ),
        it(
          "Other numbers",
          "Police, fire, ambulance: 911\nColorado Springs Police, non-emergency: (719) 444-7000\nEl Paso County Sheriff, non-emergency: (719) 390-5555\nPoison control: (800) 222-1222",
        ),
        it(
          "In the house",
          "Smoke and carbon monoxide alarms are installed.\nFire extinguisher: under the kitchen sink\nFirst aid kit: in the drawer next to the fridge\nWater shut-off, breakers and Wi-Fi router: in the mechanical room, which stays locked. Text me and I’ll send you the code.",
        ),
      ],
    },
  ],
  tables: [],
  nearby: [
    pick({
      name: "Garden of the Gods",
      kind: "day-trip",
      note: "Red sandstone fins standing in front of Pikes Peak, with paved and dirt trails around them. Entry is free. Go at sunrise or late in the day for the best light and the emptiest parking lots.",
      url: maps("Garden+of+the+Gods+Visitor+Center+Colorado+Springs"),
      distance: "9 mi",
      photo: "img/gotg.jpg",
    }),
    pick({
      name: "Air Force Academy",
      kind: "day-trip",
      note: "Visiting a cadet? The South Gate is the close one. Visitor access rules and the Cadet Chapel's long renovation both change, so check the Academy's visitor page the day before and bring photo ID for everyone over 18.",
      url: maps("USAFA+Visitor+Center+Colorado+Springs"),
      distance: "3 mi",
      photo: "img/chapel.jpg",
    }),
    pick({
      name: "Pikes Peak",
      kind: "day-trip",
      note: "14,115 feet at the top. Drive the Pikes Peak Highway or ride the Cog Railway up from Manitou Springs. Summer days can need a reservation, so check before you go, and bring a jacket.",
      url: maps("Pikes+Peak+Highway+Cascade+CO"),
      photo: "img/peak.jpg",
    }),
    pick({
      name: "Manitou Springs",
      kind: "day-trip",
      note: "An old mountain town with mineral springs you can drink from, a walkable main street, and the Manitou Incline for anyone who wants a hard morning. The Incline needs a free reservation.",
      url: maps("Manitou+Springs+CO"),
      photo: "img/manitou.jpg",
    }),
    pick({
      name: "Gunther Toody’s, 5490 E. Woodmen Rd, 80920",
      kind: "dinner",
      label: "Breakfast",
      note: "A fun, casual diner. Get the omelets or the cinnamon roll pancakes.",
      url: maps("Gunther+Toodys+5490+E+Woodmen+Rd+Colorado+Springs+CO+80920"),
      photo: "img/picks/gunther.jpg",
    }),
    pick({
      name: "View House, 7114 Campus Dr, 80920",
      kind: "dinner",
      label: "Sunday brunch",
      note: "Brunch buffet every Sunday, 10:00 AM to 2:00 PM, with a big patio and a rooftop deck.",
      url: maps("View+House+7114+Campus+Dr+Colorado+Springs+CO+80920"),
      photo: "img/picks/viewhouse.jpg",
    }),
    pick({
      name: "Lazy Dog, 7605 N. Academy Blvd, 80920",
      kind: "dinner",
      label: "Casual dinner",
      note: "My favorite is the BBQ bison meatloaf.",
      url: maps("Lazy+Dog+7605+N+Academy+Blvd+Colorado+Springs+CO+80920"),
      photo: "img/picks/lazydog.jpg",
    }),
    pick({
      name: "Cowboy Star, 5198 N. Nevada Ave #150, 80918",
      kind: "dinner",
      label: "Dinner worth booking",
      note: "An upscale steakhouse. Order the filet. Great energy and great food.",
      url: maps("Cowboy+Star+5198+N+Nevada+Ave+Colorado+Springs+CO+80918"),
      photo: "img/picks/cowboystar.jpg",
    }),
    pick({
      name: "King Soopers, 6930 N. Academy Blvd, 80918",
      kind: "grocery",
      note: "Colorado’s everyday grocery chain, at Woodmen and Academy.",
      url: maps("King+Soopers+6930+N+Academy+Blvd+Colorado+Springs+CO+80918"),
      mapUrl: dir("King+Soopers+6930+N+Academy+Blvd+Colorado+Springs+CO+80918"),
      distance: "1.4 mi, about 4 min",
    }),
    pick({
      name: "Whole Foods Market, 7635 N. Academy Blvd, 80920",
      kind: "grocery",
      note: "",
      url: maps("Whole+Foods+Market+7635+N+Academy+Blvd+Colorado+Springs+CO+80920"),
      mapUrl: dir("Whole+Foods+Market+7635+N+Academy+Blvd+Colorado+Springs+CO+80920"),
      distance: "2.0 mi, about 5 min",
    }),
    pick({
      name: "Trader Joe’s, 5342 N. Nevada Ave, 80918",
      kind: "grocery",
      note: "",
      url: maps("Trader+Joe%27s+5342+N+Nevada+Ave+Colorado+Springs+CO+80918"),
      mapUrl: dir("Trader+Joe%27s+5342+N+Nevada+Ave+Colorado+Springs+CO+80918"),
      distance: "4.1 mi, about 10 min",
    }),
    pick({
      name: "Costco, 5050 N. Nevada Ave, 80918",
      kind: "grocery",
      note: "Membership needed. Gas and a pharmacy on site.",
      url: maps("Costco+5050+N+Nevada+Ave+Colorado+Springs+CO+80918"),
      mapUrl: dir("Costco+5050+N+Nevada+Ave+Colorado+Springs+CO+80918"),
      distance: "4.6 mi, about 12 min",
    }),
    pick({
      name: "Walgreens, 2785 Dublin Blvd, 80918",
      kind: "grocery",
      label: "Pharmacy",
      note: "Drive-up pharmacy window.",
      url: maps("Walgreens+2785+Dublin+Blvd+Colorado+Springs+CO+80918"),
      mapUrl: dir("Walgreens+2785+Dublin+Blvd+Colorado+Springs+CO+80918"),
      distance: "1.2 mi, about 3 min",
    }),
    pick({
      name: "King Soopers Fuel Center, 6740 N. Academy Blvd, 80918",
      kind: "grocery",
      label: "Gas",
      note: "Next to the King Soopers above.",
      url: maps("King+Soopers+Fuel+Center+6740+N+Academy+Blvd+Colorado+Springs+CO+80918"),
      mapUrl: dir("King+Soopers+Fuel+Center+6740+N+Academy+Blvd+Colorado+Springs+CO+80918"),
      distance: "1.5 mi, about 4 min",
    }),
    pick({
      name: "UCHealth Memorial Hospital North, 4050 Briargate Parkway",
      kind: "er",
      note: "Open 24 hours. (719) 364-5000",
      url: maps("UCHealth+Memorial+Hospital+North+4050+Briargate+Pkwy+Colorado+Springs+CO"),
      mapUrl: dir("UCHealth+Memorial+Hospital+North+4050+Briargate+Pkwy+Colorado+Springs+CO"),
    }),
  ],
  photos,
  area: {
    title: "Around Colorado Springs",
    picksNote: "Photos from each restaurant.",
    intro:
      "You're at the north end of the city, close to the Air Force Academy's South Gate and the New Santa Fe Regional Trail, and a straight run down I-25 to everything else.",
    distances: [
      { value: "3 mi", label: "Briargate shops and dining" },
      { value: "3 mi", label: "U.S. Air Force Academy" },
      { value: "5 mi", label: "InterQuest Parkway" },
      { value: "9 mi", label: "Garden of the Gods" },
      { value: "17 mi", label: "Colorado Springs Airport" },
    ],
    source: LIVE,
    checked: D,
  },
  closing: {
    thanks: "Thank you for staying with us.",
    text: "If the house treated you well, a review helps more than you'd think. Coming back to Colorado Springs? Search Peak Experience on Airbnb.",
    link: {
      label: "Peak Experience on Airbnb",
      href: "https://www.airbnb.com/rooms/1779881594770112730",
    },
    credits:
      "House photographs from the Peak Experience listing. Local photographs used under their licenses: Garden of the Gods with Pikes Peak by CaroleHenson (CC BY-SA 4.0), Pikes Peak by Milan Suvajac (CC BY-SA 4.0), Air Force Academy Cadet Chapel by Carol M. Highsmith (public domain, Library of Congress), Manitou Springs by John Lloyd (CC BY 2.0), all via Wikimedia Commons. Restaurant photos courtesy of Gunther Toody's, ViewHouse, Lazy Dog Restaurants (via KSL) and Cowboy Star.",
    source: LIVE,
    checked: D,
  },
  look: {
    cover: {
      kind: "photo",
      src: "img/house/cover-v2.jpg",
      focus: { portrait: "50% 45%", landscape: "50% 50%" },
      layout: "low",
      nameInk: "onPhoto",
      factsInk: "ink",
      // Not measured: the peak look sets this photo under its own shade. 0 records "no measurement".
      measured: { on: D, worstName: 0, worstFacts: 0, tool: "design-check" },
      portrait: { src: "img/house/cover-v2.jpg", width: 2400, height: 1597 },
      wide: { src: "img/house/cover-v2.jpg", width: 2400, height: 1597 },
    },
    plates: { arrival: "img/house/front-door.jpg" },
    captions: {
      "img/house/front-door.jpg": "The front doors, with the digital lock",
      "img/house/hottub.jpg": "The hot tub on the rear deck, at sunset",
    },
    gallery: [
      "img/house/living.jpg",
      "img/house/kitchen.jpg",
      "img/house/primary-v2.jpg",
      "img/house/dining-v2.jpg",
      "img/house/primary-bath.jpg",
      "img/house/lounge.jpg",
    ],
    heroFact: { value: "6,035 ft", label: "Above sea level" },
    order: {
      "Hot tub": [
        "good-to-know.lift-the-cover",
        "good-to-know.use-the-hot-tub-towels",
        "good-to-know.cover-it-every-time",
        "good-to-know.tell-me-if-the-water-looks-off",
      ],
      Altitude: [
        "good-to-know.drink-more-water-than-you-think-you-need",
        "good-to-know.go-easy-on-the-first-night-s-drinks",
        "good-to-know.wear-sunscreen-even-in-winter",
        "good-to-know.hike-early-in-summer",
      ],
    },
    interludes: [
      {
        after: "Altitude",
        src: "img/house/deck-view.jpg",
        title: "Pikes Peak, from the deck.",
        focus: "50% 45%",
      },
      {
        after: "checkout",
        src: "img/house/aerial.jpg",
        title: "Two and a half acres, with the Front Range behind.",
        line: "Peak Experience from above",
        focus: "50% 40%",
      },
    ],
  },
};
