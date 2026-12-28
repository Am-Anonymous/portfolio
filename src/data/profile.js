// Everything the site says about Mohsin lives in this file.
// The name in the intro is drawn from the letter shapes in src/flight/letters, not from the text below.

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

// The first two groups are set large, the others small.
export const skills = [
  {
    group: 'Trading',
    items: [
      'Commodity hedging',
      'Backtesting',
      'Futures trading',
      'Risk management',
      'Technical analysis',
      'Quantitative analysis',
      'Hedge ratio & basis',
      'MTM & P&L reporting',
      'Broker coordination',
      'SGX SICOM TSR20',
    ],
  },
  {
    group: 'Code & data',
    items: ['Python', 'pandas', 'NumPy', 'scikit-learn', 'MetaTrader 5 API', 'MQL5', 'Excel'],
  },
  {
    group: 'Web',
    items: ['JavaScript', 'React', 'Tailwind CSS', 'HTML', 'CSS'],
  },
  {
    group: 'Security',
    items: ['Ethical hacking', 'Hardware & networking', 'Sophos firewalls'],
  },
  {
    group: 'Certificates',
    items: ['Python (2022)', 'Fortinet NSE 1 (2022)'],
  },
  {
    group: 'Languages',
    items: ['English', 'Hindi', 'Gujarati'],
  },
];

// Two projects, each with a scene of its own: the first shows its steps as a machine of light, the second plays the opening film.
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
      'The site you are on. I built the first version with plain HTML, CSS and JavaScript. Today it is a React app, and its light is drawn live in WebGL.',
    stack: ['React', 'WebGL', 'CSS'],
    link: { label: 'Source code', href: 'https://github.com/Am-Anonymous/portfolio' },
  },
];

// Newest first. A summary is optional.
export const experience = [
  {
    years: '2026–now',
    title: 'Associate Manager, Hedging Team',
    place: 'Bookkeeping 360 LLP, Mumbai',
    summary:
      'Execute and manage hedges in commodity futures and plan contract rollovers. Monitor margin, basis and volatility, and prepare position, mark-to-market and performance reports.',
  },
  {
    years: '2022–2026',
    title: 'B.Sc. Information Technology',
    place: 'Shree Shankar Narayan Education Trust’s College of Arts & Commerce, Thane',
  },
  {
    years: '2021–2025',
    title: 'Quantitative Researcher & Algo Developer',
    place: 'Self-employed',
    summary:
      'Developed trading strategies for equities, futures, options, forex and commodities. Built the tools to run them in Python and MQL5, with backtests on historical data, dynamic risk controls and performance dashboards.',
  },
  {
    years: '2022–2024',
    title: 'Store Manager',
    place: 'Firangi Burgers',
    summary:
      'Managed daily store operations: cash counter, customer transactions, reconciliation, inventory and service.',
  },
  {
    years: '2022',
    title: 'Python and Network Security Certificates',
    place: 'RST Forum and Fortinet',
    summary:
      'Completed Python training at RST Forum and earned the NSE 1 Network Security Associate certificate from Fortinet.',
  },
  {
    years: '2021–2022',
    title: 'Junior Engineer',
    place: 'Neptune Information Solutions',
    summary:
      'Diagnosed desktop and laptop problems, installed and configured systems, built workstations, and supported servers and Sophos firewalls.',
  },
  {
    years: '2020–2021',
    title: 'Stock Management Executive',
    place: 'Blinkit',
    summary:
      'Tracked incoming and outgoing inventory, kept stock records in Excel and supported accurate order fulfilment.',
  },
  {
    years: '2019',
    title: 'Data Entry Executive',
    place: 'Bilkish Associates',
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
  },
  {
    label: 'Instagram',
    value: 'instagram.com/am._.anonymous__',
    href: 'https://www.instagram.com/am._.anonymous__',
  },
  {
    label: 'Telegram',
    value: 't.me/NOOBDAHacKeRS',
    href: 'https://t.me/NOOBDAHacKeRS',
  },
];
