import { useSpring } from "motion/react";
import React from "react";

const spring = { stiffness: 220, damping: 18, mass: 0.4 };

const shouldSkip = (e: React.PointerEvent) =>
  e.pointerType !== "mouse" ||
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

export function useMagnetic(strength = 0.25) {
  const x = useSpring(0, spring);
  const y = useSpring(0, spring);

  return {
    style: { x, y },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (shouldSkip(e)) return;
      const r = e.currentTarget.getBoundingClientRect();
      x.set((e.clientX - (r.left + r.width / 2)) * strength);
      y.set((e.clientY - (r.top + r.height / 2)) * strength);
    },
    onPointerLeave: () => {
      x.set(0);
      y.set(0);
    },
  };
}

// Also sets --mx / --my so CSS can put a highlight under the cursor.
export function useTilt(maxDeg = 4) {
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);

  return {
    style: { rotateX, rotateY, transformPerspective: 900 },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      if (shouldSkip(e)) return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      rotateY.set((px - 0.5) * maxDeg * 2);
      rotateX.set((0.5 - py) * maxDeg * 2);
      el.style.setProperty("--mx", `${px * 100}%`);
      el.style.setProperty("--my", `${py * 100}%`);
    },
    onPointerLeave: () => {
      rotateX.set(0);
      rotateY.set(0);
    },
  };
}

export function trackPointer(e: React.PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse") return;
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}
