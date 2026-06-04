import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTheme } from "../../utils/hooks/useTheme";
import { ArrowDownIcon, ArrowRightIcon, MoonIcon, SunIcon } from "./Icons";
import "./ThemeSwitcher.css";

const ThemeSwitcher: React.FC = () => {
  const {
    themeName,
    switchToNextTheme,
    switchToThemeName,
    availableThemes,
    themeIsLight,
    nextThemeName,
    getTheme,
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

  const toggleLightDark = () => {
    switchToThemeName(themeIsLight ? "dark" : "light");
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

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const getThemeTitle = (name: string): string => {
    const theme = getTheme(name);
    return theme?.title || formatThemeName(name);
  };

  return (
    <div className="theme-switcher-container">
      <div className="theme-switcher-pill">
        <button
          className="theme-switcher-section left"
          onClick={toggleLightDark}
          title={
            themeIsLight ? "Switch to dark theme" : "Switch to light theme"
          }
          aria-label={
            themeIsLight ? "Switch to dark theme" : "Switch to light theme"
          }
        >
          {!themeIsLight ? <SunIcon /> : <MoonIcon />}
        </button>

        <button
          className="theme-switcher-section middle"
          onClick={switchToNextTheme}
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

          {dropdownOpen && (
            <div
              className="dropdown-backdrop"
              onClick={() => setDropdownOpen(false)}
            />
          )}

          <div
            id="theme-dropdown"
            ref={dropdownRef}
            className={`dropdown-menu ${dropdownOpen ? "open" : ""}`}
            role="menu"
          >
            <ul className="themes-list">
              {availableThemes.map((name) => {
                const themeTitle = getThemeTitle(name);
                const isDarkMode = name === "dark";

                return (
                  <li
                    key={name}
                    className={`theme-item ${
                      themeName === name ? "active" : ""
                    }`}
                    onClick={() => {
                      switchToThemeName(name);
                    }}
                    style={{
                      borderBottom: isDarkMode
                        ? "1px solid rgb(from var(--background-dark2) r g b / 50%)"
                        : "none",
                    }}
                    role="menuitem"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        switchToThemeName(name);
                        setDropdownOpen(false);
                      }
                    }}
                  >
                    <span className="theme-name">{themeTitle}</span>
                  </li>
                );
              })}
              <Link
                to="/theme"
                style={{
                  color: "var(----background-light4)",
                }}
              >
                <li
                  className="theme-item"
                  role="menuitem"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      setDropdownOpen(false);
                    }
                  }}
                  style={{
                    borderTop:
                      "1px solid rgb(from var(--background-dark2) r g b / 50%)",
                    backgroundColor:
                      "rgb(from var(--background-dark2) r g b / 25%)",
                  }}
                >
                  <span className="theme-name">Create</span>
                </li>
              </Link>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeSwitcher;
