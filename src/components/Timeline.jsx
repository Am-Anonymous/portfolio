import { useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { journey } from '../data/profile';
import Section from './Section';

/** One year. Its dot lights up and its line fills as the page scrolls past it. */
function Stop({ year, title, summary, icon: Icon }) {
  const ref = useRef(null);
  const [reached, setReached] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 75%'] });
  useMotionValueEvent(scrollYProgress, 'change', (progress) => setReached(progress > 0));

  return (
    <li
      ref={ref}
      className="group relative grid grid-cols-[2.75rem_1fr] gap-x-5 md:grid-cols-[10rem_2.75rem_1fr] md:gap-x-8"
    >
      <p
        className={`col-start-2 row-start-1 font-extrabold tracking-tight transition-colors duration-500 md:col-start-1 md:text-5xl ${
          reached ? 'text-green-400' : 'text-green-700'
        }`}
      >
        {year}
      </p>
      <div className="col-start-1 row-span-2 row-start-1 flex flex-col items-center md:col-start-2">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border transition-all duration-500 ${
            reached
              ? 'border-green-400 bg-green-400 text-black shadow-[0_0_24px_rgba(0,255,65,0.5)]'
              : 'border-green-700 bg-black text-green-600'
          }`}
        >
          <Icon aria-hidden="true" />
        </span>
        <span aria-hidden="true" className="w-0.5 flex-1 bg-green-900 group-last:hidden">
          <motion.span
            style={{ scaleY: scrollYProgress }}
            className="block h-full origin-top bg-green-400"
          />
        </span>
      </div>
      <div className="col-start-2 pb-12 group-last:pb-0 md:col-start-3 md:row-start-1 md:pt-1.5">
        <h3 className="text-lg font-bold md:text-2xl">{title}</h3>
        <p className="mt-3 max-w-2xl leading-7 text-green-100/80">{summary}</p>
      </div>
    </li>
  );
}

export default function Timeline() {
  if (journey.length === 0) return null;

  return (
    <Section id="journey" title="Learning & Growth Journey">
      <ol>
        {journey.map((stop) => (
          <Stop key={stop.title} {...stop} />
        ))}
      </ol>
    </Section>
  );
}
