import { useReducedMotion } from 'framer-motion';
import Typewriter from 'typewriter-effect';
import { intro, projects, roles } from '../data/profile';
import ContactIcons from './ContactIcons';
import Name from './Name';
import Terminal from './Terminal';

const longestRole = roles.reduce((a, b) => (b.length > a.length ? b : a), '');

export default function Intro() {
  const reducedMotion = useReducedMotion();

  return (
    <section className="relative flex min-h-[calc(100svh-4rem)] items-center py-10 md:py-14">
      <div aria-hidden="true" className="intro-shade" />

      <div className="page-width">
        <Name />

        <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="grid text-[clamp(1rem,5vw,1.125rem)] md:text-3xl lg:text-2xl xl:text-3xl">
              <span className="sr-only">{roles.join(', ')}</span>
              {/* Unseen, it holds the space of the longest role, so typing never moves the page. */}
              <span aria-hidden="true" className="invisible col-start-1 row-start-1">
                &gt; {longestRole}_
              </span>
              <span aria-hidden="true" className="col-start-1 row-start-1">
                <span className="text-green-600">&gt; </span>
                {reducedMotion ? (
                  roles[0]
                ) : (
                  <Typewriter
                    component="span"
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

            <p className="mt-5 max-w-xl leading-8 text-green-100/90 md:mt-7 md:text-lg md:leading-9">{intro}</p>

            <div className="mt-8 flex flex-wrap gap-4 md:mt-10">
              <a href="#contact" className="key key-primary">
                Contact me
              </a>
              {projects.length > 0 && (
                <a href="#projects" className="key">
                  View projects
                </a>
              )}
            </div>

            <ContactIcons className="mt-8 flex gap-3 xl:hidden" />
          </div>

          <Terminal />
        </div>
      </div>
    </section>
  );
}
