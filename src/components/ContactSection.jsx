import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { FaCheck, FaRegCopy } from 'react-icons/fa';
import { contacts } from '../data/profile';
import Section, { reveal } from './Section';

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
      className="btn shrink-0 gap-2 px-3 py-2 text-sm"
    >
      {copied ? <FaCheck aria-hidden="true" /> : <FaRegCopy aria-hidden="true" />}
      <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  );
}

export default function ContactSection() {
  return (
    <Section id="contact" title="Contact">
      <ul className="divide-y divide-green-500/20">
        {contacts.map(({ label, value, href, icon: Icon, copyable }) => (
          <motion.li key={label} {...reveal} className="flex items-center gap-4">
            <a
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="group grid min-w-0 flex-1 gap-1 py-5 md:grid-cols-[11rem_1fr] md:gap-8"
            >
              <span className="flex items-center gap-3 font-bold">
                <Icon aria-hidden="true" />
                {label}
              </span>
              <span className="break-words text-green-200/80 underline-offset-4 group-hover:text-green-400 group-hover:underline">
                {value}
              </span>
            </a>
            {copyable && <CopyButton value={value} label={label} />}
          </motion.li>
        ))}
      </ul>
    </Section>
  );
}
