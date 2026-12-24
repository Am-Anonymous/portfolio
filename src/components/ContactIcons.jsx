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
            className="key h-11 w-11 p-0 text-lg"
          >
            <Icon aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
