import { motion } from 'framer-motion';
import { projects } from '../data/profile';
import Section, { reveal } from './Section';

export default function Projects() {
  if (projects.length === 0) return null;

  return (
    <Section id="projects" title="Projects">
      <ul className="grid gap-6 md:grid-cols-2">
        {projects.map(({ title, year, description, stack = [], links = [] }) => (
          <motion.li
            key={title}
            {...reveal}
            className="flex flex-col rounded-lg border border-green-500/30 bg-black/70 p-6 transition-colors hover:border-green-400 md:only:col-span-2 md:only:p-8"
          >
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="text-xl font-bold">{title}</h3>
              <span className="shrink-0 text-sm text-green-500">{year}</span>
            </div>
            <p className="mt-3 max-w-2xl leading-7 text-green-200/80">{description}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {stack.map((item) => (
                <li key={item} className="tag">
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-x-6 gap-y-2 pt-6">
              {links.map(({ label, href }) => (
                <a
                  key={href}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold underline decoration-green-500/50 underline-offset-4 hover:decoration-green-400"
                >
                  {label}
                </a>
              ))}
            </div>
          </motion.li>
        ))}
      </ul>
    </Section>
  );
}
