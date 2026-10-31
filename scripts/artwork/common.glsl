#version 300 es
precision highp float;
uniform vec2 uRes;     // full output resolution
uniform vec2 uFocus;   // subject offset, in frame-height units
uniform sampler2D uTex;
uniform float uZoom;   // >1 pushes in (used for the portrait crop)
out vec4 fragColor;

#define PI 3.14159265359
#define sat(x) clamp(x, 0.0, 1.0)

mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float h11(float p) { p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 h22(vec2 p) { return vec2(h21(p), h21(p + 19.19)); }
float h31(vec3 p) { p = fract(p * .1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }

float vnoise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm(vec3 p, int o) { float a = .5, s = 0.; for (int i = 0; i < o; i++) { s += a * vnoise(p); p = p * 2.03 + 11.7; a *= .5; } return s; }
float sdRR(vec2 p, vec2 b, float r) { vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float sdBox(vec3 p, vec3 b) { vec3 q = abs(p) - b; return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.); }
float sdSeg(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * sat(dot(pa, ba) / dot(ba, ba))); }

vec3 aces(vec3 x) { return sat((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14)); }

vec3 scene(vec2 uv, vec2 frag);

#ifndef AA
#define AA 2
#endif

void main() {
  vec3 col = vec3(0);
  for (int m = 0; m < AA; m++) for (int n = 0; n < AA; n++) {
    vec2 o = (vec2(m, n) + .5) / float(AA) - .5;
    vec2 uv = (gl_FragCoord.xy + o - .5 * uRes) / uRes.y;
    col += scene(uv / uZoom - uFocus, gl_FragCoord.xy + o * 7.);
  }
  col /= float(AA * AA);
  col = aces(col * 1.05);
  col = pow(col, vec3(1. / 2.2));
  // Filmic toe: the console look lives in its blacks.
  col = mix(col * col * (3. - 2. * col), pow(col, vec3(1.7)), .72);
  // Fine dither keeps long dark gradients from banding once compressed.
  col += (h21(gl_FragCoord.xy) - .5) / 90.;
  fragColor = vec4(col, 1.);
}
