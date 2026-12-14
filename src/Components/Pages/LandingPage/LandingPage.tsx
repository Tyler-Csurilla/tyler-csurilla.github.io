import { motion, useInView } from "motion/react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useLocation } from "react-router-dom";
import archiveDemo from "../../../Assets/archive/archive_demo.gif";
import archiveFallback from "../../../Assets/archive/fallback.png";
import {
  allEntries,
  educationEntries,
  experienceEntries,
  stackHighlights,
} from "../../../data/TimelineData";
import JourneyOverview from "../../JourneyOverview/JourneyOverview";
import LogoHeadshot from "../../Logo/LandingLogo";
import MagneticLink from "../../MagneticLink/MagneticLink";
import ScreenExtender from "../../ScreenExtender/ScreenExtender";
import Timeline from "../../Timeline/Timeline";
import { useTilt } from "../../../utils/hooks/usePointerEffects";
import "./LandingPage.css";

const GitHubIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

const LinkedInIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
  </svg>
);

const SectionHeader: React.FC<{
  index: string;
  title: string;
  lede?: string;
}> = ({ index, title, lede }) => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  return (
    <motion.header
      ref={ref}
      className={`section__header${inView ? " is-in" : ""}`}
      initial={{ opacity: 0, y: 14 }}
      animate={inView ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="section__index">{index}</span>
      <h2 className="section__title">{title}</h2>
      {lede && <p className="section__lede">{lede}</p>}
    </motion.header>
  );
};

