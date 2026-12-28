// The opening, as a function of time only. The film and the live scene both draw from it, so they can be joined anywhere.
import { F } from './forms';
import { DIST, FOV } from './name';
export const LONG = 4.4,
  STRETCH = 5 / LONG;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
  seg = (t, a, b) => cl((t - a) / (b - a)),
  io = x => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2),
  mix = (a, b, k) => a + (b - a) * k,
  out = x => 1 - Math.pow(1 - x, 3);
const cam = t => {
  const fly = io(seg(t, 0.85, 3.1)),
    turn = io(seg(t, 2.75, 4.35)),
    pull = out(seg(t, 0.95, 1.9));
  const az = mix(mix(-3.5, -1.75, fly), 0, turn),
    el = mix(mix(0.62, 0.17, fly), 0, turn),
    r = mix(mix(mix(9, 15, pull), 8.2, io(seg(t, 1.4, 3))), DIST, turn),
    roll = mix(mix(0.35, -0.34, fly), 0, turn);
  const pos = [Math.sin(az) * Math.cos(el) * r, Math.sin(el) * r, Math.cos(az) * Math.cos(el) * r];
  return { pos, fwd: pos.map(x => -x), roll, fov: mix(mix(38, 62, pull), FOV, turn) };
};
const morph = t =>
  t < 2.75 ? [F.SEED, F.FIELD, out(seg(t, 0.85, 2.5))] : [F.FIELD, F.NAME, seg(t, 2.8, 4.55)];
export function introState(real) {
  const t = real * STRETCH;
  const [A, B, m] = morph(t),
    q = morph(t - 0.03),
    c = cam(t);
  const lock = seg(t, 4.35, 4.6) * (1 - seg(t, 4.6, 5));
  const ready = seg(t, 0, 0.8);
  return {
    A,
    B,
    m,
    mp: q[0] === A ? q[2] : m,
    T: t,
    cam: c,
    prev: cam(t - 0.03),
    focus: Math.hypot(...c.pos),
    ap: mix(0.9, 0.55, seg(t, 3.4, 4.6)),
    gather: ready * ready * (1 + 0.3 * Math.sin(t * 23) * (1 - ready)),
    gain: mix(mix(ready, 0.2, seg(t, 0.85, 1.05)), 1, io(seg(t, 3.3, 4.5))) * (1 + lock * 0.55),
    bloom: mix(0.2, 0.11, seg(t, 0.9, 1.6)),
    rays: mix(mix(0.8, 0.3, seg(t, 0.9, 1.5)), 0.3, seg(t, 3.5, 4.8)),
    rayC: [0.5, 0.5],
    fog: 0.012,
    exp: 1.5,
    shocks: t > 0.85 && t < 2 ? [[0.5, 0.5, (t - 0.85) * 1.5, 0.7 * (1 - seg(t, 0.85, 1.9))]] : [],
  };
}
