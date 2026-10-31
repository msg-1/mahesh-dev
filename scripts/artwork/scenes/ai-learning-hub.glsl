// An infinite vaulted library of light, with one small figure facing the source.
float vault(vec3 p) {
  float zc = abs(fract(p.z / 2.6) - .5) * 2.6;
  vec2 q = vec2(p.x, max(p.y - .6, 0.));
  float inner = -(length(q) - 3.0);
  float rib = length(q) - 2.72;
  float ribs = max(-rib, zc - .15);
  return min(min(inner, -ribs * -1.), p.y + 1.25);
}
float map(vec3 p) {
  float zc = abs(fract(p.z / 2.6) - .5) * 2.6;
  vec2 q = vec2(p.x, max(p.y - .6, 0.));
  float shell = 3.0 - length(q);
  float rib = max(length(q) - 2.72, zc - .15) * -1.;
  rib = max(2.72 - length(q), zc - .15);
  float d = min(shell, rib);
  return min(d, p.y + 1.25);
}
vec3 nrm(vec3 p) { vec2 e = vec2(.002, 0); return normalize(vec3(map(p + e.xyy) - map(p - e.xyy), map(p + e.yxy) - map(p - e.yxy), map(p + e.yyx) - map(p - e.yyx))); }
vec3 surface(vec3 p, vec3 n, vec3 rd) {
  vec3 c = vec3(.012, .012, .03);
  vec2 q = vec2(p.x, max(p.y - .6, 0.));
  float ang = atan(q.y, abs(p.x));
  float zc = abs(fract(p.z / 2.6) - .5) * 2.6;
  if (p.y > -1.2 && length(q) > 2.78 && zc > .17) {
    // shelves of luminous books
    float rows = p.y > .6 ? (ang * 3.0) * 4.2 : p.y * 4.2;
    float row = floor(rows);
    float sp = fract(rows);
    float w = 14. + 8. * h11(row + 1.);
    float bookId = floor(p.z * w);
    float bh = h21(vec2(row, bookId));
    float gap = step(.1, fract(p.z * w)) * step(.09, sp) * step(sp, .3 + bh * .62);
    vec3 tint = mix(vec3(.3, .5, 1.), vec3(.56, .3, 1.), step(.42, h21(vec2(bookId, row + 7.))));
    tint = mix(tint, vec3(1., .78, .5), step(.9, h21(vec2(bookId + 3., row))));
    float lit = pow(h21(vec2(bookId, row * 3.)), 5.) * 3.2 + .018;
    c += gap * tint * lit * .7;
    c += vec3(.035, .022, .05) * step(.9, 1. - sp);
  }
  return c;
}
vec3 scene(vec2 uv, vec2 frag) {
  vec3 ro = vec3(.0, .05, -1.), rd = normalize(vec3(uv.x, uv.y + .04, 1.25));
  vec3 lightC = vec3(.62, .68, 1.);
  float t = .01, hit = 0.;
  for (int i = 0; i < 170; i++) {
    float d = map(ro + rd * t);
    if (d < .0012) { hit = 1.; break; }
    if (t > 80.) break;
    t += d * .85;
  }
  vec3 p = ro + rd * t;
  vec3 col = vec3(0);
  if (hit > .5) {
    vec3 n = nrm(p);
    col = surface(p, n, rd);
    // floor: glossy, with mirrored shelves and portal
    if (n.y > .8) {
      vec3 r = reflect(rd, vec3(0, 1, 0));
      r.xz += (vec2(vnoise(p * 7.), vnoise(p * 7. + 4.)) - .5) * .018;
      r = normalize(r);
      float s = .02;
      for (int i = 0; i < 50; i++) { float d = map(p + vec3(0, .01, 0) + r * s); if (d < .004) break; if (s > 60.) break; s += d; }
      vec3 hp = p + r * s;
      vec3 rc = surface(hp, nrm(hp), r);
      rc = mix(rc, lightC * 1.3, 1. - exp(-s * .05));
      float fr = .22 + .7 * pow(1. - sat(-rd.y * 1.3), 3.);
      col = vec3(.006, .007, .017) + rc * fr * .85;
    }
    // ribs catch light from the far end
    col += vec3(.13, .1, .24) * max(0., n.z * -1.) * .1;
  }
  // volumetric haze growing toward the source of light
  float fog = 1. - exp(-t * .026);
  col = mix(col, lightC * .8, fog * fog);
  float cone = pow(sat(dot(rd, vec3(0, .0, 1.))), 180.);
  col += lightC * cone * 1.5;
  col += vec3(.5, .34, .75) * pow(sat(dot(rd, vec3(0, 0, 1))), 18.) * .34;
  // shafts
  float a = atan(uv.y + .04, uv.x);
  col += lightC * pow(vnoise(vec3(a * 7., 1., 1.)), 3.) * pow(sat(dot(rd, vec3(0, 0, 1))), 28.) * .55;
  // floating motes
  const int M = 26;
  float dt = min(t, 18.) / float(M), s = h21(frag) * dt;
  for (int i = 0; i < M; i++, s += dt) {
    vec3 mp = (ro + rd * s) * 3.1;
    vec3 id = floor(mp);
    if (h31(id) > .93) {
      float d = length(fract(mp) - .5 - (vec3(h31(id + 1.), h31(id + 2.), h31(id + 3.)) - .5) * .5);
      col += mix(vec3(1., .8, .55), vec3(.6, .5, 1.), h31(id + 5.)) * exp(-d * d * 1300.) * 1.5;
    }
  }
  // the figure: a lone silhouette standing on the axis of the hall
  vec2 f = uv - vec2(0., -.215);
  f *= 1.;
  float scale = .08;
  vec2 fp = f / scale;
  float body = sdSeg(fp, vec2(0, -.75), vec2(0, .13)) - .12 + (fp.y + .75) * .022;
  float legs = min(sdSeg(fp, vec2(-.06, -.42), vec2(-.1, -1.35)) - .052, sdSeg(fp, vec2(.06, -.42), vec2(.1, -1.35)) - .052);
  float arms = min(sdSeg(fp, vec2(-.13, .12), vec2(-.19, -.42)) - .04, sdSeg(fp, vec2(.13, .12), vec2(.19, -.42)) - .04);
  float head = length(fp - vec2(0, .42)) - .15;
  float man = min(min(min(body, legs), arms), head);
  float sil = smoothstep(.02, -.02, man);
  col = mix(col, vec3(.006, .006, .016), sil);
  // reflection of the figure on the floor
  vec2 rfp = vec2(fp.x, -fp.y - 2.7);
  float rman = min(min(sdSeg(rfp, vec2(0, -.75), vec2(0, .13)) - .12, min(sdSeg(rfp, vec2(-.06, -.42), vec2(-.1, -1.35)) - .05, sdSeg(rfp, vec2(.06, -.42), vec2(.1, -1.35)) - .05)), length(rfp - vec2(0, .42)) - .15);
  col *= 1. - smoothstep(.12, -.12, rman) * .6 * smoothstep(-5.5, -2.7, fp.y);
  return col;
}
