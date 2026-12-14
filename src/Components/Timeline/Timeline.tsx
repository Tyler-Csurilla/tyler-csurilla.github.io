import { AnimatePresence, motion, useScroll, useSpring } from "motion/react";
import React, { useRef } from "react";
import { TimelineEntry } from "../../data/TimelineData";
import { trackPointer } from "../../utils/hooks/usePointerEffects";
import "./Timeline.css";

type TimelineProps = {
  entries: TimelineEntry[];
  openIds: Set<string>;
  onToggle: (id: string) => void;
  highlightId?: string | null;
};

const ChevronIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="16"
    height="16"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const ExternalIcon = () => (
  <svg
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
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

const TimelineItem: React.FC<{
  entry: TimelineEntry;
  isOpen: boolean;
  isHighlighted: boolean;
  onToggle: () => void;
}> = ({ entry, isOpen, isHighlighted, onToggle }) => {
  const panelId = `timeline-panel-${entry.id}`;
  const [firstNote, ...restNotes] = entry.notes ?? [];

  return (
    <motion.li
      id={`entry-${entry.id}`}
      className={`timeline__item${isOpen ? " is-open" : ""}${
        isHighlighted ? " is-highlighted" : ""
      }`}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <span className="timeline__node" aria-hidden="true">
        {entry.icon}
      </span>

      <article className="timeline__card" onPointerMove={trackPointer}>
        <button
          type="button"
          className="timeline__summary"
          onClick={onToggle}
          aria-expanded={isOpen}
          aria-controls={panelId}
        >
          <span className="timeline__meta">
            <span className="timeline__period">{entry.period}</span>
            {entry.badge && (
              <span className="timeline__badge">{entry.badge}</span>
            )}
          </span>

          <span className="timeline__heading">
            <span className="timeline__role">{entry.role}</span>
            <span className="timeline__org">{entry.org}</span>
          </span>

          <span className="timeline__toggle" aria-hidden="true">
            <span className="timeline__toggle-text">
              {isOpen ? "Less" : "Details"}
            </span>
            <ChevronIcon />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              id={panelId}
              key="panel"
              className="timeline__panel"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{
                height: { duration: 0.42, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.25 },
              }}
            >
              <div className="timeline__panel-inner">
                {entry.subtitle && (
                  <p className="timeline__subtitle">{entry.subtitle}</p>
                )}

                <ul className="timeline__highlights">
                  {entry.highlights.map((h, i) => (
                    <motion.li
                      key={h}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.12 + i * 0.06, duration: 0.35 }}
                    >
                      {h}
                    </motion.li>
                  ))}
                </ul>

                {entry.tags && entry.tags.length > 0 && (
                  <div className="timeline__tags">
                    {entry.tagsLabel && (
                      <span className="timeline__tags-label">
                        {entry.tagsLabel}
                      </span>
                    )}
                    <ul>
                      {entry.tags.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {firstNote && (
                  <div className="timeline__notes">
                    <p className="timeline__callout">{firstNote}</p>
                    {restNotes.map((n) => (
                      <p key={n}>{n}</p>
                    ))}
                  </div>
                )}

                {entry.link && (
                  <a
                    className="timeline__link"
                    href={entry.link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Learn more
                    <ExternalIcon />
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </article>
    </motion.li>
  );
};

const Timeline: React.FC<TimelineProps> = ({
  entries,
  openIds,
  onToggle,
  highlightId,
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: ["start 75%", "end 55%"],
  });
  const fill = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div className="timeline" ref={listRef}>
      <span className="timeline__line" aria-hidden="true">
        <motion.span className="timeline__line-fill" style={{ scaleY: fill }} />
      </span>
      <ol className="timeline__list">
        {entries.map((entry) => (
          <TimelineItem
            key={entry.id}
            entry={entry}
            isOpen={openIds.has(entry.id)}
            isHighlighted={highlightId === entry.id}
            onToggle={() => onToggle(entry.id)}
          />
        ))}
      </ol>
    </div>
  );
};

export default Timeline;
