import { useEffect, useRef } from 'react';

const GLYPHS = '01アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
const CELL = 18; // px between glyphs
const TRAIL = 24; // glyphs in each falling column
const STEP_MS = 75; // time between steps
const HERO_OPACITY = 0.9;
const PAGE_OPACITY = 0.35;

const TORCH_RADIUS = 170; // px around the mouse where hidden glyphs light up
const WAVE_MS = 900; // how long a click's ring of light takes to spread and fade
const WAVE_RADIUS = 450;
const WAVE_WIDTH = 70;
const STORM_MS = 4000;
const STORM_SPEED = 2.5;

const randomGlyph = () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)];

// Bright at the head of a column, fading to nothing at its tail.
const TRAIL_COLORS = Array.from({ length: TRAIL }, (_, i) =>
  i === 0 ? '#b3ffc9' : `rgba(0, 255, 65, ${(1 - i / TRAIL) ** 1.5})`
);

let waves = [];
let stormRequested = false;

/** Sends a ring of light through the rain. */
export const makeWave = (x, y) => {
  waves.push({ x, y, start: performance.now() });
};

/** Pours the rain over the whole page for a few seconds. */
export const startStorm = () => {
  stormRequested = true;
};

/** One canvas behind the whole page: strong behind the intro, faint behind the content. */
export default function MatrixRain() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width, height, rows, columns, frame;
    let lastStep = 0;
    let storming = false;
    let stormEnd = 0;
    let torch = null;
    let torchMoved = false;

    const setup = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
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

    const lightAt = (x, y, time) => {
      let light = torch ? Math.max(0, 1 - Math.hypot(x - torch.x, y - torch.y) / TORCH_RADIUS) ** 1.5 : 0;
      waves.forEach((wave) => {
        const age = Math.max(0, (time - wave.start) / WAVE_MS);
        const fromRing = Math.abs(Math.hypot(x - wave.x, y - wave.y) - age * WAVE_RADIUS);
        light = Math.max(light, (1 - fromRing / WAVE_WIDTH) * (1 - age));
      });
      return light;
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      columns.forEach(({ head, glyphs }, column) => {
        for (let i = 0; i < TRAIL; i++) {
          const row = Math.floor(head) - i;
          if (row >= 0 && row < rows) {
            ctx.fillStyle = TRAIL_COLORS[i];
            ctx.fillText(glyphs[row], column * CELL, (row + 1) * CELL);
          }
        }
      });

      if (!torch && waves.length === 0) return;
      ctx.fillStyle = TRAIL_COLORS[0];
      columns.forEach(({ glyphs }, column) => {
        for (let row = 0; row < rows; row++) {
          const light = lightAt((column + 0.5) * CELL, (row + 0.5) * CELL, time);
          if (light > 0.03) {
            ctx.globalAlpha = light;
            ctx.fillText(glyphs[row], column * CELL, (row + 1) * CELL);
          }
        }
      });
      ctx.globalAlpha = 1;
    };

    const updateOpacity = () => {
      const progress = Math.min(window.scrollY / (window.innerHeight * 0.8), 1);
      canvas.style.opacity = storming ? 1 : HERO_OPACITY + (PAGE_OPACITY - HERO_OPACITY) * progress;
    };

    const setStorming = (value) => {
      storming = value;
      canvas.style.zIndex = value ? 60 : '';
      updateOpacity();
      columns.forEach((column) => {
        column.head = -Math.random() * rows * 0.6;
      });
    };

    const step = (time) => {
      if (stormRequested) {
        stormRequested = false;
        stormEnd = time + STORM_MS;
        if (!storming) setStorming(true);
      }
      const drying = storming && time > stormEnd;
      columns.forEach((column) => {
        column.head += column.speed * (storming ? STORM_SPEED : 1);
        const row = Math.floor(column.head);
        if (row >= 0 && row < rows) column.glyphs[row] = randomGlyph();
        if (row - TRAIL > rows && !drying) column.head = -Math.random() * rows * 0.4;
      });
      // The storm ends once its last column has left the screen, so nothing jumps.
      if (drying && columns.every(({ head }) => head - TRAIL > rows)) setStorming(false);
    };

    const loop = (time) => {
      const stepDue = time - lastStep >= STEP_MS / (storming ? 2 : 1);
      if (stepDue) {
        lastStep = time;
        step(time);
      }
      if (stepDue || torchMoved || waves.length > 0) draw(time);
      torchMoved = false;
      waves = waves.filter((wave) => time - wave.start < WAVE_MS);
      frame = requestAnimationFrame(loop);
    };

    const start = () => {
      cancelAnimationFrame(frame);
      torch = null;
      waves = [];
      stormRequested = false;
      if (storming) setStorming(false);
      draw(0);
      if (!reducedMotion.matches) frame = requestAnimationFrame(loop);
    };

    // Phones also fire resize when the address bar hides, which leaves the canvas size alone.
    const handleResize = () => {
      if (canvas.offsetWidth !== width || canvas.offsetHeight !== height) {
        setup();
        draw(performance.now());
      }
    };

    const handleMove = (e) => {
      if (e.pointerType !== 'mouse' || reducedMotion.matches) return;
      torch = { x: e.clientX, y: e.clientY };
      torchMoved = true;
    };

    const handleLeave = () => {
      torch = null;
    };

    setup();
    start();
    updateOpacity();
    window.addEventListener('resize', handleResize);
    window.addEventListener('scroll', updateOpacity, { passive: true });
    window.addEventListener('pointermove', handleMove);
    document.documentElement.addEventListener('pointerleave', handleLeave);
    reducedMotion.addEventListener('change', start);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('scroll', updateOpacity);
      window.removeEventListener('pointermove', handleMove);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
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
