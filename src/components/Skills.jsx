import { motion } from 'framer-motion';
import { skills } from '../data/profile';
import Section, { reveal } from './Section';

export default function Skills() {
  if (skills.length === 0) return null;

  return (
    <Section id="skills" title="Skills">
      <dl className="divide-y divide-green-500/20">
        {skills.map(({ group, items }) => (
          <motion.div
            key={group}
            {...reveal}
            className="grid gap-3 py-5 md:grid-cols-[11rem_1fr] md:gap-8"
          >
            <dt className="font-bold md:pt-1">{group}</dt>
            <dd>
              <ul className="flex flex-wrap gap-2">
                {items.map((item) => (
                  <li key={item} className="tag">
                    {item}
                  </li>
                ))}
              </ul>
            </dd>
          </motion.div>
        ))}
      </dl>
    </Section>
  );
}
