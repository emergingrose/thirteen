import { Skia } from '@shopify/react-native-skia';

/**
 * A folded piece of paper that burns from its bottom edge up.
 * progress: 0 whole, 1 gone. lit: 0 smouldering, 1 in full flame.
 */
export const burnShader = Skia.RuntimeEffect.Make(`
uniform float2 origin;
uniform float2 size;
uniform float progress;
uniform float lit;
uniform float time;

float hash(float2 p) {
  p = fract(p * float2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + float2(1, 0)), f.x),
    mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), f.x),
    f.y);
}

float fbm(float2 p) {
  return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.3 + noise(p * 4.3 + 2.9) * 0.15;
}

// How far above the paper's bottom edge the fire has reached at this x, in paper heights.
float burnLine(float x) {
  return mix(-0.3, 1.3, progress) + (fbm(float2(x * 0.035, 3.7)) - 0.5) * 0.55;
}

half4 main(float2 xy) {
  float2 q = (xy - origin) / size;
  float fromBottom = 1.0 - q.y;

  // Paper, folded in half with the crease down the middle.
  float2 edge = min(xy - origin, origin + size - xy);
  float inside = smoothstep(0.0, 1.0, min(edge.x, edge.y));
  float crease = q.x - 0.5;
  float3 paper = mix(float3(1.0, 0.973, 0.953), float3(0.945, 0.886, 0.855), smoothstep(-0.004, 0.004, crease));
  paper += 0.05 * exp(-abs(crease) * 40.0) * sign(-crease);
  paper += (noise(xy * 0.9) - 0.5) * 0.025;

  float line = burnLine(xy.x);
  float ahead = fromBottom - line + (noise(xy * 0.25) - 0.5) * 0.05;
  float started = smoothstep(0.0, 0.04, progress);
  float3 scorched = mix(float3(0.07, 0.05, 0.08), float3(0.45, 0.27, 0.2), smoothstep(0.02, 0.14, ahead));
  paper = mix(paper, mix(scorched, paper, smoothstep(0.08, 0.34, ahead)), started);
  float ember = exp(-abs(ahead) * 45.0) * started * (0.45 + 0.55 * lit) * (0.7 + 0.3 * noise(xy * 0.1 + time * 2.0));
  paper += float3(1.0, 0.42, 0.1) * ember * 1.4;
  float alpha = inside * mix(1.0, smoothstep(-0.02, 0.0, ahead), started);

  // Flames stand on the burn line and lean on noise that scrolls upward.
  float lineY = origin.y + size.y * (1.0 - max(line, 0.0));
  float sides = smoothstep(-0.02, 0.14, q.x) * smoothstep(1.02, 0.86, q.x);
  float height = (55.0 + 95.0 * fbm(float2(xy.x * 0.022, time * 0.9))) * lit * sides
    * smoothstep(-0.12, 0.1, line) * smoothstep(1.12, 0.8, line);
  float rise = (lineY + 5.0 - xy.y) / max(height, 1.0);
  float turbulence = fbm(float2(xy.x * 0.045, xy.y * 0.028 + time * 2.6));
  float flame = (1.0 - rise) * 1.15 - turbulence * 0.95;
  flame = smoothstep(0.0, 0.55, flame) * smoothstep(-0.04, 0.05, rise) * step(4.0, height);
  float3 fire = mix(float3(0.88, 0.22, 0.06), float3(1.0, 0.5, 0.12), smoothstep(0.15, 0.65, flame));
  fire = mix(fire, float3(1.0, 0.82, 0.38), smoothstep(0.7, 1.0, flame));

  // Warm light around the fire.
  float fireY = origin.y + size.y * (1.0 - clamp(progress, 0.0, 1.0));
  float2 toFire = (xy - float2(origin.x + size.x * 0.5, fireY - 30.0)) / float2(size.x * 0.75, 150.0);
  float glow = 0.3 * exp(-dot(toFire, toFire) * 3.0) * lit * smoothstep(0.0, 0.2, progress) * smoothstep(1.0, 0.75, progress)
    * smoothstep(origin.y + size.y + 18.0, origin.y + size.y - 50.0, xy.y);

  float sparks = 0.0;
  for (int i = 0; i < 10; i++) {
    float seed = float(i);
    float life = fract(time * (0.35 + 0.3 * hash(float2(seed, 1.0))) + hash(float2(seed, 2.0)));
    float2 spark = float2(
      origin.x + size.x * (0.1 + 0.8 * hash(float2(seed, 3.0))) + sin(life * 9.0 + seed) * 10.0,
      fireY - life * 190.0);
    sparks += smoothstep(2.4, 0.6, distance(xy, spark)) * (1.0 - life);
  }
  sparks *= lit * smoothstep(0.05, 0.2, progress) * smoothstep(1.0, 0.85, progress);

  float3 color = paper * alpha;
  // Glow and sparks only show against the sky; added to paper or flame they'd wash out.
  float open = (1.0 - alpha) * (1.0 - flame);
  color = mix(color, fire, flame * 0.92) + (float3(1.0, 0.5, 0.2) * glow + float3(0.95, 0.4, 0.1) * sparks) * open;
  float coverage = clamp(max(max(alpha, flame * 0.92), max(glow, sparks)), 0.0, 1.0);
  // Premultiplied: raise coverage to the brightest channel, since clipping red would turn fire green.
  coverage = clamp(max(coverage, max(color.r, max(color.g, color.b))), 0.0, 1.0);
  return half4(half3(min(color, float3(1.0))), half(coverage));
}
`)!;
