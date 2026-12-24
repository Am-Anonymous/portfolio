import { useRef } from 'react';
import { useInView } from 'framer-motion';

// Decoration, not real prices: [open, close, low, high] of each candle, on a chart 200 high.
const CANDLES = [
  [96, 118, 84, 128],
  [118, 106, 92, 126],
  [106, 74, 66, 114],
  [74, 88, 58, 98],
  [88, 64, 52, 94],
  [64, 98, 56, 108],
  [98, 128, 90, 140],
  [128, 116, 104, 138],
  [116, 146, 110, 158],
  [146, 134, 120, 166],
  [134, 102, 92, 142],
  [102, 114, 86, 126],
  [114, 90, 78, 122],
  [90, 124, 82, 134],
  [124, 112, 98, 136],
  [112, 144, 106, 156],
];

const Chart = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 320 200"
    preserveAspectRatio="xMaxYMid slice"
    className="absolute inset-0 h-full w-full opacity-30 [mask-image:linear-gradient(to_right,transparent_30%,#000_80%)] md:opacity-60"
  >
    {CANDLES.map(([open, close, low, high], i) => (
      <g
        key={i}
        className={`candle ${close > open ? 'text-green-500' : 'text-green-800'}`}
        style={{ animationDelay: `${i * 60}ms` }}
      >
        <rect x={i * 20 + 9} y={200 - high} width="1.5" height={high - low} fill="currentColor" />
        <rect
          x={i * 20 + 4}
          y={200 - Math.max(open, close)}
          width="11.5"
          height={Math.abs(close - open)}
          fill="currentColor"
        />
      </g>
    ))}
  </svg>
);

/** What a trading project does, step by step, on keys that press themselves one after another. */
export default function Steps({ steps, className = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });

  return (
    <div ref={ref} className={`relative flex items-center overflow-hidden p-6 md:p-10 ${className}`}>
      {inView && <Chart />}
      <ol className="relative">
        {steps.map(({ name, detail }, i) => (
          <li key={name} className="group/step grid grid-cols-[6.5rem_1fr] gap-x-5">
            <div className="flex flex-col items-center">
              <span
                className={`key key-small w-full ${inView ? 'key-typed' : ''}`}
                style={{ animationDelay: `${i * 300}ms` }}
              >
                {name}
              </span>
              <span aria-hidden="true" className="w-0.5 flex-1 bg-green-700 group-last/step:hidden" />
            </div>
            <p className="pb-7 pt-1.5 text-sm leading-6 text-green-100/90 group-last/step:pb-0 md:text-base">
              {detail}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
