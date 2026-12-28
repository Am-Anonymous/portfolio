import React, { Fragment, useEffect } from 'react';
import { contacts, experience, intro, name, projects, roles, skills } from './data/profile';
import { startFlight } from './flight';
import film from './media/film.mp4';
import poster from './media/film.jpg';

const touch = window.matchMedia('(pointer: coarse)').matches;

const nav = [
  ['skills', 'Skills'],
  ['projects', 'Projects'],
  ['experience', 'Experience'],
  ['contact', 'Contact'],
];

// "Meta AI Trading Bot" is set on two lines: "Meta AI", "Trading Bot".
function TwoLines({ text }) {
  const words = text.split(' ');
  const half = Math.ceil(words.length / 2);
  return (
    <>
      <span>{words.slice(0, half).join(' ')} </span>
      <span>{words.slice(half).join(' ')}</span>
    </>
  );
}

function SkillGroup({ group, items }) {
  return (
    <div className="g">
      <h3 data-f>{group}</h3>
      <ul>
        {items.map(item => (
          <li data-f key={item}>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function YearAndStack({ year, stack }) {
  return (
    <p className="tiny">
      {year}
      <br />
      {stack.map((item, i) => (
        <Fragment key={item}>
          {i > 0 && ', '}
          <span>{item}</span>
        </Fragment>
      ))}
    </p>
  );
}

function Header() {
  return (
    <header id="top">
      <a className="mark" href="#start" data-home>
        {name.join(' ')}
      </a>
      <nav id="nav" aria-label="Sections">
        {nav.map(([id, label]) => (
          <a key={id} href={`#${id}`} data-nav={id} data-t={label}>
            {label}
          </a>
        ))}
        <i aria-hidden="true" />
      </nav>
      <button className="snd" type="button" data-sound hidden>
        Sound on
      </button>
      <button className="mbtn" type="button" data-menu aria-expanded="false" aria-controls="nav">
        Menu
      </button>
    </header>
  );
}

function Start() {
  return (
    <section id="start">
      <div className="pin" data-k="0">
        <h1>
          {name
            .join(' ')
            .split(' ')
            .map(word => (
              <span key={word}>{word} </span>
            ))}
        </h1>
        <p id="hint" aria-live="polite">
          {touch ? 'Tap anywhere' : 'Click anywhere'}
        </p>
        <button data-enter type="button">
          <i aria-hidden="true">O</i>
          <b>Enter</b>
        </button>
      </div>
    </section>
  );
}

function Arrival() {
  return (
    <>
      <section id="roles">
        <div className="pin">
          <ul className="fly" aria-hidden="true">
            {roles.map(role => (
              <li key={role}>{role}</li>
            ))}
          </ul>
        </div>
      </section>
      <section id="arrival">
        <div className="pin" data-k="2">
          <div className="plane p-intro">
            <p className="say" data-clear>
              {intro}
            </p>
            <ul className="roles" data-clear>
              {roles.map(role => (
                <li key={role}>{role}</li>
              ))}
            </ul>
          </div>
          <p className="how" data-clear>
            {touch
              ? 'Swipe to fly. Tap to send a wave. Hold to gather the light, then throw it.'
              : 'Scroll or drag to fly. Click to send a wave. Hold to gather the light, then throw it. Enter takes you further.'}
          </p>
        </div>
      </section>
    </>
  );
}

function Skills() {
  return (
    <section id="skills">
      <div className="pin" data-k="3">
        <div className="plane p-skills">
          <h2 className="sr">Skills</h2>
          <div className="big" data-clear>
            {skills.slice(0, 2).map(skill => (
              <SkillGroup key={skill.group} {...skill} />
            ))}
          </div>
          <div className="few" data-clear>
            {skills.slice(2).map(skill => (
              <SkillGroup key={skill.group} {...skill} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Projects() {
  const [bot, site] = projects;
  return (
    <section id="projects">
      <h2 className="sr">Projects</h2>
      <div className="pin" data-k="5">
        <div className="plane p-bot">
          <h3 className="huge">
            <TwoLines text={bot.title} />
          </h3>
          <div className="note" data-clear>
            <p>{bot.description}</p>
            <YearAndStack {...bot} />
          </div>
          <ol className="steps">
            {bot.steps.map((step, i) => (
              <li key={step.name}>
                <button type="button" data-step={i}>
                  <b>{step.name}</b>
                  <span>{step.detail}</span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="pin" data-k="6">
        <div className="plane p-site">
          <video
            className="still"
            src={film}
            poster={poster}
            muted
            playsInline
            controls
            preload="none"
            aria-label="The opening film of this site"
          />
          <h3 className="huge">
            <TwoLines text={site.title} />
          </h3>
          <div className="note" data-clear>
            <p>{site.description}</p>
            <YearAndStack {...site} />
            <a className="src" href={site.link.href} target="_blank" rel="noopener noreferrer">
              {site.link.label}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id="experience">
      <h2 className="sr">Experience</h2>
      {experience.map((entry, i) => (
        <div className="pin" data-k="7" data-i={i} key={entry.years + entry.title}>
          <article className="plane p-exp">
            <p className="years">{entry.years}</p>
            <h3>{entry.title}</h3>
            <p className="place">{entry.place}</p>
            {entry.summary && <p className="sum">{entry.summary}</p>}
          </article>
        </div>
      ))}
      <div className="pin ahead">
        {experience.map((entry, i) => (
          <button
            type="button"
            data-go={i}
            key={entry.years + entry.title}
            aria-label={`Fly to ${entry.years}, ${entry.title}`}
          >
            <b>{entry.years}</b>
          </button>
        ))}
      </div>
    </section>
  );
}

function Contact() {
  const [mail, ...links] = contacts;
  const [user, domain] = mail.value.split('@');
  return (
    <section id="contact">
      <div className="pin" data-k="9">
        <div className="plane p-end">
          <h2 className="sr">Contact</h2>
          <a className="mail" data-clear href={mail.href} aria-label={mail.value}>
            <span>{user}</span>
            <span>@{domain}</span>
          </a>
          <div className="row" data-clear>
            <button type="button" className="copy" data-copy={mail.value}>
              <span aria-live="polite">Copy email</span>
            </button>
            <ul className="links">
              {links.map(({ label, value, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer">
                    <span>{label}</span>
                    <b>
                      {value.split('/')[0]}/<wbr />
                      {value.split('/')[1]}
                    </b>
                  </a>
                </li>
              ))}
            </ul>
            <button type="button" className="again" data-home>
              Fly it again
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// React writes the page once. From then on src/flight moves it, so nothing here keeps state.
export default function App() {
  useEffect(startFlight, []);
  return (
    <>
      <canvas id="light" aria-hidden="true" />
      <div id="film" aria-hidden="true">
        <video src={film} muted playsInline preload="auto" tabIndex={-1} />
      </div>
      <Header />
      <main id="main">
        <Start />
        <Arrival />
        <Skills />
        <Projects />
        <Experience />
        <Contact />
      </main>
    </>
  );
}
