// Everything the site says lives in this file.
// A section whose list is empty is left off the page and out of the menu.

import {
  FaAward,
  FaBalanceScale,
  FaBoxes,
  FaCalculator,
  FaChartBar,
  FaChartLine,
  FaCode,
  FaCss3Alt,
  FaFileExcel,
  FaFileInvoiceDollar,
  FaGlobeAsia,
  FaGraduationCap,
  FaHandshake,
  FaHistory,
  FaHtml5,
  FaInstagram,
  FaJs,
  FaKeyboard,
  FaNetworkWired,
  FaPercentage,
  FaPython,
  FaReact,
  FaRobot,
  FaShieldAlt,
  FaStore,
  FaTelegram,
  FaTools,
  FaUserSecret,
} from 'react-icons/fa';
import { MdEmail } from 'react-icons/md';
import { SiFortinet, SiNumpy, SiPandas, SiScikitlearn, SiTailwindcss } from 'react-icons/si';

export const name = ['Mohsin Ali', 'Balsania'];

export const roles = [
  'Commodity Hedger',
  'Quantitative Researcher',
  'Algo Developer',
  'Python Developer',
  'Cybersecurity Enthusiast',
];

export const intro =
  'I manage commodity futures hedges and build trading systems in Python, from backtests to bots that place their own orders. I am also into cybersecurity and web development.';

// An icon is optional.
export const skills = [
  {
    group: 'Trading',
    items: [
      { name: 'Commodity hedging', icon: FaBalanceScale },
      { name: 'Backtesting', icon: FaHistory },
      { name: 'Futures trading', icon: FaChartLine },
      { name: 'Risk management', icon: FaShieldAlt },
      { name: 'Technical analysis', icon: FaChartBar },
      { name: 'Quantitative analysis', icon: FaCalculator },
      { name: 'Hedge ratio & basis', icon: FaPercentage },
      { name: 'MTM & P&L reporting', icon: FaFileInvoiceDollar },
      { name: 'Broker coordination', icon: FaHandshake },
      { name: 'SGX SICOM TSR20', icon: FaGlobeAsia },
    ],
  },
  {
    group: 'Code & data',
    items: [
      { name: 'Python', icon: FaPython },
      { name: 'pandas', icon: SiPandas },
      { name: 'NumPy', icon: SiNumpy },
      { name: 'scikit-learn', icon: SiScikitlearn },
      { name: 'MetaTrader 5 API', icon: FaRobot },
      { name: 'MQL5', icon: FaCode },
      { name: 'Excel', icon: FaFileExcel },
    ],
  },
  {
    group: 'Web',
    items: [
      { name: 'JavaScript', icon: FaJs },
      { name: 'React', icon: FaReact },
      { name: 'Tailwind CSS', icon: SiTailwindcss },
      { name: 'HTML', icon: FaHtml5 },
      { name: 'CSS', icon: FaCss3Alt },
    ],
  },
  {
    group: 'Security',
    items: [
      { name: 'Ethical hacking', icon: FaUserSecret },
      { name: 'Hardware & networking', icon: FaNetworkWired },
      { name: 'Sophos firewalls', icon: FaShieldAlt },
    ],
  },
  {
    group: 'Certificates',
    items: [
      { name: 'Python (2022)', icon: FaAward },
      { name: 'Fortinet NSE 1 (2022)', icon: SiFortinet },
    ],
  },
  {
    group: 'Languages',
    items: [{ name: 'English' }, { name: 'Hindi' }, { name: 'Gujarati' }],
  },
];

// An image is optional. It is a 1200x750 picture inside the public folder.
// A trading project without one can list its steps instead, shown over a price chart.
export const projects = [
  {
    title: 'Meta AI Trading Bot',
    year: '2025',
    description:
      'An autonomous trading bot written in Python. It turns market data into signals, checks them, and places the trades in MetaTrader 5 on its own.',
    steps: [
      { name: 'Data', detail: 'from several sources' },
      { name: 'Signals', detail: 'across several timeframes' },
      { name: 'Checks', detail: 'market regime, correlation, risk' },
      { name: 'Orders', detail: 'slippage-aware, in MetaTrader 5' },
      { name: 'Alerts', detail: 'and dashboards to follow it' },
    ],
    stack: ['Python', 'MetaTrader 5 API'],
  },
  {
    title: 'Portfolio Website',
    year: '2024',
    description:
      'The site you are on. I built the first version with plain HTML, CSS and JavaScript. Today it is a React app with Matrix rain drawn on a canvas, a working terminal and a small PIN game, hosted on GitHub Pages.',
    image: 'projects/portfolio.webp',
    stack: ['React', 'Tailwind CSS', 'Framer Motion'],
    links: [{ label: 'Source code', href: 'https://github.com/Am-Anonymous/portfolio' }],
  },
];

// Newest first. A summary is optional.
export const experience = [
  {
    years: '2026–now',
    title: 'Associate Manager, Hedging Team',
    place: 'Bookkeeping 360 LLP, Mumbai',
    icon: FaBalanceScale,
    summary:
      'Execute and manage hedges in commodity futures and plan contract rollovers. Monitor margin, basis and volatility, and prepare position, mark-to-market and performance reports.',
  },
  {
    years: '2022–2026',
    title: 'B.Sc. Information Technology',
    place: 'Shree Shankar Narayan Education Trust’s College of Arts & Commerce, Thane',
    icon: FaGraduationCap,
  },
  {
    years: '2021–2025',
    title: 'Quantitative Researcher & Algo Developer',
    place: 'Self-employed',
    icon: FaChartLine,
    summary:
      'Developed trading strategies for equities, futures, options, forex and commodities. Built the tools to run them in Python and MQL5, with backtests on historical data, dynamic risk controls and performance dashboards.',
  },
  {
    years: '2022–2024',
    title: 'Store Manager',
    place: 'Firangi Burgers',
    icon: FaStore,
    summary:
      'Managed daily store operations: cash counter, customer transactions, reconciliation, inventory and service.',
  },
  {
    years: '2022',
    title: 'Python and Network Security Certificates',
    place: 'RST Forum and Fortinet',
    icon: FaAward,
    summary:
      'Completed Python training at RST Forum and earned the NSE 1 Network Security Associate certificate from Fortinet.',
  },
  {
    years: '2021–2022',
    title: 'Junior Engineer',
    place: 'Neptune Information Solutions',
    icon: FaTools,
    summary:
      'Diagnosed desktop and laptop problems, installed and configured systems, built workstations, and supported servers and Sophos firewalls.',
  },
  {
    years: '2020–2021',
    title: 'Stock Management Executive',
    place: 'Blinkit',
    icon: FaBoxes,
    summary:
      'Tracked incoming and outgoing inventory, kept stock records in Excel and supported accurate order fulfilment.',
  },
  {
    years: '2019',
    title: 'Data Entry Executive',
    place: 'Bilkish Associates',
    icon: FaKeyboard,
    summary:
      'Updated customer loan records and payment schedules in Excel, tracked due dates and supported follow-ups.',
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
