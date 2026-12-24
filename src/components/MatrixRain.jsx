import { useEffect, useRef } from 'react';

const GLYPHS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
const CELL = 18; // px between glyphs
const TRAIL = 24; // glyphs in each falling column
const STEP_MS = 75; // time between steps
const HERO_OPACITY = 0.9;
const PAGE_OPACITY = 0.35;

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

// Bright at the head of a column, fading to nothing at its tail.
const TRAIL_COLORS = Array.from({ length: TRAIL }, (_, i) =>
  i === 0 ? '#b3ffc9' : `rgba(0, 255, 65, ${(1 - i / TRAIL) ** 1.5})`
);

/** One canvas behind the whole page: strong behind the intro, faint behind the content. */
export default function MatrixRain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width, height, rows, columns, frame;
    let lastStep = 0;

    const setup = () => {
      const ratio = window.devicePixelRatio || 1;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.scale(ratio, ratio);
      ctx.font = `${CELL - 4}px monospace`;
      rows = Math.ceil(height / CELL);
      columns = Array.from({ length: Math.ceil(width / CELL) }, () => ({
        head: Math.random() * (rows + TRAIL),
        speed: 0.4 + Math.random() * 0.6,
        glyphs: Array.from({ length: rows }, randomGlyph),
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      columns.forEach(({ head, glyphs }, x) => {
        for (let i = 0; i < TRAIL; i++) {
          const y = Math.floor(head) - i;
          if (y >= 0 && y < rows) {
            ctx.fillStyle = TRAIL_COLORS[i];
            ctx.fillText(glyphs[y], x * CELL, (y + 1) * CELL);
          }
        }
      });
    };

    const step = () => {
      columns.forEach((column) => {
        column.head += column.speed;
        const y = Math.floor(column.head);
        if (y >= 0 && y < rows) column.glyphs[y] = randomGlyph();
        if (y - TRAIL > rows) column.head = -Math.random() * rows * 0.4;
      });
    };

    const loop = (time) => {
      if (time - lastStep >= STEP_MS) {
        lastStep = time;
        step();
        draw();
      }
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      draw();
      if (!reducedMotion.matches) frame = requestAnimationFrame(loop);
    };

    // Phones also fire resize when the address bar hides, which leaves the canvas size alone.
    const handleResize = () => {
      if (canvas.offsetWidth !== width || canvas.offsetHeight !== height) {
        setup();
        draw();
      }
    };

    const handleScroll = () => {
      const progress = Math.min(window.scrollY / (window.innerHeight * 0.8), 1);
      canvas.style.opacity = HERO_OPACITY + (PAGE_OPACITY - HERO_OPACITY) * progress;
    };

    setup();
    start();
    handleScroll();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', handleScroll, { passive: true });
    reducedMotion.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', handleScroll);
      reducedMotion.removeEventListener('change', start);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 h-screen w-full"
    />
  );
}
