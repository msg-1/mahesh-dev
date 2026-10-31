// A lone figure on a summit, looking across ridge after ridge at last light.
float ridge(float x, float seed, float amp, float base) {
  vec3 q = vec3(x, seed, seed * .37);
  float n = 0., a = 1., f = 1., s = 0.;
  for (int i = 0; i < 7; i++) {
    float v = 1. - abs(vnoise(q * f + float(i) * 3.1) * 2. - 1.);
    n += a * v; s += a;
    a *= .5; f *= 2.05;
  }
  return base + amp * (n / s - .55);
}
vec3 scene(vec2 uv, vec2 frag) {
  float y = uv.y;
  vec2 sun = vec2(.1, .03);
  vec3 c = mix(vec3(1.25, .55, .22), vec3(.7, .22, .32), smoothstep(-.14, .05, y));
  c = mix(c, vec3(.17, .1, .34), smoothstep(.02, .2, y));
  c = mix(c, vec3(.018, .035, .11), smoothstep(.14, .5, y));
  float sd = length((uv - sun) * vec2(1., 1.1));
  c += vec3(1.4, .75, .36) * exp(-sd * 5.2) * .85;
  c += vec3(1.8, 1.2, .72) * exp(-sd * 28.);
  c += vec3(2., 1.65, 1.2) * smoothstep(.042, .036, sd);
  // high streaks of cloud
  float cl = fbm(vec3(uv.x * 1.1 + 2., y * 9., 4.), 6);
  float clouds = smoothstep(.47, .72, cl) * smoothstep(.4, .02, abs(y - .13));
  c = mix(c, mix(vec3(1., .46, .3), vec3(.3, .14, .32), smoothstep(.0, .3, y)), clouds * .62);
  // faint first stars
  vec2 sg = uv * 120.; vec2 si = floor(sg);
  c += vec3(.8, .85, 1.) * smoothstep(.1, .0, length(fract(sg) - .5)) * step(.965, h21(si)) * smoothstep(.2, .45, y) * .7;
  // receding ridgelines with aerial perspective
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float d = fi / 5.;
    float base = mix(-.08, -.42, d * d * .4 + d * .6);
    float amp = mix(.1, .34, d);
    float h = ridge(uv.x * mix(2.2, 1.0, d) + fi * 4.3, fi * 2.7 + 1.1, amp, base);
    float m = smoothstep(.0012 + .0025 * (1. - d), -.0012, y - h);
    vec3 far = mix(vec3(.72, .32, .32), vec3(.29, .15, .33), d * 1.5);
    vec3 near = vec3(.008, .012, .03);
    vec3 rc = mix(far, near, smoothstep(.0, .85, d));
    // valley mist settling behind each ridge
    rc += mix(vec3(1., .5, .3), vec3(.28, .22, .5), d) * exp(-max(h - y, 0.) * mix(9., 3.2, d)) * (i < 5 ? .08 : .0) * (1. - d);
    // light catching sunward faces
    rc += vec3(1., .46, .22) * exp(-max(h - y, 0.) * 46.) * (.3 - d * .2);
    c = mix(c, rc, m);
  }
  // foreground summit: a shoulder rising into the centre of the frame
  float sx = uv.x;
  float rock = -.2 - sx * sx * 1.25 + (fbm(vec3(sx * 11., 2., 2.), 5) - .5) * .085 + (fbm(vec3(sx * 42., 7., 2.), 3) - .5) * .018;
  float rm = smoothstep(.0015, -.0015, y - rock);
  vec3 rk = vec3(.0035, .005, .012);
  rk += vec3(1., .42, .2) * exp(-max(rock - y, 0.) * 72.) * .3 * smoothstep(.34, -.05, abs(sx));
  rk += vec3(.05, .03, .06) * fbm(vec3(uv * 24., 3.), 3) * .4;
  c = mix(c, rk, rm);
  // the figure, seen from behind, pack on, looking at the light
  vec2 fp = (uv - vec2(.0, -.203)) / .088 - vec2(0., .98);
  float body = sdSeg(fp, vec2(0, -.1), vec2(0, .3)) - .135 - fp.y * -.02;
  float pack = sdRR(fp - vec2(.0, .17), vec2(.11, .19), .07);
  float hips = sdSeg(fp, vec2(-.06, -.2), vec2(.06, -.2)) - .1;
  float lL = sdSeg(fp, vec2(-.09, -.2), vec2(-.15, -.98)) - .058;
  float lR = sdSeg(fp, vec2(.09, -.2), vec2(.2, -.98)) - .062;
  float aL = min(sdSeg(fp, vec2(-.17, .34), vec2(-.26, .0)) - .045, sdSeg(fp, vec2(-.26, .0), vec2(-.24, -.26)) - .036);
  float aR = min(sdSeg(fp, vec2(.17, .34), vec2(.27, .03)) - .045, sdSeg(fp, vec2(.27, .03), vec2(.26, -.26)) - .036);
  float hd = length((fp - vec2(.01, .62)) * vec2(1., .92)) - .118;
  float man = min(min(min(min(min(min(body, pack), hips), lL), lR), min(aL, aR)), hd);
  c = mix(c, vec3(.0035, .004, .01), smoothstep(.012, -.012, man));
  c += vec3(1.3, .62, .28) * exp(-abs(man) * 30.) * .34 * smoothstep(.02, -.03, abs(man) - .0) * step(0., man + .02);
  return c;
}
