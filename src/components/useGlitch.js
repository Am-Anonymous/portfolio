import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/** True for 200ms at random moments, about once every 20 seconds. */
export default function useGlitch() {
  const [glitching, setGlitching] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return undefined;
    let timeout;
    const interval = setInterval(() => {
      if (Math.random() > 0.95) {
        setGlitching(true);
        timeout = setTimeout(() => setGlitching(false), 200);
      }
    }, 1000);
    return () => {
      clearInterval(interval);
      clearTimeout(timeout);
    };
  }, [reducedMotion]);

  return glitching;
}
