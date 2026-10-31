// A command room: a curved wall of live operational panels above a mirrored floor.
vec3 panelContent(vec2 uv, vec2 id, vec2 size) {
  float kind = floor(h21(id) * 5.);
  vec3 cool = mix(vec3(.25, .7, 1.), vec3(.3, .95, .9), h21(id + 2.));
  vec3 warm = vec3(1., .62, .22);
  vec3 c = vec3(.012, .026, .05);
  vec2 p = uv / size;
  float bar = smoothstep(.02, .0, abs(p.y - .9) - .012) * step(p.x, .25 + h21(id + 5.) * .35);
  c += cool * bar * .8;
  if (kind < 1.) {
    float x = floor(p.x * 16.);
    float h = .1 + h21(vec2(x, id.x + id.y * 7.)) * .62;
    float b = step(p.y, h) * step(.2, fract(p.x * 16.)) ;
    c += mix(cool, warm, step(.88, h21(vec2(x, id.y)))) * b * (.4 + p.y);
  } else if (kind < 2.) {
    float y = .4 + sin(p.x * 11. + id.x) * .12 + sin(p.x * 29. + id.y * 3.) * .06 + (p.x - .5) * .22;
    c += cool * exp(-abs(p.y - y) * 95.) * 1.4;
    c += cool * step(p.y, y) * .13 * p.y;
    float y2 = .28 + sin(p.x * 7. + id.y) * .08;
    c += warm * exp(-abs(p.y - y2) * 150.) * .8;
  } else if (kind < 3.) {
    vec2 g = floor(p * vec2(18., 10.));
    float v = h21(g + id * 3.);
    float cell = step(.12, fract(p.x * 18.)) * step(.12, fract(p.y * 10.)) * step(p.y, .8);
    c += mix(vec3(.04, .15, .35), mix(cool, warm, step(.93, v)), v * v) * cell * .95;
  } else if (kind < 4.) {
    vec2 q = (p - vec2(.5, .42)) * vec2(size.x / size.y, 1.);
    float r = length(q), a = atan(q.y, q.x);
    float fill = h21(id + 8.) * 2.2 + 1.5;
    float arc = smoothstep(.022, .0, abs(r - .28)) * step(abs(a - .5), fill);
    float arcBg = smoothstep(.022, .0, abs(r - .28)) * .12;
    float arc2 = smoothstep(.012, .0, abs(r - .2)) * step(a, h21(id + 1.) * 3.1 - .5);
    c += cool * (arc + arcBg) + warm * arc2 * .9;
  } else {
    float row = floor(p.y * 11.);
    float w = .2 + h21(vec2(row, id.x)) * .75;
    float l = step(p.x, w) * step(.4, fract(p.y * 11.)) * step(p.y, .8) * step(.05, p.x);
    c += mix(cool * .6, warm, step(.9, h21(vec2(row, id.y + 3.)))) * l * .55;
  }
  // bezel falloff & scanline softness
  c *= .92 + .08 * sin(uv.y * 900.);
  return c;
}
vec3 wall(vec3 ro, vec3 rd, out float t) {
  // interior of a cylinder of radius R, centred on the origin axis
  float R = 7.2;
  float a = dot(rd.xz, rd.xz), b = dot(ro.xz, rd.xz), c = dot(ro.xz, ro.xz) - R * R;
  t = (-b + sqrt(max(b * b - a * c, 0.))) / a;
  vec3 p = ro + rd * t;
  float th = atan(p.x, p.z);
  vec2 cellS = vec2(.222, .98);
  vec2 q = vec2(th / cellS.x, (p.y + .1) / cellS.y);
  vec2 id = floor(q), f = fract(q) - .5;
  vec3 col = vec3(.004, .007, .014);
  float rows = abs(id.y + .5);
  if (rows < 2.5 && abs(id.x) < 12.) {
    // Some panels span two cells; merge horizontally by hash.
    float span = step(.55, h21(vec2(floor(id.x / 2.), id.y)));
    vec2 pid = id, pf = f, ps = vec2(.5, .5) * .94;
    if (span > .5) { pid.x = floor(id.x / 2.) * 2.; pf.x = (q.x - pid.x) * .5 - .5; }
    float d = sdRR(pf, ps, .012);
    float m = smoothstep(.006, -.002, d);
    vec2 sz = vec2(cellS.x * R * (span > .5 ? 2. : 1.), cellS.y);
    float lum = .5 + .75 * h21(pid + 7.);
    col += panelContent((pf + .5) * sz, pid, sz) * m * lum * 1.9;
    col += vec3(.08, .2, .36) * m * .07;
    col += vec3(.2, .45, .8) * exp(-max(d, 0.) * 110.) * .016;
  }
  // light strips above and below the wall
  col += vec3(.3, .62, 1.) * (exp(-abs(p.y - 2.72) * 34.) + exp(-abs(p.y + 2.9) * 30.)) * .55 * smoothstep(1.6, .4, abs(th));
  return col;
}
vec3 room(vec3 ro, vec3 rd) {
  float t; vec3 c = wall(ro, rd, t);
  return c;
}
vec3 scene(vec2 uv, vec2 frag) {
  vec3 ro = vec3(0, .1, -5.2), rd = normalize(vec3(uv.x, uv.y + .02, 1.3));
  vec3 col;
  float floorY = -3.2, ceilY = 3.4;
  float tFloor = rd.y < 0. ? (floorY - ro.y) / rd.y : 1e5;
  float tCeil = rd.y > 0. ? (ceilY - ro.y) / rd.y : 1e5;
  float tw; vec3 w = wall(ro, rd, tw);
  col = w;
  if (tFloor < tw) {
    vec3 p = ro + rd * tFloor;
    vec2 jit = (h22(frag * .73) - .5) * .05 + (vec2(vnoise(p * 2.2), vnoise(p * 2.2 + 5.)) - .5) * .05;
    vec3 r = reflect(rd, vec3(0, 1, 0));
    r.xz += jit; r = normalize(r);
    float tt; vec3 rc = wall(p + vec3(0, .001, 0), r, tt);
    vec3 r2 = reflect(rd, vec3(0, 1, 0)); r2.xz -= jit * 1.6; r2 = normalize(r2);
    vec3 rc2 = wall(p + vec3(0, .001, 0), r2, tt);
    float fres = .28 + .62 * pow(1. - sat(-rd.y), 3.);
    col = vec3(.004, .006, .012) + (rc + rc2) * .5 * fres * .95;
    vec2 g = abs(fract(p.xz * .5) - .5);
    col += vec3(.16, .34, .66) * smoothstep(.492, .5, max(g.x, g.y)) * .11 * exp(-length(p.xz) * .15);
  } else if (tCeil < tw) {
    vec3 p = ro + rd * tCeil;
    col = vec3(.003, .005, .01) + vec3(.2, .42, .8) * exp(-abs(length(p.xz) - 3.4) * 9.) * .3 + vec3(.2,.42,.8) * exp(-abs(length(p.xz) - 1.5) * 16.) * .15;
  }
  // haze between camera and wall
  col += vec3(.04, .1, .2) * (1. - exp(-tw * .05)) * .34 * smoothstep(1.1, 0., abs(uv.y));
  // foreground operator desk silhouettes, rim lit by the wall
  float deskTop = -.385 + uv.x * uv.x * .10;
  float desk = smoothstep(.0015, -.0015, uv.y - deskTop);
  float gapL = smoothstep(.0, .002, abs(uv.x) - .012);
  vec3 deskC = vec3(.004, .006, .012) + vec3(.1, .22, .42) * exp((uv.y - deskTop) * 90.) * .55;
  // low screens on the desk
  for (int i = -3; i <= 3; i++) {
    vec2 c = vec2(float(i) * .36, deskTop + .05 + float(i * i) * .0018);
    float s = sdRR(uv - c, vec2(.14, .05), .006);
    float m = smoothstep(.002, -.002, s);
    col = mix(col, vec3(.004, .006, .01), smoothstep(.0035, -.0015, s));
    col += panelContent((uv - c + vec2(.14, .05)) * 3., vec2(float(i) + 11., 3.), vec2(.84, .3)) * m * 1.3;
    col += vec3(.2, .5, .9) * exp(-max(s, 0.) * 45.) * .022;
  }
  col = mix(col, deskC, desk);
  return col;
}
