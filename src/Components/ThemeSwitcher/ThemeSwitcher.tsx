import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeOrigin } from "../../types/theme";
import { useTheme } from "../../utils/hooks/useTheme";
import { ArrowDownIcon, ArrowRightIcon, MoonIcon, SunIcon } from "./Icons";
import "./ThemeSwitcher.css";

const centerOf = (el: Element): ThemeOrigin => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
};

const ThemeSwitcher: React.FC = () => {
  const {
    themeName,
    switchToNextTheme,
    switchToThemeName,
    availableThemes,
    themeIsLight,
    nextThemeName,
    getTheme,
    isCustomTheme,
    removeTheme,
  } = useTheme();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const formatThemeName = (name: string): string => {
    return name
      .split("_")
      .join(" ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const getThemeTitle = (name: string): string => {
    const theme = getTheme(name);
    return theme?.title || formatThemeName(name);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        buttonRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !buttonRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDropdownOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKey);
    };
  }, []);

  return (
    <div className="theme-switcher-container">
      <div className="theme-switcher-pill">
        <button
          className="theme-switcher-section left"
          onClick={(e) =>
            switchToThemeName(
              themeIsLight ? "dark" : "light",
              centerOf(e.currentTarget)
            )
          }
          title={
            themeIsLight ? "Switch to dark theme" : "Switch to light theme"
          }
          aria-label={
            themeIsLight ? "Switch to dark theme" : "Switch to light theme"
          }
        >
          <span className="theme-switcher-icon" key={String(themeIsLight)}>
            {!themeIsLight ? <SunIcon /> : <MoonIcon />}
          </span>
        </button>

        <button
          className="theme-switcher-section middle"
          onClick={(e) => switchToNextTheme(centerOf(e.currentTarget))}
          title={`Switch to ${getThemeTitle(nextThemeName)} theme`}
          aria-label={`Switch to ${getThemeTitle(nextThemeName)} theme`}
        >
          <ArrowRightIcon />
          <span className="current-theme-name">
            {getThemeTitle(nextThemeName)}
          </span>
        </button>

        <div className="theme-switcher-section right">
          <button
            ref={buttonRef}
            className={`dropdown-toggle ${dropdownOpen ? "open" : ""}`}
            onClick={() => setDropdownOpen(!dropdownOpen)}
            title="View all themes"
            aria-label="View all themes"
            aria-expanded={dropdownOpen}
            aria-controls="theme-dropdown"
          >
            <ArrowDownIcon />
          </button>

          <div
            id="theme-dropdown"
            ref={dropdownRef}
            className={`dropdown-menu ${dropdownOpen ? "open" : ""}`}
            role="menu"
          >
            <ul className="themes-list">
              {availableThemes.map((name) => {
                const theme = getTheme(name);
                const select = (el: Element) =>
                  switchToThemeName(name, centerOf(el));

                return (
                  <li
                    key={name}
                    className={`theme-item ${
                      themeName === name ? "active" : ""
                    }`}
                    onClick={(e) => select(e.currentTarget)}
                    role="menuitemradio"
                    aria-checked={themeName === name}
                    tabIndex={dropdownOpen ? 0 : -1}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        select(e.currentTarget);
                      }
                    }}
                  >
                    {theme && (
                      <span
                        className="theme-swatch"
                        aria-hidden="true"
                        style={{ background: theme.background.base }}
                      >
                        <span style={{ background: theme.primary.base }} />
                        <span style={{ background: theme.accent.base }} />
                      </span>
                    )}
                    <span className="theme-name">{getThemeTitle(name)}</span>
                    {isCustomTheme(name) && (
                      <button
                        type="button"
                        className="theme-remove"
                        aria-label={`Delete ${getThemeTitle(name)} theme`}
                        title="Delete theme"
                        tabIndex={dropdownOpen ? 0 : -1}
                        onClick={(e) => {
                          e.stopPropagation();
                          removeTheme(name);
                        }}
                      >
                        ×
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <Link
              to="/theme"
              className="theme-create-link"
              tabIndex={dropdownOpen ? 0 : -1}
              onClick={() => setDropdownOpen(false)}
            >
              <span aria-hidden="true">+</span> Create your own
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSwitcher;
