import { motion } from 'framer-motion';
import { journey } from '../data/profile';
import Section, { reveal } from './Section';

export default function Timeline() {
  if (journey.length === 0) return null;

  return (
    <Section id="journey" title="Learning & Growth Journey">
      <ol>
        {journey.map(({ year, title, summary, icon: Icon }) => (
          <motion.li
            key={title}
            {...reveal}
            className="group grid grid-cols-[2.5rem_1fr] gap-x-5 md:grid-cols-[6.5rem_2.5rem_1fr] md:gap-x-8"
          >
            <p className="col-start-2 row-start-1 text-green-500 md:col-start-1 md:pt-2 md:font-bold">
              {year}
            </p>
            <div className="col-start-1 row-span-2 row-start-1 flex flex-col items-center md:col-start-2">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-green-500/60 bg-black">
                <Icon aria-hidden="true" />
              </span>
              <span aria-hidden="true" className="w-px flex-1 bg-green-500/30 group-last:hidden" />
            </div>
            <div className="col-start-2 pb-10 group-last:pb-0 md:col-start-3 md:row-start-1 md:pt-1.5">
              <h3 className="text-lg font-bold md:text-xl">{title}</h3>
              <p className="mt-2 max-w-2xl leading-7 text-green-200/80">{summary}</p>
            </div>
          </motion.li>
        ))}
      </ol>
    </Section>
  );
}
