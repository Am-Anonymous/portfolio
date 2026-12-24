// Everything the site says lives in this file.
// A section whose list is empty is left off the page and out of the menu.

import {
  FaAward,
  FaBug,
  FaClipboardList,
  FaCss3Alt,
  FaGraduationCap,
  FaHtml5,
  FaInstagram,
  FaJs,
  FaLaptopCode,
  FaNetworkWired,
  FaPython,
  FaReact,
  FaRocket,
  FaShieldAlt,
  FaTelegram,
  FaUserSecret,
} from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';
import { SiTailwindcss } from 'react-icons/si';

export const name = ['Mohsin Ali', 'Balsania'];

export const roles = [
  'Cybersecurity Enthusiast',
  'Python Developer',
  'Full-Stack Developer',
  'Creative Coder',
  'Cracker & Modder',
];

export const intro =
  'I am a passionate cybersecurity learner and Python developer focused on ethical hacking, cracking/modding tools, and securing digital systems.';

// An icon is optional.
export const skills = [
  {
    group: 'Languages',
    items: [
      { name: 'Python', icon: FaPython },
      { name: 'JavaScript', icon: FaJs },
      { name: 'HTML', icon: FaHtml5 },
      { name: 'CSS', icon: FaCss3Alt },
    ],
  },
  {
    group: 'Web',
    items: [
      { name: 'React', icon: FaReact },
      { name: 'Tailwind CSS', icon: SiTailwindcss },
    ],
  },
  {
    group: 'Security',
    items: [
      { name: 'Ethical hacking', icon: FaUserSecret },
      { name: 'Network defense', icon: FaShieldAlt },
      { name: 'Vulnerability scanning', icon: FaBug },
      { name: 'Log analysis', icon: FaClipboardList },
    ],
  },
  {
    group: 'Certifications',
    items: [
      { name: 'CCNA', icon: FaNetworkWired },
      { name: 'Network Security Expert', icon: FaAward },
    ],
  },
];

// An image is optional. It is a 1200x750 picture inside the public folder.
export const projects = [
  {
    title: 'Portfolio Website',
    year: '2025',
    description:
      'The site you are on: a single-page React app with Matrix rain drawn on a canvas, a working terminal and a small PIN-cracking game, hosted on GitHub Pages.',
    image: 'projects/portfolio.webp',
    stack: ['React', 'Tailwind CSS', 'Framer Motion'],
    links: [{ label: 'Source code', href: 'https://github.com/Am-Anonymous/portfolio' }],
  },
];

export const journey = [
  {
    year: '2022',
    title: 'Started Learning Python',
    icon: FaGraduationCap,
    summary:
      'Learned Python from the basics to advanced concepts, including data structures and algorithms, and began automating tasks and building my own projects.',
  },
  {
    year: '2023',
    title: 'Explored Cybersecurity',
    icon: FaShieldAlt,
    summary:
      'Earned my CCNA and Network Security Expert certifications. Studied real-world attack techniques through CTF competitions and breach simulations, and attended hackathons.',
  },
  {
    year: '2024',
    title: 'Built My Portfolio Website',
    icon: FaLaptopCode,
    summary:
      'Built the first version of this portfolio from scratch in plain HTML, CSS and JavaScript, with responsive layouts and cross-browser support. It has since been rebuilt in React.',
  },
  {
    year: '2025',
    title: 'Security Tools & Automation',
    icon: FaRocket,
    summary:
      'Started building security tools and automation scripts in Python for vulnerability scanning, log analysis and defensive monitoring.',
  },
];

// The first contact is shown large, with a copy button.
export const contacts = [
  {
    label: 'Email',
    value: 'balsania663@gmail.com',
    href: 'mailto:balsania663@gmail.com',
    icon: MdEmail,
  },
  {
    label: 'Instagram',
    value: 'instagram.com/am._.anonymous__',
    href: 'https://www.instagram.com/am._.anonymous__',
    icon: FaInstagram,
  },
  {
    label: 'Telegram',
    value: 't.me/NOOBDAHacKeRS',
    href: 'https://t.me/NOOBDAHacKeRS',
    icon: FaTelegram,
  },
];
