import { useReducedMotion } from 'framer-motion';
import Typewriter from 'typewriter-effect';
import { intro, name, projects, roles } from '../data/profile';
import ContactIcons from './ContactIcons';
import useGlitch from './useGlitch';

export default function Intro() {
  const reducedMotion = useReducedMotion();
  const glitching = useGlitch();

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center py-16">
      <div aria-hidden="true" className="intro-shade" />

      <div className="page-width">
        <h1 className="hero-glow text-[clamp(2.5rem,13vw,5rem)] font-bold leading-[1.05] tracking-tight">
          {name.map((line) => (
            <span
              key={line}
              data-text={line}
              className={`block w-fit ${glitching ? 'glitch-effect' : ''}`}
            >
              {line}{' '}
            </span>
          ))}
        </h1>

        <div className="mt-6 min-h-[2rem] text-lg md:text-2xl">
          <span className="sr-only">{roles.join(', ')}</span>
          <span aria-hidden="true" className="flex gap-3">
            <span className="text-green-600">&gt;</span>
            {reducedMotion ? (
              roles[0]
            ) : (
              <Typewriter
                options={{
                  strings: roles,
                  autoStart: true,
                  loop: true,
                  cursor: '_',
                  delay: 50,
                  deleteSpeed: 30,
                }}
              />
            )}
          </span>
        </div>

        <p className="mt-6 max-w-xl leading-8 text-green-200/80">{intro}</p>

        <div className="mt-9 flex flex-wrap gap-4">
          <a href="#contact" className="btn btn-primary">
            Contact me
          </a>
          {projects.length > 0 && (
            <a href="#projects" className="btn">
              View projects
            </a>
          )}
        </div>

        <ContactIcons className="mt-9 flex gap-3 xl:hidden" />
      </div>
    </section>
  );
}
