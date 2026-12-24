import { Fragment, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useReducedMotion } from 'framer-motion';
import { contacts, experience, intro, projects, skills } from '../data/profile';
import { startStorm } from './MatrixRain';
import { MAX_TRIES, PIN_LENGTH, checkGuess, isValidGuess, newPin } from './pinGame';

const PROMPT = 'guest:~$';
const GAME_PROMPT = 'PIN:';

const Link = ({ href, children }) => (
  <a
    href={href}
    target={href.startsWith('http') ? '_blank' : undefined}
    rel="noopener noreferrer"
    className="underline decoration-green-500/60 underline-offset-4 hover:decoration-green-300"
  >
    {children}
  </a>
);

const Table = ({ rows }) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-4">
    {rows.map(([term, detail], i) => (
      <Fragment key={i}>
        <dt>{term}</dt>
        <dd className="min-w-0 break-words text-green-200/80">{detail}</dd>
      </Fragment>
    ))}
  </dl>
);

const TILES = {
  hit: { meaning: 'right place', className: 'bg-green-400 text-black' },
  near: { meaning: 'wrong place', className: 'border-2 border-green-400' },
  miss: { meaning: 'not in the PIN', className: 'text-green-600 line-through' },
};

const Tile = ({ result, children }) => (
  <span
    className={`grid h-7 w-7 shrink-0 place-items-center rounded font-bold ${TILES[result].className}`}
  >
    {children}
  </span>
);

const Rules = () => (
  <>
    <p>
      Crack my {PIN_LENGTH}-digit PIN in {MAX_TRIES} tries. No digit appears twice.
    </p>
    <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
      {Object.entries(TILES).map(([result, { meaning }]) => (
        <li key={result} className="flex items-center gap-2 text-green-200/80">
          <Tile result={result}>7</Tile>
          {meaning}
        </li>
      ))}
    </ul>
  </>
);

const Guess = ({ guess, results }) => (
  <ol className="flex gap-1.5 py-1">
    {[...guess].map((digit, i) => (
      <li key={digit}>
        <Tile result={results[i]}>{digit}</Tile>
        <span className="sr-only">{TILES[results[i]].meaning}</span>
      </li>
    ))}
  </ol>
);

// Commands that only print something. A section with an empty list has no command.
const pages = [
  { name: 'about', summary: 'Who I am', show: true, print: () => <p>{intro}</p> },
  {
    name: 'skills',
    summary: 'What I work with',
    show: skills.length > 0,
    print: () => (
      <Table
        rows={skills.map(({ group, items }) => [group, items.map((item) => item.name).join(', ')])}
      />
    ),
  },
  {
    name: 'projects',
    summary: 'What I have built',
    show: projects.length > 0,
    print: () => (
      <Table
        rows={projects.map(({ title, year, links = [] }) => [
          year,
          links.length > 0 ? <Link href={links[0].href}>{title}</Link> : title,
        ])}
      />
    ),
  },
  {
    name: 'experience',
    summary: 'How I got here',
    show: experience.length > 0,
    print: () => <Table rows={experience.map(({ years, title }) => [years, title])} />,
  },
  {
    name: 'contact',
    summary: 'How to reach me',
    show: true,
    print: () => (
      <Table
        rows={contacts.map(({ label, value, href }) => [label, <Link href={href}>{value}</Link>])}
      />
    ),
  },
].filter((page) => page.show);

const Help = () => (
  <Table
    rows={[
      ...pages.map(({ name, summary }) => [name, summary]),
      ['play', `Crack my ${PIN_LENGTH}-digit PIN`],
      ['matrix', 'Make it rain'],
      ['clear', 'Clear the screen'],
    ]}
  />
);

const shortcuts = [
  'help',
  ...pages.map((page) => page.name).filter((name) => name === 'skills' || name === 'projects'),
  'play',
  'matrix',
];

