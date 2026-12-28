// The name as points: inside, along the edge, and a few pulled back into the depth. The outlines in letters/ come from the font Grenze Gotisch, with capitals 750 high.
import M from './letters/mohsin.json';
import A from './letters/ali.json';
import B from './letters/balsania.json';
export const VIEW = 10,
  FOV = 36,
  DIST = VIEW / 2 / Math.tan((FOV * Math.PI) / 360);
const ink = w => {
  const g = w.glyphs,
    a = g[0],
    z = g.at(-1);
  return [a.x + a.box[0], z.x + z.box[2]].map(v => v / 1000);
};
const width = w => ink(w)[1] - ink(w)[0];
export const ALI = width(A);
export function layout(asp) {
  const vw = VIEW * asp,
    words = [M, A, B];
  let rows, door;
  if (asp >= 1.15) {
    const em = Math.min(3.22, Math.min(15.4, vw * 0.955) / width(B)),
      W = em * width(B),
      lead = em * 0.985,
      top = lead + 0.33 * em;
    rows = words.map((w, i) => ({ w, em, x: -W / 2, y: top - 0.75 * em - i * lead }));
    door = { em, x: W / 2 - 0.45 * em, y: rows[1].y + 0.375 * em };
    return { rows, door, W };
  }
  const W = Math.min(vw * 0.915, 7.6),
    fit = words.map((w, i) => W / (width(w) + (i === 1 ? 1 : 0))),
    gap = (0.3 * W) / 4.23;
  const h = fit.reduce((s, e) => s + e * 0.75, 0) + gap * 2.5;
  let y = h / 2 + (asp < 0.7 ? 1.05 : 0.9);
  rows = words.map((w, i) => {
    y -= fit[i] * 0.75;
    const r = { w, em: fit[i], x: -W / 2, y };
    y -= gap * (i ? 1.3 : 1.15);
    return r;
  });
  door = { em: fit[1], x: W / 2 - 0.43 * fit[1], y: rows[1].y + 0.375 * fit[1] };
  return { rows, door, W, bottom: rows[2].y };
}
export function sampleName(L, side, form) {
  let sd = 7;
  const R = () => {
    sd = (sd + 0x6d2b79f5) | 0;
    let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const px = 230,
    maps = L.rows.map(({ w, em, x, y }) => {
      const [a, b] = ink(w),
        cw = Math.ceil((b - a) * px) + 8,
        ch = Math.ceil(px * 1.15),
        c = document.createElement('canvas');
      c.width = cw;
      c.height = ch;
      const g = c.getContext('2d', { willReadFrequently: true });
      for (const q of w.glyphs) {
        g.setTransform(px / 1000, 0, 0, px / 1000, 4 + (q.x / 1000 - a) * px, px * 0.93);
        g.fill(new Path2D(q.d));
      }
      const d = g.getImageData(0, 0, cw, ch).data,
        at = (i, j) => i >= 0 && j >= 0 && i < cw && j < ch && d[(j * cw + i) * 4 + 3] > 127;
      let area = 0;
      const edge = [];
      for (let j = 0; j < ch; j++)
        for (let i = 0; i < cw; i++)
          if (at(i, j)) {
            area++;
            if (!at(i - 1, j) || !at(i + 1, j) || !at(i, j - 1) || !at(i, j + 1)) edge.push([i, j]);
          }
      const k = em / px;
      return {
        at,
        cw,
        ch,
        k,
        edge,
        area: area * k * k,
        len: edge.length * k,
        pos: (i, j) => [x + (i - 4) * k, y + (px * 0.93 - j) * k],
      };
    });
  const area = maps.reduce((s, m) => s + m.area, 0),
    len = maps.reduce((s, m) => s + m.len, 0),
    nIn = form * 0.66,
    g = Math.sqrt(area / nIn / 0.866),
    pts = [];
  for (const m of maps) {
    const s = g / m.k;
    let r = 0;
    for (let j = 0; j < m.ch; j += s * 0.866, r++)
      for (let i = ((r % 2) * s) / 2; i < m.cw; i += s) {
        const a = i + (R() - 0.5) * s * 0.42,
          b = j + (R() - 0.5) * s * 0.42;
        if (m.at(Math.round(a), Math.round(b)))
          pts.push([...m.pos(a, b), (R() - 0.5) * 0.05, 0.98]);
      }
  }
  while (pts.length > form * 0.72) pts.splice(Math.floor(R() * pts.length), 1);
  const rest = form - pts.length;
  for (let n = 0; n < rest; n++) {
    let q = R() * len,
      m = maps[0];
    for (m of maps) {
      if (q < m.len) break;
      q -= m.len;
    }
    const e = m.edge[Math.floor(R() * m.edge.length)],
      p = m.pos(e[0] + R() - 0.5, e[1] + R() - 0.5);
    if (n < rest * 0.56) pts.push([...p, 0.02, 1.05]);
    else {
      const z = R();
      pts.push([...p, -z * z * 5.5, 0.5 * (1 - z) + 0.04]);
    }
  }
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [pts[i], pts[j]] = [pts[j], pts[i]];
  }
  const data = new Float32Array(side * side * 4);
  pts.slice(0, form).forEach((p, i) => data.set(p, i * 4));
  return { data, r: g * 0.6, w: L.W / 2, door: [L.door.x, L.door.y] };
}
