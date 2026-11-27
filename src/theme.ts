import { loadFont } from "@remotion/fonts";
import { staticFile } from "remotion";

const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATIN_EXT = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF";

const load = (family: string, file: string, weights: string[]) => {
  for (const w of weights) {
    loadFont({ family, url: staticFile(`fonts/${file}-${w}-latin.woff2`), weight: w, unicodeRange: LATIN, display: "block" });
    loadFont({ family, url: staticFile(`fonts/${file}-${w}-latin-ext.woff2`), weight: w, unicodeRange: LATIN_EXT, display: "block" });
  }
  return `"${family}", sans-serif`;
};

export const FONT = {
  anton: load("Anton", "anton", ["400"]),
  archivo: load("Archivo Black", "archivo", ["400"]),
  inter: load("Inter Tight", "intertight", ["400", "500", "600", "700", "800", "900"]),
  serif: load("Playfair Display", "playfair", ["700", "900"]),
  mono: load("Courier Prime", "courier", ["400", "700"]),
  rubik: load("Rubik Mono One", "rubikmono", ["400"]),
};

export const C: Record<string, string> = {
  green: "#76B900",
  greenDark: "#4E7A00",
  red: "#D7191F",
  redDark: "#8E0E13",
  black: "#0B0B0B",
  white: "#F7F5F0",
  paper: "#E9E6E0",
  yellow: "#F4C20D",
  gold: "#F2C230",
  blue: "#2F52FF",
  navy: "#0E1B3D",
  grey: "#8A8A8A",
};

export const col = (c?: string, fallback = C.white) => (c ? C[c] ?? c : fallback);

// grobe Zeichenbreite pro Font (in em, Großbuchstaben) für Auto-Fit
export const CHAR_W: Record<string, number> = {
  anton: 0.47,
  archivo: 0.68,
  mono: 1.02,
  inter: 0.62,
  serif: 0.62,
  gold: 1.02,
};

export const W = 1080;
export const H = 1920;
