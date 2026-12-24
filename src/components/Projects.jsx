import { projects } from '../data/profile';
import Card from './Card';
import Section from './Section';
import Steps from './Steps';

// One or two projects get a full row each, with the picture beside the text.
const wide = projects.length <= 2;

export default function Projects() {
  if (projects.length === 0) return null;

  return (
    <Section id="projects" title="Projects">
      <ul className={`grid gap-8 ${wide ? '' : 'md:grid-cols-2'}`}>
        {projects.map(({ title, year, description, image, steps, stack = [], links = [] }) => (
          <li key={title}>
            <Card className={`flex h-full flex-col ${wide ? 'lg:flex-row' : ''}`}>
              {image && (
                <img
                  src={`${process.env.PUBLIC_URL}/${image}`}
                  alt={`Screenshot of ${title}`}
                  width="1200"
                  height="750"
                  loading="lazy"
                  className={`h-auto w-full border-b border-green-500/40 object-cover object-left-top ${
                    wide ? 'lg:w-3/5 lg:border-b-0 lg:border-r' : ''
                  }`}
                />
              )}
              {!image && steps && (
                <Steps
                  steps={steps}
                  className={`border-b border-green-500/40 ${
                    wide ? 'lg:aspect-[8/5] lg:w-3/5 lg:border-b-0 lg:border-r' : ''
                  }`}
                />
              )}
              <div className="flex flex-1 flex-col p-6 md:p-8">
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-xl font-bold md:text-2xl">{title}</h3>
                  <span className="shrink-0 text-sm text-green-500">{year}</span>
                </div>
                <p className="mt-4 max-w-2xl leading-7 text-green-100/80">{description}</p>
                {stack.length > 0 && (
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {stack.map((item) => (
                      <li key={item} className="tag">
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {links.length > 0 && (
                  <div className="mt-auto flex flex-wrap gap-3 pt-7">
                    {links.map(({ label, href }) => (
                      <a
                        key={href}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="key key-small"
                      >
                        {label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </Section>
  );
}
