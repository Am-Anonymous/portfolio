import { useRef } from 'react';
import { useInView } from 'framer-motion';
import { skills } from '../data/profile';
import Section from './Section';

/** One group of skills as keyboard keys, typed one after another when they scroll into view. */
function KeyRow({ group, items }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });

  return (
    <div className="grid gap-4 py-6 first:pt-0 md:grid-cols-[10rem_1fr] md:gap-8">
      <dt className="font-bold md:pt-3">{group}</dt>
      <dd>
        <ul ref={ref} className="flex flex-wrap gap-2.5 md:gap-3">
          {items.map(({ name, icon: Icon }, i) => (
            <li
              key={name}
              className={`key key-skill ${inView ? 'key-typed' : ''}`}
              style={{ animationDelay: `${i * 110}ms` }}
            >
              {Icon && <Icon aria-hidden="true" className="text-lg md:text-xl" />}
              {name}
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

export default function Skills() {
  if (skills.length === 0) return null;

  return (
    <Section id="skills" title="Skills">
      <dl className="divide-y divide-green-500/20">
        {skills.map((row) => (
          <KeyRow key={row.group} {...row} />
        ))}
      </dl>
    </Section>
  );
}
