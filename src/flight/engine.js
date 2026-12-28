// A small WebGL2 engine: simulate the points, draw them as streaks of energy, bloom, then turn energy into green.
import { FORMS, F, SUN, SUN_R } from './forms';
const VS = `#version 300 es
out vec2 uv; void main(){ uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv*2. - 1., 0, 1); }`;
const CAM = `uniform vec3 cP, cR, cU, cF; uniform vec4 cL; uniform vec2 uRes;
vec3 view(vec3 p){ vec3 r = p - cP; return vec3(dot(r, cR), dot(r, cU), dot(r, cF)); }
vec4 clip(vec3 v){ return vec4(cL.xy*v.xy + cL.zw*v.z, v.z*1.000286 - .20003, v.z); }`;
const BAKE_FS = `#version 300 es
${FORMS}
layout(location = 0) out vec4 oA; layout(location = 1) out vec4 oB; void main(){ ivec2 t = ivec2(gl_FragCoord.xy); vec3 p, pp; float e, s; home(uint(t.y*uW + t.x), p, pp, e, s); oA = vec4(p - uCam, e); oB = vec4(pp - uCam, s); }`;
const POINT_VS = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; uniform int uW; uniform vec3 uCam; uniform sampler2D uPA, uPB;
${CAM}
uniform vec3 pP, pR, pU, pF; uniform vec4 pL; uniform sampler2D uOff, uVel; uniform float uShut, uFocal, uFocus, uAp, uGain, uSizeK, uFog, uMaxR; uniform vec4 uPtr;
out vec2 q; flat out vec3 k;
void main(){
  ivec2 tc = ivec2(gl_InstanceID % uW, gl_InstanceID/uW); vec4 A = texelFetch(uPA, tc, 0), B = texelFetch(uPB, tc, 0); vec3 p = A.xyz + uCam, pp = B.xyz + uCam; float e = A.w, s = B.w; vec4 o = texelFetch(uOff, tc, 0); vec3 vel = texelFetch(uVel, tc, 0).xyz; p += o.xyz; pp += o.xyz - vel*uShut;
  vec3 v = view(p); gl_Position = vec4(2, 2, 2, 1); q = vec2(0); k = vec3(0); if (v.z < .25) return;
  vec3 r = pp - pP, w = vec3(dot(r, pR), dot(r, pU), dot(r, pF)); vec2 a = cL.xy*v.xy/v.z + cL.zw, b = w.z > .25 ? pL.xy*w.xy/w.z + pL.zw : a;
  vec2 hr = uRes*.5; vec2 d = (a - b)*hr; float len = length(d); if (len > uRes.y*.32) { d *= uRes.y*.32/len; len = uRes.y*.32; }
  float rp = s*uSizeK*uFocal/v.z, co = uAp*abs(v.z - uFocus)/v.z*uFocal*.01, R = clamp(sqrt(rp*rp + co*co), .8, uMaxR), base = max(rp, .001);
  float en = e*uGain*min(1., base/.8)*mix(1., min(1., base*base/(R*R))*2.2 , step(1.25, R/max(base, .8))); en *= (R*2.)/(R*2. + len*.45); en *= exp(-v.z*uFog)*smoothstep(.25, 1.6, v.z)*(1. + 1.3*o.w);
  vec2 px = a*hr; vec2 pd = px - uPtr.xy; en *= 1. + uPtr.z*exp(-dot(pd, pd)/(uRes.y*uRes.y*.012));
  float ar = len*R*2.*(810000./(uRes.y*uRes.y)), kp = max(ar/1400., 1.); if (fract(float(gl_InstanceID)*.6180339) > 1./kp) return; en *= pow(kp, .75);
  if (en < .004 || any(greaterThan(abs(a) - (R + len)/hr, vec2(1.)))) return;
  vec2 u = len > .01 ? d/len : vec2(1, 0), n = vec2(-u.y, u.x); vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1))*2. - 1.; float pad = R*1.25; vec2 l = vec2(c.x*(len*.5 + pad), c.y*pad); vec2 xy = px - d*.5 + u*l.x + n*l.y; q = l/R; k = vec3(len*.5/R, en, smoothstep(3., 9., R)); vec4 cc = clip(v); gl_Position = vec4(xy/hr, cc.z/cc.w, 1);
}`;
const POINT_FS = `#version 300 es
precision highp float; in vec2 q; flat in vec3 k; out vec4 o;
void main(){ float d = length(vec2(max(abs(q.x) - k.x, 0.), q.y)); float dot_ = smoothstep(1.2, .35, d), disc = smoothstep(1.02, .9, d)*(.55 + .6*smoothstep(.55, .95, d)); o = vec4(k.y*mix(dot_, disc, k.z), 0, 0, 0); }`;
const SIM_FS = `#version 300 es
${FORMS}
${CAM}
uniform sampler2D uOff, uVel, uPA; uniform float uDt, uUnit, uFocal; uniform vec4 uWave[4], uWr[4], uPtr, uBall; uniform vec3 uThrow; uniform vec2 uPv;
layout(location = 0) out vec4 oO; layout(location = 1) out vec4 oV;
vec3 curl(vec3 p){ return vec3(sin(p.y*1.3 + p.z) + cos(p.z*.7 - uT), sin(p.z*1.2 + p.x + uT*.7) + cos(p.x*.8), sin(p.x*1.1 + p.y) + cos(p.y*.9 + uT*.5)); }
void main(){
  ivec2 tc = ivec2(gl_FragCoord.xy); uint id = uint(tc.y*uW + tc.x); vec4 O = texelFetch(uOff, tc, 0), V = texelFetch(uVel, tc, 0); vec3 h = texelFetch(uPA, tc, 0).xyz + uCam; vec4 g = rnd(id, 29u);
  vec3 p = h + O.xyz, v = V.xyz; float heat = O.w; vec3 vw = view(p); float S = uUnit;
  for (int i = 0; i < 4; i++) { vec4 w = uWave[i]; if (w.w <= 0.) continue; vec3 d = p - w.xyz; float r = length(d); if (r >= uWr[i].x && r < uWr[i].y) { float f = w.w*exp(-r/(S*9.)); vec3 n = d/max(r, .001); vec3 tg = cross(cF, n); v += S*f*(n*(7. + 12.*g.x) + tg*(8. + 9.*g.y) - cF*(2. + 13.*g.z*g.z) + (g.wxy - .5)*8.); heat = max(heat, min(1., f*1.8)); } }
  if (vw.z > .5) { vec2 px = (cL.xy*vw.xy/vw.z + cL.zw)*uRes*.5, d = px - uPtr.xy; float f = exp(-dot(d, d)/(uRes.y*uRes.y*.0085))*uPtr.w; float k = vw.z/uFocal; vec3 m = (cR*uPv.x + cU*uPv.y)*k; vec3 sw = (cR*-d.y + cU*d.x)*k*sign(uPv.x*d.y*-1. + uPv.y*d.x)*min(length(uPv)*.004, 3.); v += (m*3.4 + sw*2.2)*f*uDt; heat = max(heat, f*min(length(uPv)*.0005, .55));
    if (uBall.w > 0.) { vec3 b = uBall.xyz - p; float r = length(b), w = smoothstep(S*7.*uBall.w, S*1.5*uBall.w, r); vec3 tgt = normalize(g.xyz - .5 + 1e-3)*S*(.25 + .55*g.w); v += w*uDt*((b + tgt)*46. - v*7. + cross(cF, b)*14.); heat = max(heat, w); } }
  if (dot(uThrow, uThrow) > 0.) { float w = smoothstep(S*2.4, S*.9, distance(p, uBall.xyz)); v += uThrow*w*(.7 + .6*g.x); heat = max(heat, w); }
  float c2 = heat*heat; v += curl(p/S*.8 + g.x)*S*7.*c2*uDt; v += (-O.xyz*mix(26. + 14.*g.w, .5, smoothstep(.02, .42, heat)) - v*mix(6.4, 2.5, smoothstep(0., .4, heat)))*uDt; O.xyz += v*uDt; heat *= exp(-uDt/(.55 + .5*g.y)); if (float(id) >= uForm) heat *= .9;
  oO = vec4(clamp(O.xyz, -900., 900.), heat); oV = vec4(v, 0);
}`;
const LAND_VS = `#version 300 es
${FORMS}
${CAM}
uniform float uSink; out float dn; out float ey; void main(){ float r = float(gl_InstanceID)/uRows, z = rowZ(r), x = (float(gl_VertexID/2)/150.*2. - 1.)*rowW(z)*1.02; float y = (gl_VertexID & 1) == 0 ? land(vec2(x, z)) - uSink : -60.; dn = float(gl_VertexID & 1); vec3 v = view(vec3(x, y, z - .12 - r*.3)); ey = exp(-max(v.z, 0.)*.011); gl_Position = clip(v); }`;
const LINE_VS = `#version 300 es
${FORMS}
${CAM}
uniform float uSink; out float en; void main(){ float r = float(gl_InstanceID)/uRows, z = rowZ(r), x = (float(gl_VertexID)/360.*2. - 1.)*rowW(z); float y = land(vec2(x, z)) - uSink; vec3 v = view(vec3(x, y, z)); float tick = mod(x + r*63. - uT*8., 58.) - 5.; en = (.42 + 1.5*exp(-tick*tick*.12))*exp(-max(v.z, 0.)*.012)*smoothstep(3., 14., v.z); gl_Position = clip(v); }`;
const SUN_VS = `#version 300 es
precision highp float; ${CAM} uniform vec4 uSun; out vec2 q; out float ex; void main(){ vec2 c = vec2(float(gl_VertexID & 1), float(gl_VertexID >> 1))*2. - 1.; q = c*1.03; vec3 v = view(uSun.xyz); ex = v.z/(uSun.w*cL.y*uRes.y*.5); v.xy += q*uSun.w; gl_Position = v.z < .5 ? vec4(2, 2, 2, 1) : clip(v); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uPx;`;
const DOWN = `${HEAD} uniform float uFirst; void main(){ vec4 s = vec4(0); for (int i = 0; i < 4; i++) { vec2 d = vec2(i & 1, i >> 1)*2. - 1.; s += texture(uTex, uv + d*uPx*.75); } s *= .25; if (uFirst > .5) s = vec4(min(s.r, 3.) + s.g*.8, 0, 0, 0); o = s; }`;
const UP = `${HEAD} void main(){ vec4 s = texture(uTex, uv)*4.; for (int i = 0; i < 4; i++) { vec2 d = vec2(i & 1, i >> 1)*2. - 1.; s += texture(uTex, uv + d*uPx) ; s += texture(uTex, uv + (i < 2 ? vec2(d.x*1.4, 0) : vec2(0, i == 2 ? 1.4 : -1.4))*uPx)*2.; } o = s/16.; }`;
const RAYS = `${HEAD} uniform vec2 uC; void main(){ vec2 d = (uC - uv)*.62/22.; float s = 0., w = 1.; vec2 p = uv + d*fract(sin(dot(gl_FragCoord.xy, vec2(12.98, 78.2)))*43758.5); for (int i = 0; i < 22; i++) { s += texture(uTex, p).r*w; p += d; w *= .925; } o = vec4(s/11., 0, 0, 0); }`;
const FINAL = `${HEAD} uniform sampler2D uBloom, uRay; uniform float uBl, uRy, uT, uExp, uAsp, uHaze, uFade; uniform vec4 uShock[3], uRect[4]; uniform float uClear; uniform vec2 uRes, uHor;
vec3 ramp(float x){ vec3 c = mix(vec3(0), vec3(.003, .055, .026), smoothstep(0., .13, x)); c = mix(c, vec3(.008, .34, .15), smoothstep(.08, .42, x)); c = mix(c, vec3(.07, .9, .4), smoothstep(.32, .74, x)); return mix(c, vec3(.88, 1., .92), smoothstep(.84, 1.02, x)*.95); }
void main(){ vec2 u = uv; float ring = 0.; for (int i = 0; i < 3; i++) { vec4 s = uShock[i]; if (s.w <= 0.) continue; vec2 d = (uv - s.xy)*vec2(uAsp, 1); float r = length(d), w = .03 + s.z*.09, x = (r - s.z)/w, g = exp(-x*x); u -= normalize(d + 1e-5)/vec2(uAsp, 1)*g*s.w*.11*sign(-x + .2); ring += g*s.w; }
  vec4 E = texture(uTex, u); float b = texture(uBloom, u).r, ry = texture(uRay, u).r; float m = 0.; vec2 f = gl_FragCoord.xy; for (int i = 0; i < 4; i++) { vec4 r = uRect[i]; if (r.z <= r.x) continue; vec2 c = (r.xy + r.zw)*.5, h = (r.zw - r.xy)*.5, q = abs(f - c) - h; float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.); m = max(m, smoothstep(uRes.y*.085, -uRes.y*.03, d)); }
  float e = E.r*.95 + b*uBl + ry*uRy + ring*(.05 + b*1.4 + E.r*1.6); float ho = (uv.y - uHor.x); e += uHaze*(.16*exp(-ho*ho*70.) + .07*exp(-abs(ho)*4.)*smoothstep(-.12, .04, ho)); e *= 1. - uClear*m; vec2 vg = uv - .5; e *= 1. - dot(vg, vg)*.55;
  float a_ = e*uExp*1.75, x = a_/(1. + a_); vec3 col = ramp(x); float disc = clamp(E.g, 0., 1.); float ink = 1. - exp(-E.r*(1. - uClear*m)*1.5 - ring*.5); col = mix(col, mix(vec3(.12, .91, .43), vec3(0., .19, .085), ink*.62), disc);
  float n = fract(sin(dot(f + fract(uT)*61., vec2(12.9898, 78.233)))*43758.5453) - .5; o = vec4(max(col + n*(.008 + .012*x)*vec3(.6, 1., .7), 0.)*uFade, 1); }`;

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  norm = a => {
    const l = Math.hypot(...a) || 1;
    return a.map(x => x / l);
  };
export const lens = (c, asp) => {
  const f = norm(c.fwd),
    r0 = norm(cross(f, [0, 1, 0])),
    u0 = cross(r0, f),
    cs = Math.cos(c.roll || 0),
    sn = Math.sin(c.roll || 0);
  const R = r0.map((x, i) => x * cs + u0[i] * sn),
    U = u0.map((x, i) => x * cs - r0[i] * sn),
    fy = 1 / Math.tan((c.fov * Math.PI) / 360);
  return { P: c.pos, R, U, F: f, L: [fy / asp, fy, c.sx || 0, c.sy || 0] };
};
export const project = (l, p) => {
  const r = sub(p, l.P),
    z = dot(r, l.F);
  return { x: (l.L[0] * dot(r, l.R)) / z + l.L[2], y: (l.L[1] * dot(r, l.U)) / z + l.L[3], z };
};
export const unproject = (l, x, y, d) => {
  const a = ((x - l.L[2]) / l.L[0]) * d,
    b = ((y - l.L[3]) / l.L[1]) * d;
  return l.P.map((v, i) => v + l.R[i] * a + l.U[i] * b + l.F[i] * d);
};

export function createLight(canvas, { side = 256, preserve = false, phone = false } = {}) {
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    alpha: false,
    depth: false,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: preserve,
  });
  if (!gl) return null;
  if (!gl.getExtension('EXT_color_buffer_float') && !gl.getExtension('EXT_color_buffer_half_float'))
    return null;
  const N = side * side,
    form = Math.floor(N * 0.885);
  let W = 0,
    H = 0,
    asp = 1,
    big,
    chain = [],
    ray,
    draw = N;
  const sh = (t, src) => {
    const s = gl.createShader(t);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = (v, f) => {
    const p = gl.createProgram(),
      a = sh(gl.VERTEX_SHADER, v),
      b = sh(gl.FRAGMENT_SHADER, f);
    gl.attachShader(p, a);
    gl.attachShader(p, b);
    gl.linkProgram(p);
    return { p, a, b, u: null };
  };
  const P = {
    bake: prog(VS, BAKE_FS),
    pts: prog(POINT_VS, POINT_FS),
    sim: prog(VS, SIM_FS),
    land: prog(
      LAND_VS,
      `#version 300 es\nprecision highp float; in float dn; in float ey; out vec4 o; void main(){ o = vec4(.13*ey*exp(-dn*22.), 0, 0, 0); }`,
    ),
    line: prog(
      LINE_VS,
      `#version 300 es\nprecision highp float; in float en; uniform float uK; out vec4 o; void main(){ o = vec4(en*uK, 0, 0, 0); }`,
    ),
    sun: prog(
      SUN_VS,
      `#version 300 es\nprecision highp float; in vec2 q; in float ex; out vec4 o; void main(){ float d = length(q); o = vec4(0, smoothstep(1., 1. - max(ex*1.6, .004), d), 0, 0); }`,
    ),
    down: prog(VS, DOWN),
    up: prog(VS, UP),
    rays: prog(VS, RAYS),
    fin: prog(VS, FINAL),
  };
  let bad = false;
  for (const [n, q] of Object.entries(P)) {
    if (!gl.getProgramParameter(q.p, gl.LINK_STATUS)) {
      console.error(
        'shader ' +
          n +
          ': ' +
          [gl.getShaderInfoLog(q.a), gl.getShaderInfoLog(q.b), gl.getProgramInfoLog(q.p)]
            .join(' ')
            .slice(0, 600),
      );
      bad = true;
      continue;
    }
    q.u = {};
    const c = gl.getProgramParameter(q.p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < c; i++) {
      const a = gl.getActiveUniform(q.p, i),
        nm = a.name.replace('[0]', '');
      q.u[nm] = [gl.getUniformLocation(q.p, a.name), a.type];
    }
  }
  if (bad) return null;
  const set = (q, vals) => {
    for (const k in vals) {
      const u = q.u[k];
      if (!u) continue;
      const [l, t] = u,
        v = vals[k];
      if (t === gl.FLOAT) gl.uniform1f(l, v);
      else if (t === gl.INT || t === gl.SAMPLER_2D) gl.uniform1i(l, v);
      else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
      else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
      else gl.uniform4fv(l, v);
    }
  };
  const tex = (w, h, i, f, t, d = null, lin = false) => {
    const x = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, x);
    gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, d);
    const m = lin ? gl.LINEAR : gl.NEAREST;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, m);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, m);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return x;
  };
  const half = (w, h, lin) => tex(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT, null, lin);
  const fbo = (texs, w, h, depth) => {
    const f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    texs.forEach((t, i) =>
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0),
    );
    gl.drawBuffers(texs.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    let rb;
    if (depth) {
      rb = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, rb);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
    }
    gl.viewport(0, 0, w, h);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) bad = true;
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { f, t: texs, w, h, rb };
  };
  const kill = b => {
    if (!b) return;
    b.t.forEach(t => gl.deleteTexture(t));
    gl.deleteFramebuffer(b.f);
    b.rb && gl.deleteRenderbuffer(b.rb);
  };
  let sim = [0, 1].map(() => fbo([half(side, side), half(side, side)], side, side));
  const vao = gl.createVertexArray();
  const fl = gl.getExtension('EXT_color_buffer_float')
      ? () => tex(side, side, gl.RGBA32F, gl.RGBA, gl.FLOAT)
      : () => half(side, side),
    spot = fbo([fl(), fl()], side, side);
  if (bad) return null;
  let baked = null;
  let nameT = tex(side, side, gl.RGBA32F, gl.RGBA, gl.FLOAT, new Float32Array(N * 4)),
    nameInfo = { r: 0.015, w: 8, door: [0, 0] };
  const filmT = tex(2, 2, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(16), true);
  let filmOn = 0;
  const bind = (i, t) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
    },
    to = b => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, b ? b.f : null);
      gl.viewport(0, 0, b ? b.w : W, b ? b.h : H);
    };
  const world = s => ({
    uTex: 0,
    uA: s.A,
    uB: s.B,
    uM: s.m,
    uMp: s.mp,
    uT: s.T,
    uW: side,
    uForm: form,
    uNameR: nameInfo.r,
    uNameW: nameInfo.w,
    uDoor: nameInfo.door,
    uPhone: phone ? 1 : 0,
    uSpin: s.spin || 0,
    uPhi: phone ? -Math.PI / 2 : 2.95,
    uPulse: s.pulse ?? -1,
    uFocusS: s.station ?? -1,
    uWallW: phone ? 5 : 13,
    uGrid: phone ? [180, 101] : [320, 180],
    uFilmOn: filmOn,
    uHelR: phone ? 1.35 : 3.1,
    uRows: phone ? 58 : 84,
    uLandW: phone ? 0.56 : 1.25,
    uGather: s.gather || 0,
    uCam: s.cam.pos,
    uName: 0,
    uFilm: 1,
  });
  const eye = l => ({ cP: l.P, cR: l.R, cU: l.U, cF: l.F, cL: l.L, uRes: [W, H] });
  const bake = s => {
    if (baked === s) return;
    baked = s;
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(vao);
    bind(0, nameT);
    bind(1, filmT);
    gl.useProgram(P.bake.p);
    set(P.bake, world(s));
    to(spot);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const spots = () => {
    bind(4, spot.t[0]);
    bind(5, spot.t[1]);
  };
  return {
    gl,
    N,
    get asp() {
      return asp;
    },
    get h() {
      return H;
    },
    free() {
      [big, ...chain, ray, ...sim, spot].forEach(kill);
      big = ray = null;
      chain = [];
    },
    quality(k) {
      draw = Math.floor(N * k);
    },
    resize(w, h) {
      W = canvas.width = Math.max(2, Math.round(w));
      H = canvas.height = Math.max(2, Math.round(h));
      asp = W / H;
      kill(big);
      chain.forEach(kill);
      kill(ray);
      big = fbo([half(W, H, true)], W, H, true);
      chain = [];
      let a = W,
        b = H;
      for (let i = 0; i < 6; i++) {
        a = Math.max(2, a >> 1);
        b = Math.max(2, b >> 1);
        chain.push(fbo([half(a, b, true)], a, b));
      }
      ray = fbo([half(chain[1].w, chain[1].h, true)], chain[1].w, chain[1].h);
    },
    setName(n) {
      bind(0, nameT);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, side, side, 0, gl.RGBA, gl.FLOAT, n.data);
      nameInfo = n;
    },
    formCount: form,
    side,
    setFilm(v) {
      try {
        bind(1, filmT);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v);
        filmOn = 1;
      } catch {
        filmOn = 0;
      }
    },
    // Push the points around. Waves, pointer, ball and throw are all in world units.
    step(s, dt, f) {
      bake(s);
      spots();
      const l = lens(s.cam, asp),
        q = P.sim;
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.bindVertexArray(vao);
      const n = Math.min(10, Math.max(1, Math.ceil(dt / 0.034))),
        h = Math.min(dt / n, 0.05);
      gl.useProgram(q.p);
      set(q, {
        ...world(s),
        ...eye(l),
        uFocal: (l.L[1] * H) / 2,
        uOff: 2,
        uVel: 3,
        uPA: 4,
        uDt: h,
        uUnit: f.unit,
        uPtr: f.ptr,
        uPv: f.pv,
      });
      bind(0, nameT);
      bind(1, filmT);
      for (let i = 0; i < n; i++) {
        const w = [],
          r = [];
        for (let k = 0; k < 4; k++) {
          const a = f.waves[k];
          if (a) {
            const t1 = a.age - dt + h * (i + 1),
              t0 = t1 - h,
              R = t => (t <= 0 ? 0 : a.speed * t * (1 + 0.5 * t));
            w.push(...a.at, a.power);
            r.push(t0 <= 0.0001 ? -1 : R(t0), R(t1), 0, 0);
          } else {
            w.push(0, 0, 0, 0);
            r.push(0, 0, 0, 0);
          }
        }
        set(q, { uWave: w, uWr: r, uBall: [...f.ball, f.pull], uThrow: i ? [0, 0, 0] : f.throw });
        bind(2, sim[0].t[0]);
        bind(3, sim[0].t[1]);
        to(sim[1]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        sim.reverse();
      }
    },
    render(s) {
      bake(s);
      spots();
      const l = lens(s.cam, asp),
        p = lens(s.prev || s.cam, asp);
      gl.bindVertexArray(vao);
      to(big);
      gl.clearColor(0, 0, 0, 0);
      gl.depthMask(true);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.disable(gl.BLEND);
      bind(0, nameT);
      bind(1, filmT);
      const w = world(s);
      const la = s.A === F.LAND ? (s.B === F.LAND ? 1 : 1 - s.m) : s.B === F.LAND ? s.m : 0;
      if (la > 0.35) {
        gl.useProgram(P.land.p);
        set(P.land, { ...w, ...eye(l), uSink: Math.max(0, 1 - la) * 26 });
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 302, phone ? 58 : 84);
        gl.depthMask(false);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.useProgram(P.line.p);
        set(P.line, {
          ...w,
          ...eye(l),
          uSink: Math.max(0, 1 - la) * 26,
          uK: Math.max(0, la - 0.4) / 0.6,
        });
        gl.drawArraysInstanced(gl.LINE_STRIP, 0, 361, phone ? 58 : 84);
      }
      gl.depthMask(false);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      if (s.sun) {
        gl.useProgram(P.sun.p);
        set(P.sun, {
          ...eye(l),
          uSun: [SUN[0] + (s.sunX || 0), SUN[1] + (s.sunY || 0), SUN[2], SUN_R * s.sun],
        });
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      gl.useProgram(P.pts.p);
      bind(2, sim[0].t[0]);
      bind(3, sim[0].t[1]);
      set(P.pts, {
        ...w,
        ...eye(l),
        pP: p.P,
        pR: p.R,
        pU: p.U,
        pF: p.F,
        pL: p.L,
        uOff: 2,
        uVel: 3,
        uPA: 4,
        uPB: 5,
        uShut: s.shut ?? 0.02,
        uFocal: (l.L[1] * H) / 2,
        uFocus: s.focus,
        uAp: s.ap ?? 1,
        uGain: (s.gain ?? 1) * Math.pow(N / draw, 0.7),
        uSizeK: 1,
        uFog: s.fog ?? 0.012,
        uMaxR: H * 0.026,
        uPtr: s.ptr || [0, 0, 0, 0],
      });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, draw);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      const full = () => gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.useProgram(P.down.p);
      let src = big;
      chain.forEach((c, i) => {
        to(c);
        bind(0, src.t[0]);
        set(P.down, { uTex: 0, uPx: [1 / src.w, 1 / src.h], uFirst: i ? 0 : 1 });
        full();
        src = c;
      });
      gl.useProgram(P.rays.p);
      to(ray);
      bind(0, chain[2].t[0]);
      set(P.rays, { uTex: 0, uC: s.rayC || [0.5, 0.5] });
      full();
      gl.useProgram(P.up.p);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = 5; i > 0; i--) {
        to(chain[i - 1]);
        bind(0, chain[i].t[0]);
        set(P.up, { uTex: 0, uPx: [1 / chain[i].w, 1 / chain[i].h] });
        full();
      }
      gl.disable(gl.BLEND);
      gl.useProgram(P.fin.p);
      to(null);
      bind(0, big.t[0]);
      bind(1, chain[0].t[0]);
      bind(2, ray.t[0]);
      const pad = (a, n) => {
        const r = (a || []).flat().slice(0, n * 4);
        while (r.length < n * 4) r.push(0);
        return r;
      };
      set(P.fin, {
        uTex: 0,
        uBloom: 1,
        uRay: 2,
        uBl: s.bloom ?? 0.11,
        uRy: s.rays ?? 0.3,
        uT: s.T,
        uExp: s.exp ?? 1.5,
        uAsp: asp,
        uHaze: s.haze || 0,
        uHor: [s.horizon ?? 0.4, 0],
        uFade: s.fade ?? 1,
        uShock: pad(s.shocks, 3),
        uRect: pad(s.rects, 4),
        uClear: s.clear ?? 0.85,
        uRes: [W, H],
      });
      full();
    },
  };
}
