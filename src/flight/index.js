import { createLight, lens, project, unproject } from './engine';
import { F, PLANETS } from './forms';
import { ALI, layout, sampleName, DIST, FOV, VIEW } from './name';
import { introState, LONG } from './intro';
import { createSound } from './sound';
import filmUrl from '../media/film.mp4';

let started = false;

// Brings the page in App.jsx to life: the intro, the gate and the flight. Scrolling, dragging, the menu and Enter all move the same camera.
// <html data-stage> says where the visitor is: intro, gate or open. The page only ever starts once.
export function startFlight() {
  if (started) return;
  started = true;
  const root = document.documentElement,
    $ = s => document.querySelector(s),
    $$ = s => [...document.querySelectorAll(s)],
    cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)),
    mix = (a, b, k) => a + (b - a) * k,
    seg = (t, a, b) => cl((t - a) / (b - a)),
    sm = t => t * t * (3 - 2 * t),
    io = t => t * t * t * (t * (t * 6 - 15) + 10),
    out = t => 1 - Math.pow(1 - t, 4);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches,
    touch = matchMedia('(pointer: coarse)').matches,
    stageIs = s => root.dataset.stage === s;
  const door = $('[data-enter]'),
    hint = $('#hint'),
    film = $('#film'),
    vid = $('#film video'),
    snd = createSound(),
    sndB = $('[data-sound]'),
    menuB = $('[data-menu]');
  let W = innerWidth,
    H = innerHeight,
    tall = W / H < 1.0,
    small = Math.min(W, H) < 700,
    lost = false;
  const makeLight = () => createLight($('#light'), { side: small ? 144 : 256, phone: tall });
  const roomy = () => innerHeight > 430,
    wasRoomy = roomy();
  let L = !calm && wasRoomy ? makeLight() : null;
  const flat = !L;
  root.classList.toggle('flat', flat);
  root.classList.toggle('tall', tall);

  // The path. Zones are in screen heights of scroll; each holds one stop, and the camera is quick between them.
  const Q = PLANETS - 1,
    EX = Q * 60,
    zones = [
      [0, 14, 0],
      [200, 262, 2],
      [345, 425, 3],
      [575, 665, 5],
      [755, 835, 6],
      [925, 935, 7],
      [935 + EX, 945 + EX, 8],
      [1060 + EX, 1062 + EX, 9],
    ],
    END = 1062 + EX,
    tops = {
      start: 0,
      roles: 60,
      arrival: 200,
      skills: 345,
      projects: 575,
      experience: 925,
      contact: END,
    },
    stops = { start: 0, arrival: 2, skills: 3, projects: 5, experience: 7, contact: 9 };
  const vh = v => (v * H) / 100,
    eTo = i => 935 + (EX * i) / Q; // scroll place of entry i
  const pathAt = y => {
    const v = (y / H) * 100;
    for (let i = 0; i < zones.length; i++) {
      const [a, b, p] = zones[i];
      if (v <= b) {
        if (v >= a || !i)
          return p + (p === 2 || p === 3 || p === 5 || p === 6 ? (seg(v, a, b) - 0.5) * 0.05 : 0);
        const [, pb, pp] = zones[i - 1],
          t = (v - pb) / (a - pb);
        if (pp === 7) {
          const x = t * Q,
            k = Math.min(Q - 1, Math.floor(x));
          return 7 + (k + io(seg(x - k, 0.22, 0.78))) / Q;
        }
        const s = q => (q === 2 || q === 3 || q === 5 || q === 6 ? 0.025 : 0);
        return mix(pp + s(pp), p - s(p), io(t) * 0.75 + sm(t) * 0.25);
      }
    }
    return 9;
  };
  const yOf = p =>
    p >= 7 && p < 8.001
      ? vh(eTo(Math.round((p - 7) * Q)))
      : vh({ 0: 0, 2: 231, 3: 385, 5: 620, 6: 795, 9: END }[p]);

  // Camera and light at every key of the path.
  let keys,
    name = { door: { x: 0, y: 0, em: 1 }, rows: [] };
  const setKeys = () => {
    const p = tall,
      K = (z, y, pitch, fov, sx, sy, form, focus, o = {}) => ({
        z,
        y,
        pitch,
        fov,
        sx,
        sy,
        form,
        focus,
        haze: 0,
        rays: 0.22,
        fog: 0.012,
        gain: 1,
        ap: 0.6,
        ...o,
      });
    keys = [
      K(DIST, 0, 0, FOV, 0, 0, F.NAME, DIST, { rays: 0.3, ap: 0.55 }),
      K(-45, 0, 0, 70, 0, 0, F.TUNNEL, 16, { rays: 0.5, gain: 0.8, ap: 0.3, fog: 0.03 }),
      K(-98, 4.5, p ? 0.15 : 0.14, 48, 0, 0, F.LAND, 42, {
        haze: 1,
        fog: 0.008,
        gain: p ? 0.8 : 0.8,
        rays: 0.12,
        ap: 0.35,
      }),
      K(-126, 3.6, p ? 0.3 : 0.26, 48, 0, 0, F.LAND, 42, {
        haze: 0.9,
        fog: 0.009,
        gain: 0.7,
        rays: 0.12,
        ap: 0.35,
      }),
      K(-225, 4, 0, 60, 0, 0, F.SHIELD, 34, { fog: 0.008, rays: 0.4 }),
      K(-283, 4, 0, 42, p ? -0.66 : 0, p ? -0.4 : -0.3, F.BOT, 17, {
        gain: p ? 0.8 : 0.62,
        rays: 0.25,
        ap: 0.7,
      }),
      K(-330, 4, 0, 42, p ? 0 : 0.24, p ? 0.4 : 0.14, F.WALL, 15, { ap: 0.5, gain: 0.9 }),
      K(-376, 4, 0, 44, p ? 0 : 0.56, p ? 0.34 : 0, F.SPIRAL, 9, {
        fog: 0.022,
        gain: 0.62,
        ap: 0.45,
      }),
      K(-376 - 9 * Q, 4, 0, 44, p ? 0 : 0.56, p ? 0.34 : 0, F.SPIRAL, 9, {
        fog: 0.022,
        gain: 0.62,
        ap: 0.45,
      }),
      K(-510, 4, 0, 42, 0, 0, F.SUN, 10, { ap: 0.8 }),
    ];
  };
  const axis = z => {
    const s = (a, b) => sm(seg(-z, a, b)),
      k = s(6, 72);
    return [
      mix(name.door.x, Math.sin(z * 0.05) * 1.2 * s(0, 20) * (1 - s(70, 96)), k),
      mix(name.door.y, 4.5, k),
    ];
  };
  const windows = [
    [0.2, 0.8],
    [0.25, 0.9],
    null,
    [0.22, 0.9],
    [0.5, 0.97],
    [0.2, 0.88],
    [0.3, 0.92],
    null,
    [0.1, 0.9],
  ];
  const V = { P: 0, vP: 0, kick: 0, T: 5, push: 0, vPush: 0, mx: 0, my: 0, roll: 0 };
  let jump = null,
    introT = 0,
    live = false;
  const camAt = (P, extra) => {
    const i = Math.min(8, Math.floor(Math.max(P, 0))),
      t = P - i,
      a = keys[i],
      b = keys[i + 1],
      g = k => mix(a[k], b[k], t);
    let z = g('z'),
      x = 0,
      y = g('y');
    if (P < 2) {
      if (z < 0) [x, y] = axis(z);
      else {
        const e = sm(seg(DIST - z, 0, DIST * 0.85));
        x = name.door.x * e;
        y = name.door.y * e;
      }
    }
    const pi = g('pitch'),
      u = g('focus') / 15,
      k = sm(t);
    return {
      pos: [x + V.mx * 0.42 * u * (P > 1 ? 0.7 : 1), y + V.my * 0.26 * u, z + V.push * u],
      fwd: [-V.mx * 0.024 * (P < 1 ? 1 : 0.5), Math.sin(pi) - V.my * 0.014, -Math.cos(pi)],
      roll: extra.roll,
      fov: Math.min(112, g('fov') + extra.kick),
      sx: mix(a.sx, b.sx, k),
      sy: mix(a.sy, b.sy, k),
      z,
      g,
    };
  };
  const mixAt = P => {
    if (jump?.A != null) {
      const t = seg(P, jump.from, jump.to);
      return [
        jump.A,
        jump.B,
        seg(jump.to > jump.from ? t : seg(jump.from - P, 0, jump.from - jump.to), 0.1, 0.92),
      ];
    }
    const i = Math.min(8, Math.floor(Math.max(P, 0))),
      w = windows[i],
      a = keys[i].form,
      b = keys[i + 1].form;
    return w ? [a, b, seg(P - i, ...w)] : [a, a, 0];
  };

  // Hands: waves, stirring, the ball.
  const waves = [],
    hand = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      on: 0,
      down: null,
      hold: 0,
      ball: [0, 0, 0],
      bv: [0, 0, 0],
      thrown: null,
      lit: 0,
    },
    floats = $$('[data-f]').map(el => ({ el, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, q: [] }));
  let cam = null,
    now = 0,
    focus = DIST,
    station = -1,
    pulse = 0,
    pulseV = 0.17;
  const ndc = (x, y) => [(x / W) * 2 - 1, 1 - (y / H) * 2],
    at3 = (x, y, d = focus) => unproject(cam, ...ndc(x, y), d);
  const reach = () => (tall && V.P < 1 ? 0.42 : 1);
  function wave(x, y, power = 1) {
    if (flat || !cam) return;
    const u = (focus / 15) * reach();
    waves.unshift({ at: at3(x, y), age: 0, power, speed: 13 * u, sx: x / W, sy: 1 - y / H });
    waves.length = Math.min(4, waves.length);
    V.vPush += 5 * power;
    snd.boom(cl(power * 0.8));
    if (V.P > 4.7 && V.P < 5.3) pulse = 0;
    if (wallOn && wallV.ended) {
      try {
        wallV.currentTime = 0;
        wallV.play()?.catch(() => {});
      } catch {
        /* no film */
      }
    }
    const box = active?.getBoundingClientRect();
    if (box)
      for (const f of floats)
        if (active.contains(f.el)) {
          const r = f.el.getBoundingClientRect(),
            dx = r.left + r.width / 2 - x,
            dy = r.top + r.height / 2 - y,
            d = Math.hypot(dx, dy) + 20,
            k = power * 1500 * Math.exp(-d / (H * 0.5));
          f.q.push([
            now + d / (H * 1.15),
            (dx / d) * k,
            (dy / d) * k,
            (Math.random() - 0.5) * k * 0.5,
          ]);
        }
  }
  const control = t => t.closest?.('a, button, video, [data-f]');
  addEventListener('pointermove', e => {
    hand.on = 1;
    hand.x = e.clientX;
    hand.y = e.clientY;
    const d = hand.down;
    if (d?.word) return;
    if (
      d &&
      !d.ball &&
      e.pointerType === 'mouse' &&
      stageIs('open') &&
      Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7
    )
      d.drag = true;
    if (d?.drag) {
      const s = d.ly - e.clientY + (d.lx - e.clientX) * 0.6;
      scrollBy(0, s * 2.6);
      d.v = s;
    }
    if (d) {
      d.lx = e.clientX;
      d.ly = e.clientY;
    }
  });
  addEventListener('pointerdown', e => {
    if (e.button) return;
    snd.start();
    if (sndB.hidden) sndB.hidden = false;
    hand.on = 1;
    hand.x = e.clientX;
    hand.y = e.clientY;
    hand.vx = hand.vy = 0;
    const f = e.target.closest?.('[data-f]');
    hand.down = {
      x: e.clientX,
      y: e.clientY,
      lx: e.clientX,
      ly: e.clientY,
      t: performance.now(),
      type: e.pointerType,
    };
    if (f && !flat && e.pointerType === 'mouse') {
      const w = floats.find(q => q.el === f);
      w.grab = [e.clientX - w.x, e.clientY - w.y];
      hand.down.word = w;
      f.classList.add('held');
      return;
    }
    if (control(e.target) && !f) {
      hand.down = null;
      return;
    }
    if (stageIs('gate') && !document.body.classList.contains('menu')) {
      wave(e.clientX, e.clientY, 1.35);
      touched();
    }
  });
  const drop = e => {
    const d = hand.down;
    hand.down = null;
    if (!d) return;
    if (d.word) {
      d.word.grab = null;
      d.word.el.classList.remove('held');
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 4) wave(e.clientX, e.clientY, 0.8);
      return;
    }
    if (d.ball) {
      const u = focus / 15,
        k = cl(Math.hypot(hand.vx, hand.vy) / 1500, 0, 1.6);
      hand.thrown = cam
        ? cam.R.map(
            (r, i) => ((r * hand.vx - cam.U[i] * hand.vy) / H) * 20 * u + cam.F[i] * k * 8 * u,
          )
        : null;
      if (k < 0.12) wave(e.clientX, e.clientY, 1.1);
      return;
    }
    if (d.drag) {
      let v = d.v || 0;
      const go = () => {
        v *= 0.93;
        if (Math.abs(v) < 0.4 || hand.down) return;
        scrollBy(0, v * 2.6);
        requestAnimationFrame(go);
      };
      go();
      return;
    }
    if (
      e.type === 'pointerup' &&
      stageIs('open') &&
      !control(e.target)?.matches('a, button, video') &&
      performance.now() - d.t < 500 &&
      Math.hypot(e.clientX - d.x, e.clientY - d.y) < 12
    )
      wave(e.clientX, e.clientY);
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);
  addEventListener(
    'touchmove',
    e => {
      if (hand.down?.ball && e.cancelable) e.preventDefault();
    },
    { passive: false },
  );
  document.addEventListener('mouseleave', () => {
    hand.on = 0;
  });
  addEventListener('contextmenu', e => {
    if (hand.down?.ball) e.preventDefault();
  });
  let sy0 = 0;
  addEventListener(
    'touchstart',
    e => {
      sy0 = e.touches[0].clientY;
    },
    { passive: true },
  );
  addEventListener(
    'touchend',
    e => {
      if (stageIs('gate') && sy0 - e.changedTouches[0].clientY > 90) enter();
    },
    { passive: true },
  );
  addEventListener(
    'wheel',
    e => {
      if (stageIs('gate') && e.deltaY > 20) enter();
    },
    { passive: true },
  );

  // Stages.
  let was = false;
  function touched() {
    if (was) return;
    was = true;
    root.classList.add('was');
    hint.textContent = touch ? 'Now tap Enter' : 'Press Enter';
    if (flat) {
      root.classList.add('lit');
      setTimeout(() => root.classList.remove('lit'), 700);
    }
  }
  const gate = () => {
    if (!stageIs('intro')) return;
    introT = LONG;
    root.dataset.stage = 'gate';
    film.classList.add('gone');
    setTimeout(() => {
      vid.pause();
    }, 500);
    live = true;
  };
  const toOpen = p => {
    root.dataset.stage = 'open';
    hint.textContent = touch ? 'Swipe up to fly' : 'Scroll or press Enter';
    scrollTo({ top: flat ? 0 : yOf(p), behavior: 'instant' });
  };
  function enter() {
    if (stageIs('intro')) return gate();
    if (jump?.long) return;
    snd.start();
    if (flat) {
      if (!stageIs('open')) toOpen(0);
      return;
    }
    door.blur();
    const c = project(cam, [name.door.x, name.door.y, 0]);
    waves.unshift({
      at: [name.door.x, name.door.y, 0],
      age: 0,
      power: 0.35,
      speed: 16,
      sx: c.x * 0.5 + 0.5,
      sy: c.y * 0.5 + 0.5,
    });
    jump = { long: true, from: V.P, to: 2, t: 0, dur: 3.3 };
    snd.boom(0.6);
    if (stageIs('open')) scrollTo({ top: yOf(2), behavior: 'instant' });
  }
  function fly(p, dur = 1.25) {
    if (flat) return;
    const d = Math.abs(p - V.P);
    if (d < 0.004) return;
    const a = mixAt(V.P),
      A = a[2] > 0.5 ? a[1] : a[0],
      B = keys[Math.round(p === 9 ? 9 : p < 8.01 && p >= 7 ? 7 : p)].form;
    jump = {
      from: V.P,
      to: p,
      t: 0,
      dur: dur * (d < 0.5 ? 0.75 : 1),
      ...(d > 1.2 && A !== B ? { A, B } : {}),
    };
    scrollTo({ top: yOf(p), behavior: 'instant' });
  }
  const goTo = id => {
    menu(false);
    if (!stageIs('open')) {
      jump = null;
      root.dataset.stage = 'open';
      live = true;
      film.classList.add('gone');
    }
    if (flat) $('#' + id).scrollIntoView({ block: 'start', behavior: 'instant' });
    else fly(stops[id]);
  };
  function further() {
    const list = [0, 2, 3, 5, 6, ...Array.from({ length: PLANETS }, (_, i) => 7 + i / Q), 9],
      n = list.find(p => p > V.P + 0.06);
    V.vPush -= 9;
    const c = [0.5, 0.5];
    if (cam)
      waves.unshift({
        at: at3(W / 2, H / 2, focus * 0.6),
        age: 0,
        power: 0.5,
        speed: (14 * focus) / 15,
        sx: c[0],
        sy: c[1],
      });
    if (V.P < 1.5) return enter();
    snd.boom(0.5);
    fly(n ?? 0, n ? 1.35 : 1.9);
  }
  door.addEventListener('click', e => {
    e.stopPropagation();
    enter();
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') menu(false);
    if (e.key !== 'Enter' || e.repeat || e.target.closest?.('a, button, video')) return;
    e.preventDefault();
    if (stageIs('open')) {
      if (!flat && !jump?.long) further();
    } else enter();
  });
  addEventListener('click', e => {
    if (stageIs('intro')) {
      gate();
      return;
    }
    if (flat && stageIs('gate')) touched();
    const t = e.target.closest?.('a, button');
    if (!t) return;
    if (e.detail > 0) t.blur();
    if (t.dataset.nav) {
      e.preventDefault();
      goTo(t.dataset.nav);
    } else if ('home' in t.dataset) {
      e.preventDefault();
      if (stageIs('open')) {
        menu(false);
        flat ? scrollTo(0, 0) : fly(0, 1.7);
      }
    } else if (t.dataset.go) fly(7 + t.dataset.go / Q);
    else if (t.dataset.step) {
      station = +t.dataset.step;
      pulse = station * 0.2 - 0.02;
      const r = t.getBoundingClientRect();
      wave(r.left + r.width / 2, tall ? r.top + r.height / 2 : r.top - H * 0.16, 0.45);
    } else if (t.dataset.copy) copy(t);
  });
  $$('[data-step]').forEach(b => {
    const i = +b.dataset.step;
    b.addEventListener('pointerenter', () => {
      station = i;
    });
    b.addEventListener('focus', () => {
      station = i;
    });
    const off = () => {
      station = -1;
    };
    b.addEventListener('pointerleave', off);
    b.addEventListener('blur', off);
  });
  document.addEventListener('focusin', e => {
    if (flat || !stageIs('open') || !e.target.matches(':focus-visible')) return;
    const pin = e.target.closest('.pin[data-k]');
    if (!pin) return;
    const p = +pin.dataset.k + (pin.dataset.i || 0) / Q;
    if (Math.abs(V.P - p) > 0.06 && !jump) fly(p);
  });
  async function copy(b) {
    const s = b.querySelector('span'),
      t = b.dataset.copy;
    let ok = false;
    try {
      await navigator.clipboard.writeText(t);
      ok = true;
    } catch {
      try {
        const a = document.createElement('textarea');
        a.value = t;
        a.style.cssText = 'position:fixed;opacity:0';
        document.body.append(a);
        a.select();
        ok = document.execCommand('copy');
        a.remove();
      } catch {
        /* blocked */
      }
    }
    s.textContent = ok ? 'Copied' : 'Select and copy it above';
    const r = b.getBoundingClientRect();
    wave(r.left + r.width / 2, r.top, 1);
    clearTimeout(copy.t);
    copy.t = setTimeout(() => {
      s.textContent = 'Copy email';
    }, 2200);
  }
  function menu(on) {
    document.body.classList.toggle('menu', on);
    menuB.setAttribute('aria-expanded', on);
    menuB.textContent = on ? 'Close' : 'Menu';
  }
  menuB.addEventListener('click', () => menu(!document.body.classList.contains('menu')));
  sndB.addEventListener('click', () => {
    sndB.textContent = snd.toggle() ? 'Sound on' : 'Sound off';
  });

  // Text stands in the same space: it comes from the distance, stops, and passes the camera.
  let active = null;
  const pins = $$('.pin[data-k]')
      .filter(p => p.dataset.k !== '0')
      .map(el => ({
        el,
        k: +el.dataset.k + (el.dataset.i || 0) / Q,
        exp: el.dataset.i != null,
        plane: el.querySelector('.plane'),
        how: el.querySelector('.how'),
        clears: [...el.querySelectorAll('[data-clear]')],
        o: -1,
      })),
    flys = $$('.fly li'),
    ahead = $$('.ahead button'),
    pinS = $('#start .pin'),
    navI = $('#nav i'),
    navs = $$('#nav a');
  function text(P) {
    let best = null;
    const vx = (cam.L[2] * 0.5 + 0.5) * W,
      vy = (0.5 - cam.L[3] * 0.5) * H;
    for (const p of pins) {
      const d = P - p.k,
        a = p.exp ? [0.075, 0.012, 0.06] : p.k === 9 ? [0.16, 0.02, 1] : [0.42, 0.035, 0.3];
      let o = 0,
        s = 1;
      if (d < -a[0] || d > a[2] + a[1]) o = 0;
      else if (d < -a[1]) {
        const t = out(seg(d, -a[0], -a[1]));
        s = 1 / (1 + 1.9 * (1 - t));
        o = sm(seg(t, 0.35, 1));
      } else if (d <= a[1]) o = 1;
      else {
        const t = seg(d, a[1], a[1] + a[2]);
        s = 1 / (1 - 0.86 * t);
        o = 1 - sm(seg(t, 0.12, 0.72));
      }
      if (p.k === 7 && P < 7) {
        if (P < 6.72) o = 0;
        else {
          const t = out(seg(P, 6.72, 6.99));
          s = 1 / (1 + 1.9 * (1 - t));
          o = sm(seg(t, 0.35, 1));
        }
      }
      if (p.k > 7.99 && p.k < 8.5 && P > 8) {
        const t = seg(P, 8.01, 8.2);
        s = 1 / (1 - 0.86 * t);
        o = 1 - sm(seg(t, 0.12, 0.72));
      }
      if (!stageIs('open')) o = 0;
      if (o > 0.5) best = p;
      if (o === p.o && o === 0) continue;
      p.o = o;
      p.el.style.opacity = o;
      p.el.classList.toggle('on', o > 0.6);
      p.plane.style.transformOrigin = `${vx}px ${vy}px`;
      p.plane.style.transform = s === 1 ? 'none' : `scale(${s.toFixed(4)})`;
      if (p.how) p.how.style.opacity = s === 1 ? 1 : 0;
    }
    active = best?.el || null;
    const rects =
      best && Math.abs(best.o) > 0.5
        ? best.clears.map(e => {
            const r = e.getBoundingClientRect(),
              k = L.h / H;
            return [r.left * k, (H - r.bottom) * k, r.right * k, (H - r.top) * k];
          })
        : [];
    flys.forEach((el, i) => {
      const z = -26 - i * 13,
        a = axis(z),
        q = project(cam, [a[0] + (i % 2 ? 0.25 : -0.25), a[1] + (i % 2 ? -0.35 : 0.3), z]);
      const vis = P < 2 && P > 0.05 && q.z > 0.8 && q.z < 26;
      if (!vis) {
        if (el.style.opacity !== '0') el.style.opacity = 0;
        return;
      }
      const s = 11 / q.z;
      el.style.opacity = sm(seg(q.z, 26, 14)) * sm(seg(q.z, 0.8, 2.6));
      el.style.transform = `translate(${((q.x * 0.5 + 0.5) * W).toFixed(1)}px,${((0.5 - q.y * 0.5) * H).toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(3)})`;
    });
    const q0 = (P - 7) * Q;
    ahead.forEach((el, i) => {
      const z = -385 - 9 * i,
        a = (tall ? -Math.PI / 2 : 2.95) + (i - q0) * 2.1,
        r = tall ? 1.35 : 3.1,
        c =
          P > 6.7 && P < 8.05 && i > q0 + 0.45
            ? project(cam, [Math.cos(a) * r, 4 + Math.sin(a) * r, z])
            : null;
      const sr = ((9 / (520 + cam.P[2])) * cam.L[1] * H) / 2 + 26,
        bx = c ? ((c.x - cam.L[2]) * W) / 2 : 0,
        by = c ? ((c.y - cam.L[3]) * H) / 2 : 0,
        hid = Math.abs(by) < sr && bx > -sr - 110 && bx < sr;
      const o =
        c && !hid && c.z > 9
          ? sm(seg(c.z, 36, 26)) * sm(seg(i - q0, 0.45, 0.8)) * (P < 7 ? seg(P, 6.8, 7) : 1)
          : 0;
      if (o < 0.02) {
        if (el.style.visibility !== 'hidden') {
          el.style.visibility = 'hidden';
          el.style.opacity = 0;
        }
        return;
      }
      el.style.visibility = 'visible';
      el.style.opacity = o;
      el.style.transform = `translate(${((c.x * 0.5 + 0.5) * W).toFixed(1)}px,${((0.5 - c.y * 0.5) * H).toFixed(1)}px) scale(${Math.max(0.86, Math.min(1, 16 / c.z)).toFixed(3)}) translate(16px,-50%)`;
    });
    const dz = cam.P[2],
      showStart = dz > 0.4 && !stageIs('intro');
    pinS.style.visibility = showStart ? 'visible' : 'hidden';
    if (showStart) {
      const d = project(cam, [name.door.x, name.door.y, 0]),
        s = DIST / d.z;
      door.style.transform = `translate(${((d.x * 0.5 + 0.5) * W).toFixed(1)}px,${((0.5 - d.y * 0.5) * H).toFixed(1)}px) translate(-50%,-50%) scale(${s.toFixed(3)})`;
      door.style.opacity = sm(seg(dz, 1.8, 4.5));
      door.style.visibility = dz > 1.8 ? '' : 'hidden';
      hint.style.opacity = stageIs('open') || !jump ? sm(seg(P, 0.12, 0.02)) : 0;
    }
    root.classList.toggle('ink', P > 8.86 && !document.body.classList.contains('menu'));
    const sec = P < 2.5 ? -1 : P < 4 ? 0 : P < 6.6 ? 1 : P < 8.6 ? 2 : 3;
    if (text.s !== sec) {
      text.s = sec;
      navs.forEach((a, i) =>
        i === sec ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'),
      );
      const a = navs[sec];
      if (a) {
        navI.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2}px)`;
      }
      navI.style.opacity = a ? 1 : 0;
    }
    if (P > 8.8) rects.unshift([0, L.h * (1 - 66 / H), (L.h * W) / H, L.h * 1.1]);
    return rects;
  }
  function floaters(dt) {
    for (const f of floats) {
      while (f.q.length && f.q[0][0] <= now) {
        const [, x, y, r] = f.q.shift();
        f.vx += x;
        f.vy += y;
        f.vr += r;
      }
      if (f.grab) {
        const nx = hand.x - f.grab[0],
          ny = hand.y - f.grab[1];
        f.vx = mix(f.vx, (nx - f.x) / dt, 0.4);
        f.vy = mix(f.vy, (ny - f.y) / dt, 0.4);
        f.x = nx;
        f.y = ny;
        f.r = cl(f.vx * 0.012, -14, 14);
        f.moved = 1;
      } else if (f.moved || f.vx || f.vy) {
        const n = Math.ceil(dt / 0.016),
          h = Math.min(dt / n, 0.02);
        for (let i = 0; i < n; i++) {
          f.vx += (-f.x * 70 - f.vx * 5.5) * h;
          f.vy += (-f.y * 70 - f.vy * 5.5) * h;
          f.vr += (-f.r * 90 - f.vr * 6) * h;
          f.x += f.vx * h;
          f.y += f.vy * h;
          f.r += f.vr * h;
        }
        f.moved = 1;
        if (
          Math.abs(f.x) + Math.abs(f.y) + Math.abs(f.r) + (Math.abs(f.vx) + Math.abs(f.vy)) * 0.02 <
          0.12
        ) {
          f.x = f.y = f.r = f.vx = f.vy = f.vr = 0;
          f.moved = 0;
          f.el.style.transform = '';
          continue;
        }
      } else continue;
      f.el.style.transform = `translate(${f.x.toFixed(1)}px,${f.y.toFixed(1)}px) rotate(${f.r.toFixed(1)}deg)`;
    }
  }

  // The film on the wall of points.
  const wallV = document.createElement('video');
  let wallOn = false;
  if (!flat) {
    Object.assign(wallV, { muted: true, playsInline: true, preload: 'none', src: filmUrl });
    wallV.setAttribute('aria-hidden', 'true');
    wallV.className = 'wallv';
    document.body.append(wallV);
  }
  const wall = P => {
    const on = (P > 4.6 && P < 6.95) || jump?.B === F.WALL;
    if (on !== wallOn) {
      wallOn = on;
      try {
        on ? ((wallV.currentTime = 0), wallV.play())?.catch(() => {}) : wallV.pause();
      } catch {
        /* no film */
      }
    }
    if (on && P > 5.1 && wallV.readyState >= 2) L.setFilm(wallV);
  };

  // The loop.
  let last = performance.now(),
    t0 = last,
    slow = 0,
    seen = 0,
    res = 1;
  const joinAt = W / H > 1.55 && W / H < 1.84 ? 4.33 : 2.42;
  function size() {
    W = innerWidth;
    H = innerHeight;
    tall = W / H < 1;
    root.classList.toggle('tall', tall);
    root.style.setProperty('--h', H + 'px');
    if (res < 0.75) L.quality(0.72);
    setKeys();
    for (const id in tops) {
      const s = $('#' + id),
        k = Object.values(tops),
        i = k.indexOf(tops[id]);
      s.style.top = vh(tops[id]) + 'px';
      s.style.height = (i < k.length - 1 ? vh(k[i + 1] - tops[id]) : H) + 'px';
    }
    $('#main').style.height = vh(END) + H + 'px';
    fit();
    name = layout(W / H);
    L.setName(sampleName(name, L.side, L.formCount));
    const u = H / VIEW,
      d = name.door;
    door.style.fontSize = d.em * u + 'px';
    const r = name.rows[1],
      hx = tall ? W / 2 - (name.W / 2) * u : W / 2 + (r.x + (ALI + 0.3) * r.em) * u,
      hy = tall ? H / 2 - (name.bottom - 0.85) * u : H / 2 - (r.y + 0.375 * r.em) * u;
    hint.style.left = hx + 'px';
    hint.style.top = hy + 'px';
    hint.style.maxWidth = tall
      ? name.W * u + 'px'
      : (d.x - 0.55 * d.em - (hx - W / 2) / u) * u + 'px';
    const l = lens(
      keys[5] && {
        pos: [0, 4, keys[5].z],
        fwd: [0, 0, -1],
        fov: keys[5].fov,
        sx: keys[5].sx,
        sy: keys[5].sy,
      },
      W / H,
    );
    $$('.steps li').forEach((li, i) => {
      const a = (i * 0.2 + 0.1) * 2 - 1,
        p = project(l, tall ? [0, 4 - a * 3.55, -300] : [a * 8.3, 4, -300]);
      if (tall) {
        li.style.top = (0.5 - p.y * 0.5) * H + 'px';
        li.style.left = '';
      } else {
        li.style.left = (p.x * 0.5 + 0.5) * W + 'px';
        li.style.top = '';
      }
    });
  }
  const fit = () => {
    const k = Math.min(devicePixelRatio || 1, small ? 2 : 1.5) * res;
    L.resize(W * k, H * k);
  };
  function frame(t) {
    requestAnimationFrame(frame);
    let dt = (t - last) / 1000;
    last = t;
    if (dt <= 0 || lost) return;
    dt = Math.min(dt, 0.6);
    now += dt;
    if (stageIs('intro')) {
      const el = (t - t0) / 1000,
        v = !vid.paused && vid.readyState >= 2 && !vid.error ? vid.currentTime : -1;
      if (!live) {
        if (v > 0) introT = v;
        if ((el > 1.2 && v <= 0.01) || el > introT + 2.6 || introT >= joinAt || vid.ended) {
          live = true;
          if (introT < 0.1) introT = 0;
          film.classList.add('gone');
        }
        if (!live && introT > 0.6 && seen > 1) return;
      } else introT += dt;
      seen++;
      if (introT >= LONG - 0.02 || el > 7.5) gate();
    } else V.T += dt;
    const P0 = V.P;
    if (jump) {
      jump.t += dt / jump.dur;
      const x = cl(jump.t);
      if (jump.long) {
        const k = 0.1;
        V.P =
          x < k
            ? jump.from - 0.03 * Math.sin(((x / k) * Math.PI) / 2)
            : mix(
                jump.from - 0.03,
                2,
                (() => {
                  const y = (x - k) / (1 - k),
                    a = Math.pow(y, 2.1),
                    b = Math.pow(1 - y, 2.5);
                  return a / (a + b);
                })(),
              );
        if (x > 0.72 && !stageIs('open')) toOpen(2);
      } else V.P = mix(jump.from, jump.to, io(x) * 0.6 + sm(x) * 0.4);
      if (x >= 1) {
        V.P = jump.to;
        jump = null;
      }
    } else if (stageIs('open')) {
      const to = pathAt(scrollY);
      if (Math.abs(to - V.P) > 1.7) {
        const y = scrollY;
        const near = [0, 2, 3, 5, 6, 7, 8, 9].reduce((a, b) =>
          Math.abs(b - to) < Math.abs(a - to) ? b : a,
        );
        jump = { from: V.P, to, t: 0, dur: 1.2, A: mixAt(V.P)[0], B: keys[near].form };
        scrollTo({ top: y, behavior: 'instant' });
      } else V.P += (to - V.P) * (1 - Math.exp(-dt * 6.5));
    }
    const P = V.P;
    V.vP = (P - P0) / dt;
    const zz = q => {
        const i = Math.min(8, Math.floor(Math.max(q, 0)));
        return mix(keys[i].z, keys[i + 1].z, q - i);
      },
      sp = Math.abs(zz(P) - zz(P0)) / dt;
    V.kick += (Math.min(48, sp * 0.62) - V.kick) * (1 - Math.exp(-dt * 9));
    V.roll += (cl(V.vP * -0.1, -0.22, 0.22) - V.roll) * (1 - Math.exp(-dt * 5));
    const n = Math.ceil(dt / 0.02);
    for (let i = 0; i < n; i++) {
      V.vPush += ((-V.push * 60 - V.vPush * 8) * dt) / n;
      V.push += (V.vPush * dt) / n;
    }
    snd.speed(cl(sp / 90));
    const hx = touch ? Math.sin(now * 0.35) * 0.5 : (hand.x / W) * 2 - 1,
      hy = touch ? Math.cos(now * 0.28) * 0.5 : 1 - (hand.y / H) * 2,
      e = 1 - Math.exp(-dt * 2.6),
      par = stageIs('intro') ? 0 : 1;
    V.mx += (hx * par * (hand.on || touch) - V.mx) * e;
    V.my += (hy * par * (hand.on || touch) - V.my) * e;
    let s;
    if (stageIs('intro')) {
      s = introState(introT);
      cam = lens(s.cam, W / H);
      focus = s.focus;
      V.T = s.T;
    } else {
      const kick = V.kick * (P > 8.6 && P < 9 ? 0.4 : 1),
        c = camAt(P, { kick, roll: V.roll }),
        pc = camAt(P - V.vP * 0.03, { kick, roll: V.roll }),
        g = c.g,
        [A, B, m] = mixAt(P),
        mp = mixAt(P - V.vP * 0.03)[2],
        q = cl((P - 7) * Q, 0, Q),
        up = sm(seg(P, 1.15, 1.8)) * (1 - sm(seg(P, 3.1, 4)));
      cam = lens(c, W / H);
      focus = g('focus');
      const form = P < 1 ? F.NAME : 0;
      pulse += dt * pulseV * (station >= 0 ? 0.4 : 1);
      if (pulse > 1.35) pulse = -0.05;
      const pi = Math.asin(cam.F[1]);
      s = {
        A,
        B,
        m,
        mp,
        T: V.T,
        cam: c,
        prev: pc,
        focus,
        ap: g('ap'),
        gain: g('gain') * (jump && !jump.long ? 0.75 : 1),
        fog: g('fog'),
        rays: g('rays'),
        rayC:
          P < 1
            ? [0.5 + V.mx * 0.22, 0.5 + V.my * 0.2]
            : [cam.L[2] * 0.5 + 0.5, cam.L[3] * 0.5 + 0.5],
        haze: g('haze') * (P > 3 ? 1 - (P - 3) : 1),
        horizon: 0.5 - Math.tan(pi) * cam.L[1] * 0.5,
        sun:
          sm(seg(P, 0.8, 1.4)) *
          (P > 4 ? 1 - sm(seg(P, 4, 4.5)) + sm(seg(P, 6.35, 6.9)) : 1) *
          (1 + 1.5 * up),
        sunX: up * (tall ? 42 : 150),
        sunY: mix(up * (tall ? 38 : 50), -5, sm(seg(P, 2.1, 2.8)) * (1 - sm(seg(P, 3.4, 4)))),
        spin: q * 2.1,
        pulse,
        station,
      };
    }
    const k = L.h / H;
    hand.vx = mix(hand.vx, 0, 1 - Math.exp(-dt * 9));
    hand.vy = mix(hand.vy, 0, 1 - Math.exp(-dt * 9));
    if (hand.px != null) {
      hand.vx = mix(hand.vx, (hand.x - hand.px) / dt, 0.5);
      hand.vy = mix(hand.vy, (hand.y - hand.py) / dt, 0.5);
    }
    hand.px = hand.x;
    hand.py = hand.y;
    const d = hand.down;
    if (
      d &&
      !d.drag &&
      !d.word &&
      !stageIs('intro') &&
      !jump &&
      performance.now() - d.t > 230 &&
      (d.ball || Math.hypot(d.lx - d.x, d.ly - d.y) < 14)
    )
      d.ball = true;
    hand.hold += ((d?.ball ? 1 : 0) - hand.hold) * (1 - Math.exp(-dt * (d?.ball ? 5 : 30)));
    hand.ball = d?.ball || hand.thrown ? at3(hand.x, hand.y) : hand.ball;
    hand.lit += (((hand.on && !touch) || d ? 1 : 0) - hand.lit) * e;
    waves.forEach(w => {
      w.age += dt;
    });
    while (waves.length && waves.at(-1).age > 3) waves.pop();
    const ptr = [(hand.x - W / 2) * k, (H / 2 - hand.y) * k];
    L.step(s, dt, {
      unit: (focus / 15) * reach(),
      ptr: [...ptr, 0, stageIs('intro') || d?.ball ? 0 : hand.lit],
      pv: [hand.vx * k, -hand.vy * k],
      waves,
      ball: hand.ball,
      pull: d?.ball ? hand.hold : 0,
      throw: hand.thrown || [0, 0, 0],
    });
    hand.thrown = null;
    s.shocks = [
      ...(s.shocks || []),
      ...waves
        .filter(w => w.age < 1.1)
        .map(w => [w.sx, w.sy, w.age * 1.15, w.power * 0.8 * (1 - w.age / 1.1)]),
    ];
    s.ptr = [...ptr, hand.lit * 0.55 + hand.hold * 0.8, 0];
    s.rects = text(stageIs('intro') ? 0 : P);
    wall(P);
    L.render(s);
    floaters(dt);
    if (dt < 0.1 && !stageIs('intro')) {
      slow = slow * 0.96 + dt * 0.04;
      if (++seen > 120) {
        seen = 0;
        if (slow > 0.021 && res > 0.6) {
          res *= 0.82;
          if (res < 0.75) L.quality(0.72);
          fit();
          L.render(s);
        }
      }
    }
  }
  // A phone turned on its side has no room for the flight, so the page starts again there without it, at the same section.
  const startOver = () => {
    const here = Object.keys(stops).filter(id =>
      flat ? $('#' + id).getBoundingClientRect().top < H / 2 : V.P > stops[id] - 0.5,
    );
    if (stageIs('open')) window.location.hash = here.length > 1 ? here.pop() : 'arrival';
    window.location.reload();
  };
  let rs;
  addEventListener('resize', () => {
    // The bars of a phone's browser come and go: that is no new size.
    if (innerWidth === W && touch && Math.abs(innerHeight - H) < 170) return;
    clearTimeout(rs);
    rs = setTimeout(() => {
      if (!calm && roomy() !== wasRoomy) return startOver();
      if (flat) {
        W = innerWidth;
        H = innerHeight;
        root.classList.toggle('tall', W / H < 1);
        return;
      }
      const at = scrollY / H;
      if (innerWidth / innerHeight < 1 !== tall) {
        L.free();
        tall = !tall;
        L = makeLight() || L;
      }
      size();
      jump = null;
      if (stageIs('open')) scrollTo({ top: at * H, behavior: 'instant' });
    }, 120);
  });
  history.scrollRestoration = 'manual';
  document.addEventListener('visibilitychange', () => snd.pause(document.hidden));
  // A phone may drop the drawing surface while the page is in the background: build it again.
  $('#light').addEventListener('webglcontextlost', e => {
    e.preventDefault();
    lost = true;
  });
  $('#light').addEventListener('webglcontextrestored', () => {
    const next = makeLight();
    if (next) {
      L = next;
      size();
      lost = false;
    }
  });
  // #skills, #projects, #experience and #contact open the site at that place, #open skips the intro.
  const place = window.location.hash.slice(1);
  if (flat) {
    film.classList.add('gone');
    if (place === 'open') toOpen(0);
    else if (place in stops && place !== 'start') {
      toOpen(0);
      goTo(place);
      // The fonts change the height of what is above it.
      document.fonts.ready.then(() => goTo(place));
    } else setTimeout(gate, 700);
  } else {
    size();
    if (place === 'open' || (place in stops && place !== 'start')) {
      const p = stops[place] ?? 2;
      film.classList.add('gone');
      live = true;
      V.P = p;
      toOpen(p);
    } else {
      scrollTo(0, 0);
      try {
        vid.play()?.catch(() => {});
      } catch {
        /* the live scene takes over */
      }
      setTimeout(() => {
        if (stageIs('intro')) gate();
      }, 9000);
    }
    requestAnimationFrame(t => {
      last = t0 = t;
      requestAnimationFrame(frame);
    });
  }
}
