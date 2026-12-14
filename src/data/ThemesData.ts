import { Theme } from "../types/theme";
import {
  generateColorScale,
  hslToHex,
} from "../utils/theme/generateColorScale";

const createTheme = (
  title: string,
  bgColor: string,
  primaryColor: string,
  secondaryColor: string,
  accentColor: string,
  fontFamily: string
): Theme => ({
  title,
  background: generateColorScale(bgColor),
  primary: generateColorScale(primaryColor),
  secondary: generateColorScale(secondaryColor),
  accent: generateColorScale(accentColor),
  font_family: fontFamily,
});

// Random, but readable: one hue family for the surface and text, with a
// roughly complementary accent.
export function createRandomTheme(): Theme {
  const hue = Math.random();
  const dark = Math.random() < 0.5;
  const accentHue = (hue + 0.4 + Math.random() * 0.2) % 1;
  const sat = 0.15 + Math.random() * 0.2;

  return createTheme(
    "Random",
    hslToHex(
      hue,
      sat,
      dark ? 0.09 + Math.random() * 0.05 : 0.93 + Math.random() * 0.04
    ),
    hslToHex(hue, 0.3, dark ? 0.88 : 0.17),
    hslToHex(hue, 0.2, dark ? 0.62 : 0.42),
    hslToHex(accentHue, 0.6 + Math.random() * 0.25, dark ? 0.62 : 0.45),
    '"Inter", sans-serif'
  );
}

export const defaultThemes: Record<string, Theme> = {
  light: createTheme(
    "Light",
    "#E8E8E8",
    "#333333",
    "#777777",
    "#555555",
    '"Inter", sans-serif'
  ),
  dark: createTheme(
    "Dark",
    "#282828",
    "#E0E0E0",
    "#A0A0A0",
    "#808080",
    '"Inter", sans-serif'
  ),
  morning_mist: createTheme(
    "Mist",
    "#F5F8FC",
    "#2E2C3C",
    "#7E76A3",
    "#B39DDB",
    '"Montserrat", sans-serif'
  ),
  pastel_pop: createTheme(
    "Rose",
    "#FFF7F9",
    "#3C2C33",
    "#AE8F97",
    "#FF92C2",
    '"Quicksand", sans-serif'
  ),
  arctic_aura: createTheme(
    "Arctic",
    "#F0FAFF",
    "#234D70",
    "#5DA4C5",
    "#00C8E0",
    '"Nunito", sans-serif'
  ),
  midnight_circuit: createTheme(
    "Midnight",
    "#12141B",
    "#D1D9FF",
    "#6B79A6",
    "#5373FF",
    '"Roboto Mono", monospace'
  ),
  noir_orchard: createTheme(
    "Forest",
    "#1A221A",
    "#DBFCD6",
    "#6E8F6A",
    "#3DBE6C",
    '"Merriweather", serif'
  ),
  crimson_void: createTheme(
    "Crimson",
    "#1B1314",
    "#F2CDD0",
    "#9C6E72",
    "#FF445E",
    '"Poppins", sans-serif'
  ),
  random: createRandomTheme(),
};
