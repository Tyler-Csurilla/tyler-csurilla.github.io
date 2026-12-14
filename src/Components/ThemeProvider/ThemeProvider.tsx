import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { createRandomTheme, defaultThemes } from "../../data/ThemesData";
import {
  ColorScale,
  Theme,
  ThemeContextValue,
  ThemeOrigin,
} from "../../types/theme";
import isColorLight from "../../utils/calculation/isColorLight";
import { safeGetColorScale } from "../../utils/theme/safeColorScale";

interface ThemeProviderProps {
  children: ReactNode;
}

const THEME_KEY = "themeName";
const CUSTOM_THEMES_KEY = "customThemes";
const SCALE_STEPS = [
  "base",
  "light1",
  "light2",
  "light3",
  "light4",
  "light5",
  "dark1",
  "dark2",
  "dark3",
  "dark4",
  "dark5",
] as const;

export const ThemeContext = createContext<ThemeContextValue>({
  currentTheme: {} as Theme,
  themeName: "",
  nextThemeName: "",
  availableThemes: [],
  switchToNextTheme: () => {},
  switchToThemeName: () => {},
  addNewTheme: () => "",
  removeTheme: () => {},
  isCustomTheme: () => false,
  themeIsLight: false,
  getTheme: () => undefined,
});

const storage = {
  get(key: string) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Storage unavailable (private mode etc.)
    }
  },
};

function sanitizeTheme(value: unknown, fallbackTitle: string): Theme {
  const v = (value ?? {}) as Partial<Theme>;
  return {
    title: typeof v.title === "string" && v.title ? v.title : fallbackTitle,
    background: safeGetColorScale(v, "background"),
    primary: safeGetColorScale(v, "primary"),
    secondary: safeGetColorScale(v, "secondary"),
    accent: safeGetColorScale(v, "accent"),
    font_family:
      typeof v.font_family === "string" ? v.font_family : '"Inter", sans-serif',
  };
}

function loadCustomThemes(): Record<string, Theme> {
  try {
    const raw = JSON.parse(storage.get(CUSTOM_THEMES_KEY) || "{}");
    const result: Record<string, Theme> = {};
    for (const [key, value] of Object.entries(raw)) {
      if (key in defaultThemes) continue;
      result[key] = sanitizeTheme(value, key);
    }
    return result;
  } catch {
    return {};
  }
}

function saveCustomThemes(themes: Record<string, Theme>) {
  const custom = Object.fromEntries(
    Object.entries(themes).filter(([key]) => !(key in defaultThemes))
  );
  storage.set(CUSTOM_THEMES_KEY, JSON.stringify(custom));
}

const systemTheme = () =>
  window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

function applyThemeToDocument(theme: Theme) {
  const root = document.documentElement;
  root.style.setProperty("--font_family", theme.font_family);

  const setScale = (prefix: string, scale: ColorScale) => {
    for (const step of SCALE_STEPS) {
      root.style.setProperty(`--${prefix}-${step}`, scale[step]);
    }
  };
  setScale("background", theme.background);
  setScale("primary", theme.primary);
  setScale("secondary", theme.secondary);
  setScale("accent", theme.accent);

  const light = isColorLight(theme.background.base);
  root.style.colorScheme = light ? "light" : "dark";
  root.dataset.themeMode = light ? "light" : "dark";

  let meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]'
  );
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.appendChild(meta);
  }
  meta.content = theme.background.base;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => { ready: Promise<void> };
};

function runThemeTransition(update: () => void, origin?: ThemeOrigin) {
  const doc = document as ViewTransitionDocument;
  const reduceMotion = window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!origin || !doc.startViewTransition || reduceMotion) {
    update();
    return;
  }

  const { x, y } = origin;
  const radius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  doc
    .startViewTransition(() => flushSync(update))
    .ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 650,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    })
    .catch(() => {});
}

export const ThemeProvider: FC<ThemeProviderProps> = ({ children }) => {
  const [themes, setThemes] = useState<Record<string, Theme>>(() => ({
    ...defaultThemes,
    ...loadCustomThemes(),
  }));

  const [hasChosen, setHasChosen] = useState(() => {
    const stored = storage.get(THEME_KEY);
    return !!stored && stored in themes;
  });

  const [themeName, setThemeName] = useState<string>(() => {
    const stored = storage.get(THEME_KEY);
    return stored && stored in themes ? stored : systemTheme();
  });

  const currentTheme = themes[themeName] ?? themes.dark;

  useLayoutEffect(() => {
    applyThemeToDocument(currentTheme);
  }, [currentTheme]);

  // Until someone picks a theme, keep matching the OS light/dark setting.
  useEffect(() => {
    if (hasChosen) return;
    const query = window.matchMedia?.("(prefers-color-scheme: dark)");
    if (!query) return;
    const onChange = () => setThemeName(systemTheme());
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [hasChosen]);

  const switchToThemeName = useCallback(
    (name: string, origin?: ThemeOrigin) => {
      runThemeTransition(() => {
        if (name === "random") {
          setThemes((prev) => ({ ...prev, random: createRandomTheme() }));
        }
        setThemeName(name);
        setHasChosen(true);
      }, origin);
      storage.set(THEME_KEY, name);
    },
    []
  );

  const addNewTheme = useCallback((name: string, theme: Theme) => {
    const key = name in defaultThemes ? `custom_${name}` : name;
    setThemes((prev) => {
      const next = { ...prev, [key]: sanitizeTheme(theme, name) };
      saveCustomThemes(next);
      return next;
    });
    return key;
  }, []);

  const removeTheme = useCallback(
    (name: string) => {
      if (name in defaultThemes) return;
      setThemes((prev) => {
        const next = { ...prev };
        delete next[name];
        saveCustomThemes(next);
        return next;
      });
      if (name === themeName) {
        const fallback = systemTheme();
        setThemeName(fallback);
        storage.set(THEME_KEY, fallback);
      }
    },
    [themeName]
  );

  const themeNames = Object.keys(themes);
  const nextThemeName =
    themeNames[(themeNames.indexOf(themeName) + 1) % themeNames.length];

  return (
    <ThemeContext.Provider
      value={{
        currentTheme,
        themeName,
        nextThemeName,
        availableThemes: themeNames,
        switchToNextTheme: (origin) => switchToThemeName(nextThemeName, origin),
        switchToThemeName,
        addNewTheme,
        removeTheme,
        isCustomTheme: (name) => !(name in defaultThemes),
        themeIsLight: isColorLight(currentTheme.background.base),
        getTheme: (name) => themes[name],
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
