// A gold card hovering over a night skyline of market data and a rising trend line.
float cellH(vec2 id) {
  float trend = smoothstep(-16., 9., id.x) * 1.7;
  float n = vnoise(vec3(id * .16, 2.)) * 2.3 + vnoise(vec3(id * .55, 8.)) * .7;
  float spike = pow(h21(id + 4.2), 10.) * 1.9;
  return .1 + n * n * .42 * (.35 + trend) + spike;
}
float map(vec3 p) {
  vec2 id0 = floor(p.xz);
  float d = p.y + .02;
  for (int x = -1; x <= 1; x++) for (int z = -1; z <= 1; z++) {
    vec2 id = id0 + vec2(x, z);
    float h = cellH(id);
    vec3 q = p - vec3(id.x + .5, h * .5, id.y + .5);
    d = min(d, sdBox(q, vec3(.39, h * .5, .39)) - .012);
  }
  return d;
}
vec3 nrm(vec3 p) { vec2 e = vec2(.0015, 0); return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
float trendY(float x) { return 2.0 + x * .17 + sin(x * .9) * .26 + sin(x * 2.3 + 1.) * .11 + sin(x*5.1)*.035; }
vec3 scene(vec2 uv, vec2 frag) {
  vec3 ro = vec3(-1.6, 2.5, -6.7), rd = normalize(vec3(uv.x, uv.y - .1, 1.25));
  rd.yz = rot(.23) * rd.yz; rd.xz = rot(-.15) * rd.xz;
  vec3 horizon = vec3(.13, .075, .035);
  vec3 sky = mix(horizon * .95, vec3(.006, .012, .034), pow(sat(rd.y * 3.0 + .45), .62));
  sky += vec3(.9, .55, .2) * exp(-abs(rd.y + .03) * 18.) * .2;
  vec3 col = sky;
  float t = .1, hit = 0.;
  vec3 glow = vec3(0);
  for (int i = 0; i < 150; i++) {
    vec3 p = ro + rd * t;
    float d = map(p);
    if (d < .0012 * t) { hit = 1.; break; }
    if (t > 62.) break;
    t += min(d, .5) * .9;
  }
  if (hit > .5) {
    vec3 p = ro + rd * t, n = nrm(p);
    vec2 id = floor(p.xz), f = fract(p.xz) - .5;
    float h = cellH(id);
    float isBar = step(.03, p.y);
    float up = smoothstep(-16., 9., id.x);
    vec3 hue = mix(vec3(.75, .36, .1), vec3(1., .72, .28), up);
    hue = mix(hue, vec3(.3, .6, 1.), step(.93, h21(id + 9.)));
    vec3 base = vec3(.012, .022, .042);
    float top = step(.7, n.y) * isBar;
    vec3 c = base;
    c += vec3(.02, .05, .09) * sat(dot(n, normalize(vec3(.3, .55, -.6))));
    // lit vertical faces, brightest near the top of each bar
    float side = isBar * (1. - top);
    float yg = sat(p.y / max(h, .01));
    c += hue * side * pow(yg, 4.) * .16;
    float along = abs(n.x) > .5 ? p.z : p.x;
    float rows = step(.55, fract(p.y * 7.)) * step(.5, h21(vec2(floor(p.y * 7.), floor(along * 6.) + id.x * 9. + id.y)));
    c += hue * side * rows * .15 * (.25 + yg);
    // emissive tops with bright rims
    float rim = smoothstep(.31, .385, max(abs(f.x), abs(f.y)));
    c += hue * top * (.05 + rim * 1.9);
    // ground grid
    if (isBar < .5) {
      vec2 g = abs(fract(p.xz) - .5);
      c += hue * .15 * smoothstep(.45, .5, max(g.x, g.y));
    }
    float fog = 1. - exp(-t * t * .00045);
    col = mix(c, sky, fog);
  }
  // trend line, integrated along the view ray as a soft emissive ribbon
  float maxT = hit > .5 ? t : 70.;
  const int S = 90;
  float dt = min(maxT, 26.) / float(S), s = h21(frag) * dt;
  for (int i = 0; i < S; i++, s += dt) {
    vec3 p = ro + rd * s;
    float dz = p.z - .5;
    float x = p.x;
    float dy = p.y - trendY(x);
    float dist = length(vec2(dy, dz));
    glow += vec3(1., .78, .36) * (exp(-dist * 42.) * 1.9 + exp(-dist * 5.5) * .05);
    float node = length(vec3(fract(x * .5 + .15) - .5, 0, 0) * 2.);
    glow += vec3(1., .95, .82) * exp(-(dist * dist + node * node * .9) * 900.) * 8.;
    // falling curtain of light beneath the line
    if (dy < 0.) glow += vec3(.55, .32, .08) * exp(-abs(dz) * 26.) * exp(dy * 1.7) * .021;
  }
  col += glow * dt * 3.2;
  // the card: brushed gold in a three-quarter pose, ray-traced as a single plane
  vec3 cro = vec3(0, 0, -5.5), crd = normalize(vec3(uv - vec2(.1, .1), 2.45));
  crd.xz = rot(-.5) * crd.xz; crd.yz = rot(-.4) * crd.yz; crd.xy = rot(.2) * crd.xy;
  cro.xz = rot(-.5) * cro.xz; cro.yz = rot(-.4) * cro.yz; cro.xy = rot(.2) * cro.xy;
  float tc = -cro.z / crd.z;
  vec2 cp = (cro + crd * tc).xy;
  float cd = sdRR(cp, vec2(.86, .54), .06);
  col += vec3(1., .7, .3) * exp(-max(cd, 0.) * 7.) * .17;
  // shadow-side thickness
  float cdb = sdRR(cp + vec2(.0, .022), vec2(.86, .54), .06);
  col = mix(col, vec3(.1, .05, .012), smoothstep(.006, -.003, cdb));
  if (cd < .004) {
    float brush = vnoise(vec3(cp.x * 3., cp.y * 190., 1.));
    float sheen = pow(sat(1. - abs(cp.x * .55 + cp.y * .9 - .1)), 3.);
    vec3 gold = mix(vec3(.3, .16, .035), vec3(1.05, .72, .27), sheen);
    gold += vec3(1., .86, .55) * pow(sat(1. - abs(cp.x * .8 - cp.y * .6 + .55) * 3.), 5.) * .75;
    gold *= .85 + brush * .24;
    // chip
    float ch = sdRR(cp - vec2(-.55, .12), vec2(.13, .1), .02);
    gold = mix(gold, vec3(.08, .05, .02) + vec3(.8, .6, .3) * step(.5, fract((cp.y + .3) * 22.)) * .55, smoothstep(.004, -.004, ch));
    // number groups and name bars, debossed
    for (int i = 0; i < 4; i++) {
      float dg = sdRR(cp - vec2(-.56 + float(i) * .38, -.14), vec2(.145, .022), .012);
      gold = mix(gold, gold * .38, smoothstep(.004, -.004, dg));
    }
    gold = mix(gold, gold * .45, smoothstep(.004, -.004, sdRR(cp - vec2(-.45, -.34), vec2(.26, .018), .01)));
    gold = mix(gold, gold * .45, smoothstep(.004, -.004, sdRR(cp - vec2(.56, -.33), vec2(.1, .018), .01)));
    // abstract mark: one ring, so it reads as no real card network
    float rm = abs(length(cp - vec2(.58, .3)) - .085);
    gold = mix(gold, gold * .42, smoothstep(.013, .007, rm));
    gold += vec3(1., .85, .55) * exp(-abs(cd) * 150.) * .7;
    col = mix(col, gold, smoothstep(.004, -.004, cd));
  }
  return col;
}