const LandingPage: React.FC = () => {
  const location = useLocation();

  const [showScrollIndicator, setShowScrollIndicator] = useState(true);
  const tilt = useTilt(3);
  const routeSearchParams = new URLSearchParams(location.search);
  const pageSearchParams = new URLSearchParams(window.location.search);
  const showHistoryModal =
    routeSearchParams.get("from") === "history" ||
    pageSearchParams.get("from") === "history";
  const [historyModalDismissed, setHistoryModalDismissed] = useState(false);
  const [archiveDemoLoaded, setArchiveDemoLoaded] = useState(false);
  const shouldShowHistoryModal = showHistoryModal && !historyModalDismissed;

  const [openIds, setOpenIds] = useState<Set<string>>(
    () => new Set([experienceEntries[experienceEntries.length - 1].id])
  );
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const highlightTimer = useRef<number | undefined>(undefined);

  const toggleEntry = useCallback((id: string) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const selectEntry = useCallback((id: string) => {
    setOpenIds((prev) => new Set(prev).add(id));
    setHighlightId(null);
    requestAnimationFrame(() => {
      setHighlightId(id);
      document
        .getElementById(`entry-${id}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    window.clearTimeout(highlightTimer.current);
    highlightTimer.current = window.setTimeout(
      () => setHighlightId(null),
      1600
    );
  }, []);

  useEffect(() => () => window.clearTimeout(highlightTimer.current), []);

  // Delayed so ScreenExtender's resize (after 100ms) doesn't throw off the scroll.
  useEffect(() => {
    if (!location.hash) return;
    const timer = window.setTimeout(() => {
      document
        .getElementById(location.hash.substring(1))
        ?.scrollIntoView({ behavior: "smooth" });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [location]);

  useEffect(() => {
    function handleScroll() {
      setShowScrollIndicator(window.scrollY === 0);
    }
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const historyModal =
    shouldShowHistoryModal &&
    createPortal(
      <div
        className="history-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="history-modal-title"
      >
        <button
          className="history-modal__backdrop"
          aria-label="Close project introduction"
          onClick={() => setHistoryModalDismissed(true)}
        />

        <motion.section
          className="history-modal__panel"
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
        >
          <button
            className="history-modal__close"
            aria-label="Close project introduction"
            onClick={() => setHistoryModalDismissed(true)}
          >
            &times;
          </button>

          <div className="history-modal__visual" aria-hidden="true">
            <div className="history-modal__source">
              <span>Welcome from</span>
              <strong>seethehistoryofsomebody.com</strong>
            </div>
            <div className="history-modal__media-frame">
              <img
                className="history-modal__media history-modal__media--fallback"
                src={archiveFallback}
                alt=""
              />
              <img
                className={`history-modal__media history-modal__media--demo ${
                  archiveDemoLoaded ? "loaded" : ""
                }`}
                src={archiveDemo}
                alt=""
                onLoad={() => setArchiveDemoLoaded(true)}
              />
            </div>
          </div>

          <div className="history-modal__content">
            <p className="history-modal__kicker">Thanks for visiting</p>
            <h2 id="history-modal-title">
              I am looking for my next software engineering role.
            </h2>
            <p>
              The history site is not a real service yet. It is a side project I
              am building because I like making thoughtful things that help
              people hold onto what matters.
            </p>
            <p>
              The idea is simple: a warm archive for family photos, captions,
              timelines, and stories. More importantly, I am Tyler Csurilla, a
              recently unemployed full-stack engineer in Pittsburgh, and I am
              actively looking for work.
            </p>
            <p className="history-modal__availability">
              If your team needs someone who can build thoughtfully across the
              stack and care about the product details, I would love to talk.
            </p>

            <div className="history-modal__actions">
              <a
                href="https://linkedin.com/in/csurilla"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/tyler-csurilla"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub
              </a>
            </div>
          </div>
        </motion.section>
      </div>,
      document.body
    );

  return (
    <>
      {historyModal}
      <div className="landing-page">
        <section id="top" className="hero">
          <div className="landing-page__header">
            <LogoHeadshot />
          </div>

          <motion.p
            className="hero__status"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
          >
            <svg
              className="hero__status-icon"
              viewBox="0 0 24 24"
              width="13"
              height="13"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            Pittsburgh, PA
          </motion.p>

          <motion.div
            whileInView={{ opacity: [0, 1] }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 2 }}
            className="tagline faded-corner-borders"
            style={tilt.style}
            onPointerMove={tilt.onPointerMove}
            onPointerLeave={tilt.onPointerLeave}
          >
            <h2 className="tagline__role">
              <span>Full-Stack</span>
              <span>Engineer</span>
            </h2>
            <span className="tagline__divider" aria-hidden="true" />
            <p className="tagline__exp">3+ years of experience.</p>
          </motion.div>

          <ul className="hero__stack" aria-label="Tools I work with">
            {stackHighlights.map((tool, i) => (
              <motion.li
                key={tool}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 + i * 0.07, duration: 0.45 }}
              >
                {tool}
              </motion.li>
            ))}
          </ul>

          <div className="social-links">
            <MagneticLink
              href="https://github.com/tyler-csurilla"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Profile"
            >
              <GitHubIcon />
              <span>GitHub</span>
            </MagneticLink>
            <MagneticLink
              href="https://linkedin.com/in/csurilla"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn Profile"
            >
              <LinkedInIcon />
              <span>LinkedIn</span>
            </MagneticLink>
          </div>
        </section>

        <ScreenExtender>
          <div
            className="scroll-down-indicator scroll-down-indicator--bottom"
            style={{
              opacity: showScrollIndicator ? 1 : 0,
              pointerEvents: showScrollIndicator ? "auto" : "none",
            }}
          >
            <button
              type="button"
              aria-label="Scroll to timeline"
              className="scroll-down-link"
              onClick={() =>
                document
                  .getElementById("My-Journey")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" })
              }
            >
              <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{
                  duration: 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="mouse-svg-wrapper"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="5" y="2" width="14" height="20" rx="7" />
                  <path d="M12 6v4" />
                </svg>
              </motion.div>
              <span className="scroll-down-text">scroll</span>
            </button>
          </div>
        </ScreenExtender>

        <section id="My-Journey" className="section">
          <SectionHeader
            index="02"
            title="Journey"
            lede="School and work on one ruler. Pick any bar to jump straight to it."
          />
          <JourneyOverview entries={allEntries} onSelect={selectEntry} />
        </section>

        <section id="My-Education" className="section">
          <SectionHeader
            index="03"
            title="Education"
            lede="Where the fundamentals came from."
          />
          <Timeline
            entries={educationEntries}
            openIds={openIds}
            onToggle={toggleEntry}
            highlightId={highlightId}
          />
        </section>

        <section id="My-Experience" className="section">
          <SectionHeader
            index="04"
            title="Experience"
            lede="Full-stack work on enterprise apps used by thousands."
          />
          <Timeline
            entries={experienceEntries}
            openIds={openIds}
            onToggle={toggleEntry}
            highlightId={highlightId}
          />
        </section>

        <motion.section
          className="contact faded-corner-borders"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="contact__kicker">Say hello</p>
          <h2 className="contact__title">Thanks for scrolling this far.</h2>
          <p className="contact__text">
            If you want to talk shop or compare notes on building thoughtful
            software, I&apos;m easy to find.
          </p>
          <div className="contact__actions">
            <MagneticLink
              className="button button--primary"
              href="https://linkedin.com/in/csurilla"
              target="_blank"
              rel="noopener noreferrer"
            >
              <LinkedInIcon />
              Connect on LinkedIn
            </MagneticLink>
            <MagneticLink
              className="button"
              href="https://github.com/tyler-csurilla"
              target="_blank"
              rel="noopener noreferrer"
            >
              <GitHubIcon />
              GitHub
            </MagneticLink>
          </div>
        </motion.section>
      </div>
    </>
  );
};

export default LandingPage;
