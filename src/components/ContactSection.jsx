import { useEffect, useState } from 'react';
import { FaCheck, FaRegCopy } from 'react-icons/fa';
import { contacts } from '../data/profile';
import Section from './Section';

function CopyButton({ value, label }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return undefined;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const handleCopy = () =>
    navigator.clipboard.writeText(value).then(
      () => setCopied(true),
      () => {} // the browser refused, so the label stays on "Copy"
    );

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label.toLowerCase()}`}
      className="key"
    >
      {copied ? <FaCheck aria-hidden="true" /> : <FaRegCopy aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

export default function ContactSection() {
  const [main, ...others] = contacts;

  return (
    <Section id="contact" title="Contact">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-5">
        <a
          href={main.href}
          className="break-all text-[clamp(1.3rem,6.6vw,3rem)] font-extrabold tracking-tight underline decoration-green-500/50 decoration-2 underline-offset-8 transition-colors hover:text-green-200 hover:decoration-green-300"
        >
          {main.value}
        </a>
        <CopyButton value={main.value} label={main.label} />
      </div>

      <ul className="mt-12 flex flex-wrap gap-4">
        {others.map(({ label, value, href, icon: Icon }) => (
          <li key={label} className="w-full sm:w-auto">
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="key w-full justify-start gap-4 px-5 py-3"
            >
              <Icon aria-hidden="true" className="shrink-0 text-2xl" />
              <span className="min-w-0">
                <span className="block">{label}</span>
                <span className="block break-all text-sm font-normal text-green-100/80">
                  {value}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}
