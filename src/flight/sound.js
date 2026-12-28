// Quiet sound made on the spot: a low hum that follows the speed, a boom for a wave, a rush for a flight.
export function createSound() {
  let c,
    out,
    hum,
    low,
    air,
    airG,
    on = true;
  const T = () => c.currentTime;
  const safe =
    f =>
    (...a) => {
      try {
        return f(...a);
      } catch {
        /* no audio here */
      }
    };
  const start = safe(() => {
    if (c) {
      c.resume?.();
      return;
    }
    c = new (window.AudioContext || window.webkitAudioContext)();
    out = c.createGain();
    out.gain.value = on ? 0.16 : 0;
    out.connect(c.destination);
    low = c.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 160;
    low.Q.value = 4;
    hum = c.createGain();
    hum.gain.value = 0.0;
    low.connect(hum).connect(out);
    for (const f of [55, 55.4, 82.6]) {
      const o = c.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(low);
      o.start();
    }
    const b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const n = c.createBufferSource();
    n.buffer = b;
    n.loop = true;
    air = c.createBiquadFilter();
    air.type = 'bandpass';
    air.Q.value = 0.7;
    airG = c.createGain();
    airG.gain.value = 0;
    n.connect(air).connect(airG).connect(out);
    n.start();
    hum.gain.linearRampToValueAtTime(0.3, T() + 1.5);
  });
  return {
    start,
    get ready() {
      return !!c;
    },
    get on() {
      return on;
    },
    toggle: safe(() => {
      on = !on;
      if (c) out.gain.setTargetAtTime(on ? 0.16 : 0, T(), 0.06);
      return on;
    }),
    pause: safe(hidden => {
      if (c) hidden ? c.suspend() : c.resume();
    }),
    speed: safe(v => {
      if (!c) return;
      low.frequency.setTargetAtTime(150 + v * 900, T(), 0.12);
      air.frequency.setTargetAtTime(240 + v * 2200, T(), 0.1);
      airG.gain.setTargetAtTime(Math.min(0.55, v * 0.7), T(), 0.1);
    }),
    boom: safe((k = 1) => {
      if (!c) return;
      const o = c.createOscillator(),
        g = c.createGain(),
        t = T();
      o.frequency.setValueAtTime(170, t);
      o.frequency.exponentialRampToValueAtTime(32, t + 0.55);
      g.gain.setValueAtTime(0.9 * k, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + 1.2);
      airG.gain.cancelScheduledValues(t);
      airG.gain.setValueAtTime(0.5 * k, t);
      airG.gain.setTargetAtTime(0, t + 0.03, 0.25);
    }),
  };
}
