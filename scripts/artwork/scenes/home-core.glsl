// The landing image: a luminous core inside concentric rings, floating in deep blue space.
vec3 scene(vec2 uv, vec2 frag) {
  vec3 col = vec3(.004, .007, .018);
  float r = length(uv);
  // nebula haze
  float n = fbm(vec3(uv * 2.2, 3.), 6);
  col += mix(vec3(.02, .05, .2), vec3(.1, .03, .22), sat(uv.x + .5)) * pow(n, 2.4) * 1.5 * exp(-r * 1.1);
  // ambient bloom
  col += vec3(.08, .2, .7) * exp(-r * 4.2) * .55;
  col += vec3(.3, .12, .75) * exp(-r * 1.7) * .13;
  // tilted concentric rings with broken arcs that read as orbits of data
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float R = .15 + fi * .078;
    vec2 q = uv * rot(.18);
    q.y *= 1. + fi * .012;
    float d = abs(length(q) - R);
    float seg = sin(atan(q.y, q.x) * (2. + fi) + fi * 1.9);
    float arc = smoothstep(-.35, .25, seg);
    vec3 c = mix(vec3(.3, .62, 1.), vec3(.56, .36, 1.), fi / 6.);
    float fade = 1. - fi / 8.;
    col += c * exp(-d * 650.) * (.2 + .95 * arc) * fade;
    col += c * exp(-d * 48.) * .028 * fade;
    // nodes riding each ring
    for (int k = 0; k < 4; k++) {
      float th = h11(fi * 7. + float(k)) * 6.283;
      vec2 np = vec2(cos(th), sin(th)) * R;
      float nd = length(q - np);
      col += mix(vec3(.75, .9, 1.), c, .35) * (exp(-nd * 300.) * 1.6 + exp(-nd * 42.) * .05) * step(.3, h11(fi + float(k) * 3.));
    }
  }
  // core
  col += vec3(.75, .88, 1.) * exp(-r * r * 900.) * 1.5;
  col += vec3(.3, .55, 1.) * exp(-r * 19.) * .55;
  float sh = fbm(vec3(uv * 26., 1.), 4);
  col += vec3(.35, .55, 1.) * smoothstep(.095, .03, r) * pow(sh, 2.) * 1.5;
  // starfield
  for (int l = 0; l < 2; l++) {
    vec2 g = uv * (l == 0 ? 42. : 90.) + float(l) * 9.;
    vec2 id = floor(g);
    if (h21(id) > .94) {
      float d = length(fract(g) - h22(id));
      col += vec3(.65, .78, 1.) * exp(-d * d * 240.) * h21(id + 3.) * .42;
    }
  }
  return col;
}
