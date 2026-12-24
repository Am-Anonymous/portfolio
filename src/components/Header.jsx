import { useEffect, useState } from 'react';
import { FaBars, FaTimes, FaVolumeMute, FaVolumeUp } from 'react-icons/fa';
import { experience, projects, skills } from '../data/profile';
import useGlitch from './useGlitch';

const links = [
  { label: 'Skills', href: '#skills', show: skills.length > 0 },
  { label: 'Projects', href: '#projects', show: projects.length > 0 },
  { label: 'Experience', href: '#experience', show: experience.length > 0 },
  { label: 'Contact', href: '#contact', show: true },
].filter((link) => link.show);

function Clock() {
  const [now, setNow] = useState(() => new Date());
  const glitching = useGlitch();

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <time
      className={`hacker-glow rounded border border-green-600 bg-black px-2.5 py-1 text-sm ${
        glitching ? 'glitch-border' : ''
      }`}
    >
      {now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
      })}
    </time>
  );
}

function SoundToggle({ soundOn, onToggle }) {
  const label = soundOn ? 'Turn click sound off' : 'Turn click sound on';
  return (
    <button type="button" onClick={onToggle} aria-label={label} title={label} className="icon-btn">
      {soundOn ? <FaVolumeUp aria-hidden="true" /> : <FaVolumeMute aria-hidden="true" />}
    </button>
  );
}

export default function Header({ soundOn, onToggleSound }) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKey = (e) => e.key === 'Escape' && setMenuOpen(false);
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-green-500/30 bg-black/90 backdrop-blur">
      <div className="page-width flex h-16 items-center justify-between gap-4">
        <a href="#top" className="text-sm text-green-500 hover:text-green-400" title="Back to top">
          root@portfolio:~$ <span className="animate-pulse">▋</span>
        </a>

        <div className="-mr-2.5 flex items-center gap-2 md:gap-6">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-6 text-sm">
              {links.map(({ label, href }) => (
                <li key={href}>
                  <a href={href} className="hover:text-green-200">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="hidden sm:block">
            <Clock />
          </div>
          <SoundToggle soundOn={soundOn} onToggle={onToggleSound} />
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label="Menu"
            className="icon-btn md:hidden"
          >
            {menuOpen ? <FaTimes aria-hidden="true" /> : <FaBars aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-green-500/30 bg-black md:hidden">
          <ul className="page-width py-2">
            {links.map(({ label, href }) => (
              <li key={href}>
                <a href={href} onClick={() => setMenuOpen(false)} className="block py-3">
                  <span aria-hidden="true" className="text-green-600">
                    ~#{' '}
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
