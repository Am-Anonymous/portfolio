/*! @license
 * Adapted from Tilt and Spotlight in motion-primitives (https://github.com/ibelick/motion-primitives).
 * MIT License, Copyright (c) 2024 ibelick. Full text in THIRD_PARTY_LICENSES.md.
 */
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';

const MAX_TILT = 4; // degrees
const SPRING = { stiffness: 180, damping: 22 };

/** A card that leans towards the mouse and lights up under it. */
export default function Card({ className = '', children }) {
  const reducedMotion = useReducedMotion();
  // Where the mouse is on the card, in percent. The middle leaves the card flat.
  const x = useMotionValue(50);
  const y = useMotionValue(50);
  const smoothX = useSpring(x, SPRING);
  const smoothY = useSpring(y, SPRING);
  const rotateX = useTransform(smoothY, [0, 100], [MAX_TILT, -MAX_TILT]);
  const rotateY = useTransform(smoothX, [0, 100], [-MAX_TILT, MAX_TILT]);
  const spotlight = useMotionTemplate`radial-gradient(24rem circle at ${smoothX}% ${smoothY}%, rgba(0, 255, 65, 0.2), transparent)`;

  const handleMove = (e) => {
    if (reducedMotion || e.pointerType !== 'mouse') return;
    const box = e.currentTarget.getBoundingClientRect();
    x.set(((e.clientX - box.left) / box.width) * 100);
    y.set(((e.clientY - box.top) / box.height) * 100);
  };

  const handleLeave = () => {
    x.set(50);
    y.set(50);
  };

  return (
    <motion.article
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ rotateX, rotateY, transformPerspective: 1000 }}
      className={`group relative overflow-hidden rounded-lg border border-green-500/40 bg-black/80 transition-colors hover:border-green-400 ${className}`}
    >
      <motion.div
        aria-hidden="true"
        style={{ background: spotlight }}
        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {children}
    </motion.article>
  );
}
