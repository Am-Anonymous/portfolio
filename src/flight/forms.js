import { experience } from '../data/profile';

// Everything the light can become. Each form gives a point its place, its energy and its size.
export const F = {
  NAME: 0,
  TUNNEL: 1,
  LAND: 2,
  SHIELD: 3,
  BOT: 4,
  WALL: 5,
  SPIRAL: 6,
  SUN: 7,
  SEED: 8,
  FIELD: 9,
};

// One planet on the spiral for every entry of the experience list.
export const PLANETS = experience.length;
export const SUN = [0, 4, -520],
  SUN_R = 9;
export const FORMS = `
precision highp float; precision highp int; precision highp sampler2D;
uniform int uA, uB, uW; uniform float uM, uMp, uT, uForm, uNameR, uNameW, uPhone, uSpin, uPhi, uPulse, uFocusS, uWallW, uFilmOn, uHelR, uRows, uLandW, uGather;
uniform vec2 uDoor, uGrid; uniform vec3 uCam; uniform sampler2D uName, uFilm;
#define TAU 6.2831853
uvec4 pcg(uvec4 v){ v = v*1664525u + 1013904223u; v.x += v.y*v.w; v.y += v.z*v.x; v.z += v.x*v.y; v.w += v.y*v.z; v ^= v >> 16u; v.x += v.y*v.w; v.y += v.z*v.x; v.z += v.x*v.y; v.w += v.y*v.z; return v; }
vec4 rnd(uint i, uint k){ return min(vec4(pcg(uvec4(i, k, i*7u + k*77u, 13u)))*(1./4294967296.), vec4(.99999)); }
float h21(vec2 p){ ivec2 q = ivec2(p) + 32768; return float(pcg(uvec4(uint(q.x), uint(q.y), 7u, 9u)).x)/4294967296.; }
float vn(vec2 p){ vec2 i = floor(p), f = p - i; f.y = f.y*f.y*(3. - 2.*f.y); return mix(mix(h21(i), h21(i + vec2(1,0)), f.x), mix(h21(i + vec2(0,1)), h21(i + 1.), f.x), f.y); }
float land(vec2 q){
  float v = vn(q*vec2(.075,.05))*8. + vn(q*vec2(.2,.11) + 40.)*3.8 + vn(q*vec2(.55,.3) + 80.)*1.7 + vn(q*vec2(1.6,.8) + 120.)*.7;
  float far = smoothstep(160., 225., -q.y), a = max(smoothstep(1.5, 22., abs(q.x + sin(q.y*.03)*3.)), far);
  v = 14.2*pow(v/14.2, 1.9); return -6.4 + v*(.2 + 1.35*a)*(1. + .55*far);
}
float rowZ(float r){ return -106. - 128.*pow(r, 1.25); }
float rowW(float z){ return 14. + (-z - 98.)*uLandW; }
vec2 axis(float z){ return mix(uDoor, vec2(sin(z*.05)*1.2*smoothstep(0., 20., -z)*smoothstep(96., 70., -z), 4.5), smoothstep(6., 72., -z)); }
vec3 seBow(float a, float n){ float c = cos(a), s = sin(a); float r = pow(pow(abs(c), n) + pow(abs(s), n), -1./n); return vec3(c*r, s*r, 0.); }
void form(int k, uint id, vec4 h, vec4 g, out vec3 p, out float e, out float s){
  p = vec3(0); e = 1.; s = .02;
  if (k == 0) { vec4 t = texelFetch(uName, ivec2(int(id) % uW, int(id)/uW), 0); p = t.xyz; p.z += sin(uT*.7 + p.x*.8)*.05; float c = pow(.5 + .5*sin(p.x*1.05 - uT*.8 + sin(p.y*1.6 + uT*.45)*1.5), 3.); e = t.w*(.36 + 1.3*c); s = uNameR*(.86 + .5*h.w*h.w); }
  else if (k == 1) { float z = -2. - 92.*h.x, a = TAU*h.y, rib = step(h.z, .56); if (rib > .5) z = -2. - 2.4*(floor(h.x*38.) + .06*h.w); else a = TAU*(floor(h.y*18.) + .05*h.w)/18.; a += z*.03; vec3 c = seBow(a, 2.7); float gap = step(.18, fract(a*1.9 + floor(z*.42)*.37)); p = vec3(axis(z) + c.xy*vec2(2.7, 2.05)*(1. + .035*g.x), z); e = (rib > .5 ? .25 + .75*gap : .32)*(.5 + 1.8*pow(.5 + .5*sin(z*.22 + uT*7.), 6.)); s = .017 + .02*g.y*g.y*g.y; }
  else if (k == 2) { float r = floor(h.x*uRows)/uRows, z = rowZ(r), x = (h.y*2. - 1.)*rowW(z), y = land(vec2(x, z)); e = .8; if (h.z > .7) { float d = -log(max(h.w, .002))*.95; y -= d; e = .42*exp(-d*.55); } float tick = mod(x + r*63. - uT*8., 58.) - 5.; e *= .75 + 2.4*exp(-tick*tick*.16); p = vec3(x, y, z); s = .026 + .02*g.x + r*.05; }
  else if (k == 3) { float ly = floor(h.x*6.); vec2 q; if (h.y < .24) { q.x = (h.z*2. - 1.)*.86; q.y = .8 + .2*pow(1. - abs(q.x)/.86, 1.4); } else { q.y = .8 - 1.88*h.z; float w = .86*pow(max(1. - pow(max(-q.y, 0.)/1.08, 1.8), 0.), .62); q.x = h.w < .5 ? w : -w; }
    e = .95; float sc = 5.4 - ly*.42; if (g.x < .42) { vec2 b = vec2((g.y*2. - 1.)*.8, -.8 + 1.6*g.z); float w = .8*pow(max(1. - pow(max(-b.y, 0.)/1., 1.8), 0.), .62); if (abs(b.x) < w && length(b) > .34) { vec2 c = b*7.; c.y = floor(c.y + .5); if (g.w < .5) c = vec2(floor(b.x*7. + .5), b.y*7.); q = c/7.; ly = 0.; sc = 5.4; e = .4; } }
    p = vec3(q*sc, 0.) + vec3(0, 4, -262. - ly*1.7) + (g.xyz - .5)*.05; s = .02 + .012*h.w; e *= .7 + .9*pow(.5 + .5*sin(q.y*5. - uT*2.6 + ly), 4.); }
  else if (k == 4) { float ph = uPhone, L = mix(8.3, 3.55, ph), kk = mix(1., .43, ph), v = fract(h.x + uT*(.035 + .02*h.y)), a = TAU*h.z, c = 0., d = 0.; float u = v;
    float fil = TAU*(floor(h.z*7.) + .5)/7.; float r1 = mix(2.7, .2, smoothstep(0., .2, v)); vec2 A = vec2(cos(fil), sin(fil))*r1*(1. + .1*sin(v*40. + fil*3.)) + (g.xy - .5)*.16*(1. + r1*.4);
    float wv = floor(h.z*3.), fr = wv < .5 ? 26. : wv < 1.5 ? 62. : 140., am = wv < .5 ? 1.25 : wv < 1.5 ? .72 : .36; vec2 B = vec2(sin(v*fr - uT*(1.2 + wv))*am, cos(v*fr*.5 + wv)*.5) + (g.xy - .5)*.07;
    float z5 = clamp((v - .5)/.1, -1., 1.), sh = sqrt(1. - z5*z5); vec2 C = vec2(cos(a + uT*.6), sin(a + uT*.6))*(.12 + 1.75*sh*pow(h.w, .6));
    float pk = floor(v*46.)/46.; vec2 D = (g.xy - .5)*.44*sqrt(g.z); 
    float rg = fract(h.w*3. - uT*.32); rg = floor(h.w*3.)/3. + uT*.16; rg = fract(rg); vec2 E = vec2(cos(a), sin(a))*(.15 + 2.25*rg);
    float w2 = smoothstep(.17, .22, v), w3 = smoothstep(.385, .42, v), w4 = smoothstep(.58, .62, v), w5 = smoothstep(.79, .82, v);
    vec2 q = mix(mix(mix(mix(A, B, w2), C, w3), D, w4), E, w5); u = mix(v, pk + .012*(g.w - .5), w4*(1. - w5)); u = mix(u, .9 + (g.w - .5)*.006, w5);
    e = mix(.55, .8, w2); e = mix(e, .95, w3); e = mix(e, 1.5, w4); e = mix(e, 1.15*(1. - rg), w5);
    if (g.w > .87 && h.y > .25) { float n = floor(h.y*4.) - 1., t = a + uT*(.35 + .2*n); vec3 o = vec3(cos(t), sin(t), 0.)*(2.15 + .28*n); float i = .5 + n*1.05 + uT*.12; o.yz = mat2(cos(i), sin(i), -sin(i), cos(i))*o.yz; u = .5 + o.x*kk/(2.*L); q = o.yz; e = 1.05; }
    float pd = v - uPulse; e *= 1. + 3.2*exp(-pd*pd*900.); float fd = u - (uFocusS*.2 + .1); if (uFocusS > -.5) e *= .55 + 1.5*exp(-fd*fd*160.);
    q *= kk; float al = (u*2. - 1.)*L; p = ph > .5 ? vec3(q.x, 4. - al, -300. + q.y) : vec3(al, 4. + q.x, -300. + q.y); s = mix(.021, .017, ph)*(.8 + .9*g.z*g.z*g.z); }
  else if (k == 5) { float n = float(id), gx = mod(n, uGrid.x), gy = floor(n/uGrid.x); vec2 uv = (vec2(gx, gy) + .5)/uGrid; float H = uWallW*.5625, lum; if (gy < uGrid.y) { float f = textureLod(uFilm, uv, 0.).g, w = pow(.5 + .5*sin(uv.x*14. + sin(uv.y*9. + uT)*1.3 - uT*1.4), 5.); lum = mix(w*.8, f, uFilmOn); } else { uv = h.z < .5 ? vec2(h.x, step(.5, h.y)) : vec2(step(.5, h.y), h.x); lum = .8; }
    vec2 c = uv - .5 + (g.xy - .5)*.4/uGrid; p = vec3(c.x*uWallW, 4. - c.y*H, -345. + c.x*c.x*3.6*uWallW/13. + lum*.55*uWallW/13.); e = .035 + 1.*lum*lum + .12*lum; s = uWallW/uGrid.x*.5; }
  else if (k == 6) { float t, r = uHelR, a; if (h.x < .52) { t = h.y*${(PLANETS + 1.4).toFixed(1)} - .9; a = uPhi + t*2.1 - uSpin; r *= 1. + (h.w < .5 ? -.02 : .02) + .012*(g.x - .5); if (h.w > .93) r *= 1. - .3*g.y; p = vec3(cos(a)*r, 4. + sin(a)*r, -385. - 9.*t + (g.z - .5)*.06); e = .42 + .7*pow(.5 + .5*sin(t*9. - uT*3.), 8.); s = .015; }
    else if (h.x < .84) { t = floor(h.y*${PLANETS}.); a = uPhi + t*2.1 - uSpin; float q = TAU*h.w + uT*(.4 + .5/(.2 + h.z)), rr = .72*uHelR/3.4*pow(h.z, 1.6); p = vec3(cos(a)*r + cos(q)*rr, 4. + sin(a)*r + sin(q)*rr*.86, -385. - 9.*t + sin(q)*rr*.7); float act = exp(-pow(uSpin/2.1 - t, 2.)*5.); e = .5 + 1.*act; s = .013 + .012*g.y; }
    else { t = h.y*${PLANETS + 3}. - 1.; a = uPhi + t*2.1 - uSpin + (g.x - .5)*1.6; r *= 1.25 + 1.9*h.w; p = vec3(cos(a)*r, 4. + sin(a)*r, -385. - 9.*t); e = .22; s = .02 + .03*g.y*g.y; } }
  else if (k == 7) { float r = 9.*sqrt(h.x), a = TAU*(floor(h.y*5.)/5.) + log(r + .4)*1.9 + (h.z - .5)*abs(h.z - .5)*2.6 + uT*.05; p = vec3(cos(a)*r, 4. + sin(a)*r, -519.8 + 1.6*g.x*g.x); e = .8*g.y; s = .010 + .022*g.z*g.z*g.z; }
  else if (k == 8) { float a = TAU*h.y, c = h.x*2. - 1., q = sqrt(1. - c*c); p = vec3(cos(a)*q, c, sin(a)*q)*(.03 + .1*uGather)*pow(h.z, .8); e = .004 + .012*uGather; s = .03; }
  else { float r = .35 + 13.5*pow(h.x, .72), a = TAU*floor(h.y*3.)/3. + log(r)*1.9 + (h.z - .5)*(h.z - .5)*sign(h.z - .5)*5. + uT*1.1/(.6 + r*.22); p = vec3(cos(a)*r, (h.w - .5)*(1.7*exp(-r*.35) + .32 + .05*r) + .35*sin(r*.8 - uT*1.6), sin(a)*r); e = .55 + .6*exp(-r*.2); s = .012 + .03*g.x*g.x*g.x; }
}
float smoother(float t){ return t*t*t*(t*(t*6. - 15.) + 10.); }
float delayed(float m, float d){ float t = clamp((m - d)/.5, 0., 1.); return uB == 0 ? 1. - pow(1. - t, 3.6) : smoother(t); }
void home(uint id, out vec3 p, out vec3 pp, out float e, out float s){
  vec4 h = rnd(id, 3u), g = rnd(id, 11u);
  if (float(id) >= uForm) { vec3 L = vec3(40, 24, 46); vec3 c = floor(uCam); p = c + (fract(h.xyz - c/L + vec3(uT*.004, uT*.006, 0)) - .5)*L + (0.)*h.xyz; pp = p; e = .5*g.x; s = .012 + .05*g.y*g.y*g.y*g.y; return; }
  form(uA, id, h, g, p, e, s); pp = p;
  if (uA != uB && uM > 0.) {
    vec3 q; float e2, s2; form(uB, id, h, g, q, e2, s2); float d = uB == 0 ? clamp(q.x/uNameW*.5 + .5, 0., 1.)*.36 + .09*h.z : .45*h.z; float k = delayed(uM, d), kp = delayed(uMp, d);
    vec3 a = p, b = q, side = (g.xyz - .5)*vec3(2., 2., 1.)*min(7., 1.2 + .1*distance(a, b)); if (uA == 8) side *= .2; 
    p = mix(a, b, k) + side*sin(3.14159*k); pp = mix(a, b, kp) + side*sin(3.14159*kp); e = mix(e, e2, k); s = mix(s, s2, k);
  }
}`;
