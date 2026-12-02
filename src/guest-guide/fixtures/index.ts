import type { GuideBrand } from "../brand";
import type { Approval } from "../copy";
import type { GuideModel } from "../model";
import { columbusBrand, euclidBrand, peakBrand, sunMountainBrand } from "./brands";
import { columbus52Fixture } from "./columbus-52";
import {
  longNameFixture,
  longPasswordFixture,
  noPhotoFixture,
  unknownsFixture,
  wifiInMessageFixture,
} from "./edge";
import { euclid243Fixture } from "./euclid-243";
import { peakHouseFixture } from "./peak-house";
import { yaleFixture } from "./yale";

export { columbusBrand, euclidBrand, peakBrand, sunMountainBrand } from "./brands";
export { columbus52Fixture } from "./columbus-52";
export * from "./edge";
export { euclid243Fixture } from "./euclid-243";
export { peakHouseFixture } from "./peak-house";
export { yaleFixture } from "./yale";

/** The day every fixture is validated against. */
export const FIXTURE_TODAY = "2026-11-11";

/** Every section approved for the whole brand: the drafts preview without the "show" switch. */
export const ALL_APPROVED: Approval[] = (
  [
    "template-labels",
    "cover",
    "quick-find",
    "arrival",
    "first-hour",
    "house",
    "good-to-know",
    "rules",
    "checkout",
    "nearby",
    "help",
    "unknowns",
    "door-timing",
  ] as const
).map((section) => ({
  section,
  scope: "brand" as const,
  by: "Jake" as const,
  on: "2026-11-11",
  source: "fixture",
}));

export type Fixture = { id: string; model: GuideModel; brand: GuideBrand };

/** Every fixture the review surface renders. */
export const FIXTURES: Fixture[] = [
  { id: "yale", model: yaleFixture, brand: sunMountainBrand },
  { id: "columbus-52", model: columbus52Fixture, brand: columbusBrand },
  { id: "no-photo", model: noPhotoFixture, brand: sunMountainBrand },
  { id: "long-name", model: longNameFixture, brand: sunMountainBrand },
  { id: "long-password", model: longPasswordFixture, brand: sunMountainBrand },
  { id: "wifi-in-message", model: wifiInMessageFixture, brand: sunMountainBrand },
  { id: "unknowns", model: unknownsFixture, brand: sunMountainBrand },
];

/** The day the template fixtures (peak-house, euclid-243) were ported and are validated against. */
export const TEMPLATE_FIXTURE_TODAY = "2026-12-02";

/** One real house per look: each renders in every template (sms, peak, euclid). */
export const TEMPLATE_FIXTURES: Fixture[] = [
  { id: "yale", model: yaleFixture, brand: sunMountainBrand },
  { id: "peak-house", model: peakHouseFixture, brand: peakBrand },
  { id: "euclid-243", model: euclid243Fixture, brand: euclidBrand },
];

/** The fixture brands by id, for the guide-build CLI. */
export const FIXTURE_BRANDS: Record<string, GuideBrand> = {
  "sun-mountain": sunMountainBrand,
  columbus: columbusBrand,
  peak: peakBrand,
  euclid: euclidBrand,
};
