import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { name } from '../data/profile';
import useDecode from './useDecode';
import useGlitch from './useGlitch';

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓ0123456789';
const FALL_MS = 480; // the length of the name-fall animation in index.css
const SPREAD_MS = 900; // the letters start to fall at random moments within this time

const REACH = 260; // px from the mouse at which letters start to thin out
const HEAVY = 800;
const LIGHT = 100;

const letters = name.join('');
const delays = [...letters].map(() => Math.random() * SPREAD_MS);
const decode = {
  duration: SPREAD_MS + FALL_MS,
  settlesAt: (i) => (delays[i] + FALL_MS) / (SPREAD_MS + FALL_MS),
  glyphs: GLYPHS,
};
const words = name.map((word, i) => ({ word, offset: name.slice(0, i).join('').length }));

/**
 * The name falls into place letter by letter, like the rain behind it, and then thins out
 * around the mouse. The font is monospaced, so changing its weight moves nothing.
 */
export default function Name() {
  const ref = useRef(null);
  const reducedMotion = useReducedMotion();
  const glitching = useGlitch();
  const shown = useDecode(letters, decode);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const nodes = [...ref.current.querySelectorAll('.name-letter')];

    const handleMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      nodes.forEach((node) => {
        const box = node.getBoundingClientRect();
        const distance = Math.hypot(
          e.clientX - (box.left + box.width / 2),
          e.clientY - (box.top + box.height / 2)
        );
        const nearness = Math.max(0, 1 - distance / REACH);
        node.style.fontWeight = nearness ? Math.round(HEAVY - (HEAVY - LIGHT) * nearness) : '';
      });
    };

    const handleLeave = () => {
      nodes.forEach((node) => {
        node.style.fontWeight = '';
      });
    };

    window.addEventListener('pointermove', handleMove);
    document.documentElement.addEventListener('pointerleave', handleLeave);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
    };
  }, [reducedMotion]);

  return (
    <h1 ref={ref} className="name">
      <span className="sr-only select-none">{name.join(' ')}</span>
      {words.map(({ word, offset }) => (
        <span
          key={word}
          aria-hidden="true"
          data-text={word}
          className={`name-word ${glitching ? 'glitch-effect' : ''}`}
        >
          {[...word].map((_, i) => (
            <span
              key={i}
              className="name-letter"
              style={{ animationDelay: `${delays[offset + i]}ms` }}
            >
              {shown[offset + i]}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
