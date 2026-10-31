// Evening in a high-rise lounge: one person in an armchair, querying a wall-sized assistant.
float skyline(float x, float seed, float base, float amp, float w) {
  float id = floor(x / w);
  float h = h11(id + seed);
  return base + amp * (h * h * .8 + .2 * h11(id * 3. + seed));
}
vec3 city(vec2 uv) {
  float y = uv.y;
  vec3 c = mix(vec3(.62, .28, .3), vec3(.16, .13, .4), smoothstep(-.14, .0, y));
  c = mix(c, vec3(.03, .05, .17), smoothstep(-.02, .2, y));
  c = mix(c, vec3(.009, .016, .055), smoothstep(.16, .5, y));
  // distant range
  float rng = -.1 + (fbm(vec3(uv.x * 3.1, 1., 2.), 5) - .5) * .19;
  c = mix(c, vec3(.05, .05, .16), smoothstep(.002, -.002, y - rng));
  for (int l = 0; l < 3; l++) {
    float fl = float(l);
    float w = .07 - fl * .012;
    float h = skyline(uv.x + fl * 1.37, 9. + fl * 13., -.25 - fl * .03, .22 - fl * .04, w);
    if (y < h) {
      vec2 g = vec2(uv.x + fl * 1.37, y) * vec2(170. + fl * 50., 130. + fl * 40.);
      vec2 gid = floor(g);
      float win = step(.3, fract(g.x)) * step(.4, fract(g.y));
      float on = step(.62 - fl * .1, h21(gid + fl));
      vec3 wc = mix(vec3(1., .66, .34), vec3(.5, .72, 1.), step(.7, h21(gid + 4.)));
      c = mix(vec3(.018, .022, .06), vec3(.007, .009, .024), fl / 2.) + wc * win * on * (.32 + fl * .3);
    }
  }
  return c;
}
float smin(float a, float b, float k) { float h = sat(.5 + .5 * (b - a) / k); return mix(b, a, h) - k * h * (1. - h); }