/** A small working terminal: another way around the site, with a game inside. */
export default function Terminal() {
  const [entries, setEntries] = useState([{ prompt: PROMPT, input: 'help', output: <Help /> }]);
  const [input, setInput] = useState('');
  const [game, setGame] = useState(null); // { pin, tries } while the visitor plays
  const [recall, setRecall] = useState(0); // how many inputs back the arrow keys have gone
  const reducedMotion = useReducedMotion();
  const screenRef = useRef(null);
  const inputRef = useRef(null);

  // Show the start of the newest output, or the prompt when everything fits.
  useEffect(() => {
    const newest = screenRef.current.querySelector('[data-entry]:last-of-type');
    if (newest && entries.length > 1) screenRef.current.scrollTop = newest.offsetTop - 12;
  }, [entries]);

  const playTurn = (guess) => {
    if (guess === 'quit' || guess === 'exit') {
      setGame(null);
      return `You quit. The PIN was ${game.pin}.`;
    }
    if (!isValidGuess(guess)) return `Type ${PIN_LENGTH} different digits, or quit.`;

    const board = <Guess guess={guess} results={checkGuess(game.pin, guess)} />;
    const tries = game.tries + 1;
    if (guess === game.pin) {
      setGame(null);
      if (!reducedMotion) startStorm();
      return (
        <>
          {board}
          <p className="font-bold">
            Access granted in {tries} {tries === 1 ? 'try' : 'tries'}.
          </p>
          <p>
            Now say hello: <Link href={contacts[0].href}>{contacts[0].value}</Link>
          </p>
        </>
      );
    }
    if (tries === MAX_TRIES) {
      setGame(null);
      return (
        <>
          {board}
          <p>Locked out. The PIN was {game.pin}. Type play to try again.</p>
        </>
      );
    }
    setGame({ ...game, tries });
    return (
      <>
        {board}
        <p className="text-green-200/80">
          {MAX_TRIES - tries} {MAX_TRIES - tries === 1 ? 'try' : 'tries'} left
        </p>
      </>
    );
  };

  const answer = (command) => {
    if (game) return playTurn(command);
    if (command === 'help') return <Help />;
    if (command === 'play') {
      setGame({ pin: newPin(), tries: 0 });
      return <Rules />;
    }
    if (command === 'matrix') {
      if (reducedMotion) return 'Your device asks for less motion, so the rain stays still.';
      startStorm();
      return 'Wake up, guest...';
    }
    if (command.split(' ')[0] === 'sudo') {
      return 'guest is not in the sudoers file. This incident will be reported.';
    }
    const page = pages.find(({ name }) => name === command);
    return page ? page.print() : `${command}: command not found. Type help to see what works.`;
  };

  const run = (text) => {
    const command = text.trim().toLowerCase();
    setInput('');
    setRecall(0);
    if (command === '') return;
    if (command === 'clear' && !game) {
      setEntries([]);
      return;
    }
    const entry = { prompt: game ? GAME_PROMPT : PROMPT, input: text.trim(), output: answer(command) };
    setEntries([...entries, entry]);
  };

  // Like a phone's lock screen, the game takes a PIN as soon as its last digit is typed.
  // The number pad of an iPhone has no enter key.
  const handleChange = (e) => {
    const { value } = e.target;
    if (game && /^\d+$/.test(value) && value.length === PIN_LENGTH) run(value);
    else setInput(value);
  };

  const handleKeyDown = (e) => {
    const step = { ArrowUp: 1, ArrowDown: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const past = entries.map((entry) => entry.input);
    const next = Math.min(Math.max(recall + step, 0), past.length);
    setRecall(next);
    setInput(next === 0 ? '' : past[past.length - next]);
  };

  const handleShortcut = (command) => {
    // The input must be ready for digits before it gets focus, or phones open the wrong keyboard.
    flushSync(() => run(command));
    if (command === 'play') inputRef.current.focus();
    // Elsewhere a phone's keyboard would only cover the answer.
    else if (window.matchMedia('(hover: hover)').matches) {
      inputRef.current.focus({ preventScroll: true });
    }
  };

  // Clicking anywhere in the terminal puts you at the prompt, unless you are selecting text.
  const handleScreenClick = (e) => {
    if (!e.target.closest('a') && window.getSelection().isCollapsed) {
      inputRef.current.focus({ preventScroll: true });
    }
  };

  return (
    <section aria-label="Terminal" className="terminal">
      <p className="border-b border-green-500/30 px-4 py-2.5 text-sm text-green-500">
        guest@portfolio:~
      </p>

      <div
        ref={screenRef}
        onClick={handleScreenClick}
        className="relative h-80 cursor-text overflow-y-auto px-4 py-3 text-sm leading-6"
      >
        <div role="log">
          {entries.map((entry, i) => (
            <div key={i} data-entry className="mb-3">
              <p>
                <span className="text-green-600">{entry.prompt}</span> {entry.input}
              </p>
              {entry.output}
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
          }}
          className="flex items-center gap-2"
        >
          <label htmlFor="terminal-input" className="text-green-600">
            <span className="sr-only">{game ? 'Your guess' : 'Command'}</span>
            <span aria-hidden="true">{game ? GAME_PROMPT : PROMPT}</span>
          </label>
          <input
            id="terminal-input"
            ref={inputRef}
            value={input}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={game ? '0'.repeat(PIN_LENGTH) : 'type a command'}
            inputMode={game ? 'numeric' : 'text'}
            enterKeyHint="go"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck="false"
            className="terminal-input"
          />
        </form>
      </div>

      <ul className="flex flex-wrap gap-2 border-t border-green-500/30 px-4 pb-2 pt-3">
        {(game ? ['quit'] : shortcuts).map((command) => (
          <li key={command}>
            <button type="button" onClick={() => handleShortcut(command)} className="key key-small">
              {command}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
