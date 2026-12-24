/** Spread onto a motion element to fade it in the first time it scrolls into view. */
export const reveal = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '0px 0px -40px 0px' },
  transition: { duration: 0.4 },
};

export default function Section({ id, title, children }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="page-width scroll-mt-8 py-14 md:scroll-mt-4 md:py-20"
    >
      <h2
        id={`${id}-heading`}
        className="hacker-glow mb-6 flex items-center gap-5 text-2xl font-bold md:mb-8 md:text-3xl"
      >
        <span>
          <span aria-hidden="true" className="text-green-600 [text-shadow:none]">
            ~#{' '}
          </span>
          {title}
        </span>
        <span aria-hidden="true" className="hidden h-px flex-1 bg-green-500/30 sm:block" />
      </h2>
      {children}
    </section>
  );
}
