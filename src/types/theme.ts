export interface ColorScale {
  // Base color
  base: string;

  // Light variations - gets progressively lighter
  light1: string;
  light2: string;
  light3: string;
  light4: string;
  light5: string;

  // Dark variations - gets progressively darker
  dark1: string;
  dark2: string;
  dark3: string;
  dark4: string;
  dark5: string;
}

export interface Theme {
  title: string;
  background: ColorScale;
  primary: ColorScale;
  secondary: ColorScale;
  accent: ColorScale;
  font_family: string;
}

/** Screen point a theme change animates out from. */
export type ThemeOrigin = { x: number; y: number };

export interface ThemeContextValue {
  currentTheme: Theme;
  nextThemeName: string;
  themeName: string;
  switchToNextTheme: (origin?: ThemeOrigin) => void;
  availableThemes: string[];
  switchToThemeName: (newThemeName: string, origin?: ThemeOrigin) => void;
  addNewTheme: (newThemeName: string, newTheme: Theme) => string;
  removeTheme: (name: string) => void;
  isCustomTheme: (name: string) => boolean;
  themeIsLight: boolean;
  getTheme: (name: string) => Theme | undefined;
}