// Ray/plane test against the wall screen. Returns local coords in [-1,1]^2 space.
vec2 screenCoords(vec2 uv) {
  vec3 ro = vec3(0, 0, -2.2), rd = normalize(vec3(uv, 2.2));
  mat2 yaw = rot(-.31), roll = rot(-.042);
  ro.xz = yaw * ro.xz; rd.xz = yaw * rd.xz;
  ro.xy = roll * ro.xy; rd.xy = roll * rd.xy;
  float t = -ro.z / rd.z;
  vec3 p = ro + rd * t;
  return (p.xy - vec2(.2, .1)) / vec2(.405, .23);
}
vec3 scene(vec2 uv, vec2 frag) {
  // room box
  vec3 col = city(uv * vec2(.9, 1.) + vec2(.1, .045)) * .95;
  // window frame
  for (int i = -4; i <= 4; i++) {
    float x = float(i) * .42 + .05;
    col = mix(col, vec3(.004, .006, .013), smoothstep(.0014, -.0014, abs(uv.x - x) - .0052));
  }
  col = mix(col, vec3(.005, .006, .014), smoothstep(.0012, -.0012, .445 - uv.y));
  // room reflection in the glass
  col += vec3(.14, .25, .55) * exp(-length((uv - vec2(.18, .05)) * vec2(.8, 1.1)) * 2.4) * .22;
  col += vec3(1., .5, .22) * exp(-length((uv - vec2(-.56, -.03)) * vec2(1., .5)) * 5.2) * .16;
  // floor plane
  float fy = -.205 + uv.x * .005;
  float fm = smoothstep(.0014, -.0014, uv.y - fy);
  vec3 flr = vec3(.0065, .007, .015);
  float dy = max(fy - uv.y, 0.);
  // long screen reflection on polished floor, broken by the rug
  flr += vec3(.22, .4, 1.) * exp(-abs(uv.x - .21) * 3.8 / (1. + dy * 3.)) * exp(-dy * 5.4) * .34;
  flr += vec3(1., .55, .25) * exp(-length((uv - vec2(-.6, -.25)) * vec2(.8, 2.6)) * 6.) * .17;
  // rug
  vec2 rp = (uv - vec2(.35, -.44)) * vec2(1., 3.6);
  float rug = length(rp * vec2(.86, 1.)) - .62;
  float tuft = vnoise(vec3(uv * vec2(190., 240.), 1.)) * .9 + vnoise(vec3(uv * vec2(60., 120.), 3.)) * .5;
  vec3 rugC = vec3(.012, .014, .028) * (tuft * 1.3 + .35) + vec3(.17, .26, .6) * exp(-length((uv - vec2(.27, -.3)) * vec2(1., 2.5)) * 3.8) * tuft * .24;
  flr = mix(flr, rugC, smoothstep(.012, -.012, rug));
  col = mix(col, flr, fm);
  // the screen
  vec2 s = screenCoords(uv);
  float pxl = fwidth(s.x) + fwidth(s.y);
  float bez = sdRR(s, vec2(1.018, 1.03), .018);
  col += vec3(.2, .42, 1.) * exp(-max(bez, 0.) * 2.3) * .24;
  col += vec3(.33, .58, 1.) * exp(-max(bez, 0.) * 13.) * .22;
  col = mix(col, vec3(.006, .007, .012), smoothstep(pxl, -pxl, bez));
  float sc = sdRR(s, vec2(1., 1.), .004);
  if (sc < 0.) {
    vec3 ui = pow(texture(uTex, s * .5 + .5, -.6).rgb, vec3(2.2));
    col = ui * 1.28 + vec3(.012, .02, .05) * (.5 - s.y * .5);
  }
  // low media console below the screen
  float cn = sdRR(uv - vec2(.33, -.2), vec2(.24, .026), .005);
  col = mix(col, vec3(.007, .007, .012), smoothstep(.0015, -.0015, cn));
  col += vec3(1., .62, .32) * smoothstep(.003, .0, abs(uv.y + .222) - .0012) * step(abs(uv.x - .33), .23) * .55;
  col += vec3(1., .55, .28) * exp(-abs(uv.y + .232) * 34.) * step(abs(uv.x - .33), .235) * smoothstep(.0, -.09, uv.y + .222) * .2;
  // small service robot by the console: a little character in the room
  vec2 rb = uv - vec2(.615, -.262);
  float rHead = length(rb - vec2(0, .077)) - .03;
  float rBody = sdRR(rb - vec2(0, .022), vec2(.021, .027), .016);
  float rob = min(rHead, rBody);
  float mr = smoothstep(.0013, -.0013, rob);
  vec3 rbC = vec3(.05, .06, .09) + vec3(.3, .5, 1.) * sat(-(rb.x - .004) * 12.) * .22;
  col = mix(col, rbC, mr);
  float eyes = min(length((rb - vec2(-.012, .08)) * vec2(1., .84)), length((rb - vec2(.008, .08)) * vec2(1., .84))) - .0055;
  col += vec3(.35, .75, 1.) * (smoothstep(.0012, -.0012, eyes) * 3. + exp(-max(eyes, 0.) * 75.) * .55);
  col += vec3(.3, .62, 1.) * exp(-length(rb - vec2(0, .02)) * 22.) * .12;
  // ---- person in an armchair, seen from behind; all silhouette, rim-lit by the screen
  vec2 q = uv - vec2(-.2, -.13);
  float head = length((q - vec2(.016, .083)) * vec2(1., .88)) - .043;
  head = min(head, length((q - vec2(.004, .096)) * vec2(.96, 1.06)) - .041);
  head = min(head, length(q - vec2(.054, .078)) - .0075);
  float neck = sdSeg(q, vec2(.012, .05), vec2(.008, .012)) - .0135;
  float torso = sdSeg(q, vec2(-.03, -.11), vec2(-.012, -.04)) - .07;
  float shL = sdSeg(q, vec2(-.082, -.012), vec2(.06, -.008)) - .03;
  float arm = min(sdSeg(q, vec2(.062, -.012), vec2(.112, -.098)) - .023, sdSeg(q, vec2(.112, -.098), vec2(.2, -.082)) - .017);
  float pad = sdRR(q - vec2(.217, -.075), vec2(.024, .009), .007);
  float person = smin(smin(smin(smin(torso, shL, .03), neck, .018), head, .012), arm, .012);
  person = min(person, pad);
  // chair: a deep wing back and roll arm in front of the torso
  float back = sdRR((q - vec2(-.045, -.19)), vec2(.128, .135), .05);
  float wing = sdRR((q - vec2(.075, -.26)), vec2(.07, .1), .03);
  float rollArm = sdRR(q - vec2(.12, -.178), vec2(.09, .024), .024);
  float seat = sdRR(q - vec2(.03, -.33), vec2(.17, .07), .02);
  float chair = min(min(min(back, wing), rollArm), seat);
  vec2 lightDir = normalize(vec2(1., .55));
  vec3 skin = vec3(.009, .009, .015);
  // leather: soft sheen plus piping on the seams
  float nl = sat(dot(normalize(q - vec2(-.14, -.24)), lightDir));
  vec3 lth = vec3(.006, .007, .012) + vec3(.1, .18, .42) * pow(nl, 3.) * .04 * smoothstep(.11, .0, -back);
  float seamx = abs(q.x + .05) - .001;
  lth += vec3(.1, .16, .3) * smoothstep(.0014, .0, seamx) * .08 * step(back, 0.);
  float mP = smoothstep(.0014, -.0014, person);
  float mC = smoothstep(.0014, -.0014, chair);
  // a soft shadow pooled under the chair
  col *= 1. - smoothstep(.3, .0, length((uv - vec2(-.1, -.5)) * vec2(.7, 1.9))) * .75;
  col = mix(col, skin, mP);
  // rim on head, neck, shoulder
  float rimP = exp(min(person, 0.) * 260.) * mP;
  vec2 pg = vec2(dFdx(person), dFdy(person));
  float rimDir = sat(dot(normalize(pg + 1e-6), lightDir));
  rimDir = smoothstep(.1, .9, rimDir);
  col += vec3(.45, .68, 1.) * rimP * rimDir * .85;
  // hair strand texture
  col += vec3(.04, .06, .12) * smoothstep(.0, -.012, head) * vnoise(vec3(q * vec2(300., 70.), 2.)) * .18;
  col = mix(col, lth, mC);
  float rimC = exp(min(chair, 0.) * 190.) * mC;
  float rimCDir = sat(dot(normalize(vec2(dFdx(chair), dFdy(chair)) + 1e-6), lightDir));
  col += vec3(.4, .6, 1.) * rimC * rimCDir * .5;
  // controller light
  col += vec3(.3, .6, 1.) * exp(-length(q - vec2(.22, -.072)) * 90.) * .6;
  return col;
}
