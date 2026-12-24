import { contacts } from '../data/profile';

export default function ContactIcons({ className }) {
  return (
    <ul className={className}>
      {contacts.map(({ label, href, icon: Icon }) => (
        <li key={label}>
          <a
            href={href}
            target={href.startsWith('http') ? '_blank' : undefined}
            rel="noopener noreferrer"
            aria-label={label}
            title={label}
            className="grid h-11 w-11 place-items-center rounded-full border border-green-500/50 bg-black/80 text-lg transition-colors hover:border-green-400 hover:bg-green-400 hover:text-black"
          >
            <Icon aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
