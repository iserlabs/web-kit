import type { GuideBrand } from "../brand";

/**
 * Token fixtures for the kit's own tests and fixture renders, copied from the
 * guest guide v2 spec (section 6). Each site holds its real tokens; these exist
 * so the kit can prove the contrast numbers and render the approved surfaces.
 */
export const sunMountainBrand: GuideBrand = {
  id: "sun-mountain",
  name: "Sun Mountain Stays",
  wordmark: { kind: "text", text: "Sun Mountain Stays", face: "wordmark" },
  mark: { src: "img/d2-sm-mark-ink.png", width: 96, height: 96 },
  faces: {
    display: { family: "Newsreader", fallback: "Georgia, serif", weight: 300, opsz: true },
    head: { family: "Newsreader", fallback: "Georgia, serif", weight: 400, opsz: true },
    text: { family: "Instrument Sans", fallback: "Arial, sans-serif", weight: 400, strong: 600 },
    figure: {
      family: "IBM Plex Mono",
      fallback: "ui-monospace, monospace",
      weight: 400,
      large: 300,
    },
    wordmark: { family: "Cinzel", fallback: "Georgia, serif", weight: 600 },
  },
  ink: "#1c2129",
  sec: "#45454b",
  accent: "#8f3a1f",
  accentText: "#8f3a1f",
  onPhoto: "#ffffff",
  button: { fill: "#e9c2a4", ink: "#1c2129", doneFill: "#1c2129", doneInk: "#f3ebdc" },
  fields: {
    arrival: "#e9c2a4",
    first: "#eed6aa",
    house: "#e5c3b9",
    know: "#dcd2e0",
    rules: "#d3dce3",
    out: "#cfe0ea",
    near: "#d6e2c9",
    paper: "#f3ebdc",
  },
  phone: "never",
  cachePrefix: "sms-guides",
  labels: { copyButton: "Copy password" },
};

export const columbusBrand: GuideBrand = {
  id: "columbus",
  name: "The Columbus Hotel",
  wordmark: {
    kind: "image",
    src: "img/d2-col-lockup.png",
    width: 331,
    height: 143,
    alt: "The Columbus Hotel, Middletown, NY",
  },
  faces: {
    display: { family: "Literata", fallback: "Georgia, serif", weight: 300, opsz: true },
    head: { family: "Literata", fallback: "Georgia, serif", weight: 400, opsz: true },
    text: { family: "Schibsted Grotesk", fallback: "Arial, sans-serif", weight: 400, strong: 600 },
    figure: { family: "Space Mono", fallback: "ui-monospace, monospace", weight: 400, large: 400 },
  },
  ink: "#16273d",
  sec: "#43506a",
  accent: "#8a4c10",
  accentText: "#8a4c10",
  onPhoto: "#16273d",
  button: { fill: "#16273d", ink: "#f7f1e5", doneFill: "#8a4c10", doneInk: "#f7f1e5" },
  fields: {
    arrival: "#eedcb6",
    first: "#f1d6b8",
    house: "#f1d6b8",
    know: "#f1d6b8",
    rules: "#d8e0ec",
    out: "#d8e0ec",
    near: "#d8e0ec",
    paper: "#f7f1e5",
  },
  phone: "allowed",
  cachePrefix: "columbus-guides",
  labels: { emergencies: "In an emergency", copyButton: "Copy password" },
};

/** Peak Experience: the live guide's own palette and faces (peakhouse.html), for the kit's renders. */
export const peakBrand: GuideBrand = {
  id: "peak",
  name: "Peak Experience",
  wordmark: { kind: "text", text: "Peak Experience", face: "display" },
  faces: {
    display: { family: "Libre Caslon Display", fallback: "Georgia, serif", weight: 400 },
    head: { family: "Libre Caslon Display", fallback: "Georgia, serif", weight: 400 },
    text: { family: "Hanken Grotesk", fallback: "Arial, sans-serif", weight: 400, strong: 500 },
    figure: { family: "Geist Mono", fallback: "ui-monospace, monospace", weight: 400, large: 400 },
  },
  ink: "#141413",
  sec: "#3a3936",
  accent: "#8a6a35",
  accentText: "#7a5c2b",
  onPhoto: "#ffffff",
  button: { fill: "#141413", ink: "#f7f5f1", doneFill: "#e6c98f", doneInk: "#141413" },
  fields: {
    arrival: "#f1ead9",
    first: "#f7f5f1",
    house: "#fbf7ee",
    know: "#f7f5f1",
    rules: "#fbf7ee",
    out: "#f7f5f1",
    near: "#fbf7ee",
    paper: "#f7f5f1",
  },
  phone: "allowed",
  cachePrefix: "peak-guides",
  labels: { copyButton: "Copy password", coverDoor: "Front door" },
};

/** Roam North Stays at Euclid Grand: the site's locked colors and faces (DECISIONS.md, 2026-12-01). */
export const euclidBrand: GuideBrand = {
  id: "euclid",
  name: "Roam North Stays at Euclid Grand",
  wordmark: { kind: "text", text: "Roam North Stays at Euclid Grand", face: "display" },
  mark: { src: "media/mark.png", width: 138, height: 144 },
  faces: {
    display: { family: "Source Serif 4", fallback: "Georgia, serif", weight: 400 },
    head: { family: "Source Serif 4", fallback: "Georgia, serif", weight: 400 },
    text: { family: "Source Sans 3", fallback: "Arial, sans-serif", weight: 400, strong: 600 },
    figure: {
      family: "Source Serif 4",
      fallback: "Georgia, serif",
      weight: 400,
      large: 400,
      numeric: "lining-nums tabular-nums",
    },
  },
  ink: "#313131",
  sec: "#4f463d",
  accent: "#3f5a6b",
  accentText: "#3f5a6b",
  onPhoto: "#ffffff",
  button: { fill: "#3f5a6b", ink: "#fcfaf6", doneFill: "#313131", doneInk: "#fcfaf6" },
  fields: {
    arrival: "#f3eee7",
    first: "#fcfaf6",
    house: "#f3eee7",
    know: "#fcfaf6",
    rules: "#f3eee7",
    out: "#fcfaf6",
    near: "#f3eee7",
    paper: "#fcfaf6",
  },
  phone: "allowed",
  cachePrefix: "euclid-guides",
  labels: { coverDoor: "Door code and KeyCafe code" },
};
