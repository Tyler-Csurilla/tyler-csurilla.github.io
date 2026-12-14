import { AnimatePresence, motion, useInView } from "motion/react";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { TimelineEntry, TimelineKind } from "../../data/TimelineData";
import "./JourneyOverview.css";

type JourneyOverviewProps = {
  entries: TimelineEntry[];
  onSelect: (id: string) => void;
};

type Tooltip = { entry: TimelineEntry; x: number; y: number };

const lanes: { kind: TimelineKind; label: string }[] = [
  { kind: "education", label: "Learning" },
  { kind: "work", label: "Working" },
];

// Overlapping bars in the same lane get stacked onto separate rows.
function packRows(items: { id: string; start: number; end: number }[]) {
  const rowEnds: number[] = [];
  const rowOf: Record<string, number> = {};
  [...items]
    .sort((a, b) => a.start - b.start)
    .forEach((item) => {
      let row = rowEnds.findIndex((end) => end <= item.start + 0.01);
      if (row === -1) {
        row = rowEnds.length;
        rowEnds.push(item.end);
      } else {
        rowEnds[row] = item.end;
      }
      rowOf[item.id] = row;
    });
  return { rowOf, rowCount: Math.max(1, rowEnds.length) };
}

const JourneyOverview: React.FC<JourneyOverviewProps> = ({
  entries,
  onSelect,
}) => {
  const now = useMemo(() => {
    const d = new Date();
    return d.getFullYear() + d.getMonth() / 12;
  }, []);

  const minYear = Math.floor(Math.min(...entries.map((e) => e.start)));
  const maxYear = Math.max(
    Math.ceil(now),
    Math.ceil(Math.max(...entries.map((e) => e.end ?? now)))
  );
  const span = maxYear - minYear;
  const pct = (year: number) => ((year - minYear) / span) * 100;
  const years = Array.from({ length: span + 1 }, (_, i) => minYear + i);

  const plotRef = useRef<HTMLDivElement>(null);
  const [plotWidth, setPlotWidth] = useState(0);
  const [tooltip, setTooltip] = useState<Tooltip | null>(null);
  const [waving, setWaving] = useState(false);

  const revealed = useInView(plotRef, { once: true, amount: 0.4 });
  const inView = useInView(plotRef, { amount: 0.6 });

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setPlotWidth(entry.contentRect.width)
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Sweep a hover wave across the bars so it's obvious they're clickable.
  useEffect(() => {
    if (!inView) return;
    const start = window.setTimeout(() => setWaving(true), 1500);
    const stop = window.setTimeout(() => setWaving(false), 3300);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(stop);
      setWaving(false);
    };
  }, [inView]);

  const showTooltip = (entry: TimelineEntry, bar: HTMLElement) => {
    const plot = plotRef.current;
    if (!plot) return;
    const p = plot.getBoundingClientRect();
    const b = bar.getBoundingClientRect();
    const half = Math.min(110, p.width / 2);
    const center = b.left + b.width / 2 - p.left;
    setTooltip({
      entry,
      x: Math.min(Math.max(center, half), p.width - half),
      y: b.top - p.top,
    });
  };

  return (
    <div className={`journey${waving ? " is-waving" : ""}`}>
      <div className="journey__plot" ref={plotRef}>
        {lanes.map((lane, laneIndex) => {
          const items = entries.filter((e) => e.kind === lane.kind);
          const { rowOf, rowCount } = packRows(
            items.map((e) => ({ id: e.id, start: e.start, end: e.end ?? now }))
          );

          return (
            <div className="journey__lane" key={lane.kind}>
              <span className="journey__lane-label">{lane.label}</span>
              <div
                className="journey__track"
                style={{ "--rows": rowCount } as React.CSSProperties}
              >
                <div className="journey__grid" aria-hidden="true">
                  {years.map((y) => (
                    <span key={y} style={{ left: `${pct(y)}%` }} />
                  ))}
                </div>

                {items.map((item, i) => {
                  const left = pct(item.start);
                  const width = Math.max(pct(item.end ?? now) - left, 1.2);
                  const showLabel =
                    (width / 100) * plotWidth > item.short.length * 6.8 + 10;

                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      className={`journey__bar journey__bar--${lane.kind}${
                        tooltip?.entry.id === item.id ? " is-hovered" : ""
                      }`}
                      style={
                        {
                          left: `${left}%`,
                          width: `${width}%`,
                          top: `calc(${rowOf[item.id]} * (var(--bar-h) + 4px))`,
                          "--x": left.toFixed(1),
                        } as React.CSSProperties
                      }
                      initial={{ scaleX: 0, opacity: 0 }}
                      animate={
                        revealed
                          ? { scaleX: 1, opacity: 1 }
                          : { scaleX: 0, opacity: 0 }
                      }
                      transition={{
                        delay: 0.15 + laneIndex * 0.25 + i * 0.12,
                        duration: 0.7,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      onMouseEnter={(e) => showTooltip(item, e.currentTarget)}
                      onMouseLeave={() => setTooltip(null)}
                      onFocus={(e) => showTooltip(item, e.currentTarget)}
                      onBlur={() => setTooltip(null)}
                      onClick={() => onSelect(item.id)}
                      aria-label={`${item.role}, ${item.org}, ${item.period}`}
                    >
                      {showLabel && (
                        <span className="journey__bar-label">{item.short}</span>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          );
        })}

        <div
          className="journey__now"
          style={{ left: `${pct(now)}%` }}
          aria-hidden="true"
        >
          <span>now</span>
        </div>

        <div className="journey__axis" aria-hidden="true">
          {years.map((y) => (
            <span
              key={y}
              className={(y - minYear) % 2 === 1 ? "is-minor" : undefined}
              style={{ left: `${pct(y)}%` }}
            >
              {"'" + String(y).slice(2)}
            </span>
          ))}
        </div>

        <AnimatePresence>
          {tooltip && (
            <motion.div
              key={tooltip.entry.id}
              className="journey__tooltip"
              style={{ left: tooltip.x, top: tooltip.y, x: "-50%", y: "-100%" }}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.15 }}
              aria-hidden="true"
            >
              <span className="journey__tooltip-icon">
                {tooltip.entry.icon}
              </span>
              <span className="journey__tooltip-text">
                <strong>{tooltip.entry.role}</strong>
                <span>
                  {tooltip.entry.org} · {tooltip.entry.period}
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default JourneyOverview;
