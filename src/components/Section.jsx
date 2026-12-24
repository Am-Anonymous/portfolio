import { useRef } from 'react';
import { useInView } from 'framer-motion';
import useDecode from './useDecode';

/** A page section whose heading is scrambled until it scrolls into view. */
export default function Section({ id, title, children }) {
  const headingRef = useRef(null);
  const inView = useInView(headingRef, { once: true, margin: '0px 0px -10% 0px' });
  const shownTitle = useDecode(title, { start: inView });

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="page-width scroll-mt-8 py-14 md:scroll-mt-4 md:py-24"
    >
      <h2
        id={`${id}-heading`}
        ref={headingRef}
        className="hacker-glow mb-8 text-3xl font-extrabold tracking-tight md:mb-12 md:text-5xl"
      >
        <span className="sr-only">{title}</span>
        <span aria-hidden="true">
          <span className="text-green-600 [text-shadow:none]">~# </span>
          {shownTitle}
        </span>
      </h2>
      {children}
    </section>
  );
}
