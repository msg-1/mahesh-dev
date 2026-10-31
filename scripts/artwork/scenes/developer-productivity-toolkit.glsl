// Precision-machined gears meshing in front of a soft wall of source code.
float gear(vec3 p, float R, float teeth, float th, float spin) {
  p.xy = rot(spin) * p.xy;
  float r = length(p.xy), a = atan(p.y, p.x);
  float sector = 2. * PI / teeth;
  float ma = mod(a + sector * .5, sector) - sector * .5;
  vec2 q = vec2(cos(ma), sin(ma)) * r;
  float tooth = max(abs(q.y) - (R * .085 * (1.25 - .3 * (q.x - R) / (R * .1))), abs(q.x - R) - R * .1);
  float disc = r - R;
  float d2 = min(disc, tooth);
  // recessed web with cut-outs
  float inner = R * .72;
  float web = abs(r - inner * .68) - inner * .32;
  float sp = 2. * PI / 6.;
  float ma2 = mod(a + sp * .5, sp) - sp * .5;
  vec2 q2 = vec2(cos(ma2), sin(ma2)) * r;
  float spoke = abs(q2.y) - R * .075;
  float hole = max(web, -spoke);
  hole = -hole * -1.;
  float cut = max(hole, -(abs(q2.y) - R * .075));
  d2 = max(d2, -cut);
  float bore = R * .16 - r;
  d2 = max(d2, bore);
  float ex = abs(p.z) - th;
  // chamfer via smooth corner
  vec2 w = vec2(d2, ex);
  float d = min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .012;
  // recess the web
  float rec = max(r - R * .82, R * .28 - r);
  d = max(d, -max(rec, abs(p.z) - th * .55 > 0. ? -(abs(p.z) - th * .55) : -(abs(p.z) - th * .55)));
  return d;
}
const float S1 = .0;
vec3 C1 = vec3(.1, .02, 0.), C2 = vec3(-1.47, -.85, .28), C3 = vec3(1.28, -1.16, -.25);
float R1 = 1.2, R2 = .64, R3 = .52;
float map(vec3 p, out float mat) {
  float a = gear(p - C1, R1, 24., .17, .1);
  float b = gear(p - C2, R2, 13., .13, .36);
  float c = gear(p - C3, R3, 10., .11, .05);
  float back = p.z - 1.4;
  float d = min(min(a, b), c);
  mat = d == a ? 0. : d == b ? 1. : 2.;
  return d;
}
float map(vec3 p) { float m; return map(p, m); }
vec3 nrm(vec3 p) { vec2 e = vec2(.0012, 0); return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
vec3 env(vec3 r) {
  vec3 c = mix(vec3(.01, .015, .03), vec3(.03, .06, .12), sat(r.y * .5 + .5));
  c += vec3(.25, 1., .92) * pow(sat(dot(r, normalize(vec3(-.8, .5, -.35)))), 26.) * 2.5;
  c += vec3(.5, .3, 1.) * pow(sat(dot(r, normalize(vec3(.9, .1, -.25)))), 16.) * 1.8;
  c += vec3(.8, .95, 1.) * smoothstep(.04, .0, abs(r.y - .62)) * .55;
  c += vec3(.2, .8, .8) * smoothstep(.02, .0, abs(r.x + .3)) * .3;
  return c;
}
vec3 codeWall(vec2 uv) {
  // two parallax layers of defocused code
  vec3 c = vec3(0);
  for (int l = 0; l < 2; l++) {
    float fl = float(l);
    float sc = l == 0 ? 26. : 15.;
    vec2 q = uv * rot(-.13) * sc + vec2(3.1 + fl * 7., 1.3);
    float row = floor(q.y);
    float blur = l == 0 ? .09 : .2;
    float indent = floor(h11(row + 2. + fl * 31.) * 5.) * .9;
    float len = 3. + h11(row + 5.) * 12.;
    float x = q.x + 12.;
    float tok = floor(x * .7 + h11(row) * 9.);
    float lit = smoothstep(.0 - blur, blur, fract(x * .7 + h11(row) * 9.) - .22);
    float on = lit * smoothstep(.34 + blur, .3 - blur, abs(fract(q.y) - .5)) * step(indent, x) * step(x, indent + len) * step(.26, h21(vec2(tok, row)));
    vec3 tint = mix(vec3(.12, .9, .8), vec3(.48, .36, 1.), step(.55, h21(vec2(tok + 3., row))));
    tint = mix(tint, vec3(1., .75, .4), step(.92, h21(vec2(tok, row + 8.))));
    c += tint * on * (l == 0 ? .16 : .1) * step(.13, h11(row * 1.7));
  }
  return c;
}
vec3 scene(vec2 uv, vec2 frag) {
  vec3 ro = vec3(0, 0, -6.4), rd = normalize(vec3(uv, 1.95));
  rd.yz = rot(-.07) * rd.yz; rd.xz = rot(.12) * rd.xz;
  vec3 col = vec3(.008, .012, .026);
  float rg = length(uv - vec2(0., .02));
  col += vec3(.04, .22, .3) * exp(-rg * 2.2) * .55;
  col += vec3(.2, .07, .36) * exp(-length(uv - vec2(.55, -.12)) * 3.) * .34;
  col += codeWall(uv) * (.2 + .6 * exp(-rg * 1.4));
  float t = 3.5, hit = 0.;
  for (int i = 0; i < 130; i++) {
    float d = map(ro + rd * t);
    if (d < .0008) { hit = 1.; break; }
    if (t > 11.) break;
    t += d * .8;
  }
  if (hit > .5) {
    vec3 p = ro + rd * t, n = nrm(p);
    float mat; map(p, mat);
    vec3 r = reflect(rd, n);
    float fres = pow(1. - sat(-dot(rd, n)), 4.);
    // brushed radial anisotropy
    vec3 cc = mat < .5 ? C1 : mat < 1.5 ? C2 : C3;
    float ang = atan(p.y - cc.y, p.x - cc.x);
    float brush = vnoise(vec3(length(p.xy - cc.xy) * 85., ang * .5, mat)) * .08;
    r = normalize(r + n * brush);
    vec3 base = mat < .5 ? vec3(.07, .085, .12) : mat < 1.5 ? vec3(.045, .13, .13) : vec3(.095, .06, .15);
    vec3 e = env(r) * 1.7;
    float ao = sat(map(p + n * .09) / .09) * .55 + .45;
    vec3 c = base * (.09 + .55 * sat(dot(n, normalize(vec3(-.5, .6, -.6))))) + e * (base * 3.4 + .1) + e * fres * 1.1;
    c *= ao;
    // a shaft of cyan energy at each bore
    float r0 = length((p - cc).xy);
    float R = mat < .5 ? R1 : mat < 1.5 ? R2 : R3;
    c += vec3(.3, 1., .92) * exp(-abs(r0 - R * .28) * 70.) * .85;
    col = c;
  }
  // energy in the bores and bloom over the assembly
  return col;
}
