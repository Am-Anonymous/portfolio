/*! @license
 * Adapted from TextScramble in motion-primitives (https://github.com/ibelick/motion-primitives).
 * MIT License, Copyright (c) 2024 ibelick. Full text in THIRD_PARTY_LICENSES.md.
 */
import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const GLYPHS = '01<>[]{}/=+*#$%&@';
const TICK_MS = 50;

const leftToRight = (i, length) => (i + 1) / length;

/** The text as it looks part-way through: settled letters are real, the rest are random glyphs. */
const scramble = (text, progress, settlesAt, glyphs) =>
  [...text]
    .map((letter, i) =>
      letter === ' ' || progress >= settlesAt(i, text.length)
        ? letter
        : glyphs[Math.floor(Math.random() * glyphs.length)]
    )
    .join('');

/**
 * Turns random glyphs into the real text, once, when `start` becomes true.
 * `settlesAt` says at what point, from 0 to 1, each letter becomes real.
 * Pass functions and strings that keep their identity between renders.
 */
export default function useDecode(
  text,
  { start = true, duration = 700, settlesAt = leftToRight, glyphs = GLYPHS } = {}
) {
  const reducedMotion = useReducedMotion();
  const [shown, setShown] = useState(() => scramble(text, 0, settlesAt, glyphs));

  useEffect(() => {
    if (!start) return undefined;
    const startTime = performance.now();
    const timer = setInterval(() => {
      const progress = (performance.now() - startTime) / duration;
      setShown(scramble(text, progress, settlesAt, glyphs));
      if (progress >= 1) clearInterval(timer);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [start, text, duration, settlesAt, glyphs]);

  return reducedMotion ? text : shown;
}
