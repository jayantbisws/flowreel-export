// glass: a small path tracer for glossy glass objects described by distance functions.
// Build:  gcc -O3 -ffast-math -march=native -fopenmp glass.c -o glass -lm
// Use:    ./glass <object> <dark|light> <size> <samples> <yaw deg> <pitch deg> <out.pam>
// Output: RGBA. The card behind the object is seen through the glass; where the object is not, alpha is 0.
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { float x, y, z; } V;
static inline V v(float x, float y, float z) { V r = { x, y, z }; return r; }
static inline V add(V a, V b) { return v(a.x + b.x, a.y + b.y, a.z + b.z); }
static inline V sub(V a, V b) { return v(a.x - b.x, a.y - b.y, a.z - b.z); }
static inline V mul(V a, float s) { return v(a.x * s, a.y * s, a.z * s); }
static inline V had(V a, V b) { return v(a.x * b.x, a.y * b.y, a.z * b.z); }
static inline float dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline float len(V a) { return sqrtf(dot(a, a)); }
static inline V norm(V a) { return mul(a, 1.f / len(a)); }
static inline V cross(V a, V b) { return v(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x); }
static inline float mx(float a, float b) { return a > b ? a : b; }
static inline float mn(float a, float b) { return a < b ? a : b; }
static inline float cl(float a, float lo, float hi) { return a < lo ? lo : a > hi ? hi : a; }
static inline float sst(float a, float b, float x) { x = cl((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
static inline float h2(float a, float b) { return sqrtf(a * a + b * b); }
static inline float smin(float a, float b, float k) { float h = mx(k - fabsf(a - b), 0) / k; return mn(a, b) - h * h * k * 0.25f; }
static inline float smax(float a, float b, float k) { return -smin(-a, -b, k); }
static inline V rotz(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x * c + p.y * s, -p.x * s + p.y * c, p.z); }
static inline V rotx(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x, p.y * c + p.z * s, -p.y * s + p.z * c); }
static inline V roty(V p, float a) { float c = cosf(a), s = sinf(a); return v(p.x * c + p.z * s, p.y, -p.x * s + p.z * c); }

// ---------- shapes ----------
static float box(V p, float x, float y, float z, float r) { float a = fabsf(p.x) - x + r, b = fabsf(p.y) - y + r, c = fabsf(p.z) - z + r; return len(v(mx(a, 0), mx(b, 0), mx(c, 0))) + mn(mx(a, mx(b, c)), 0) - r; }
static float cylz(V p, float R, float h, float r) { float a = h2(p.x, p.y) - R + r, b = fabsf(p.z) - h + r; return h2(mx(a, 0), mx(b, 0)) + mn(mx(a, b), 0) - r; }
static float cyly(V p, float R, float h, float r) { return cylz(v(p.x, p.z, p.y), R, h, r); }
static float torz(V p, float R, float r) { return h2(h2(p.x, p.y) - R, p.z) - r; }
static float caps(V p, V a, V b, float r) { V q = sub(p, a), d = sub(b, a); float t = cl(dot(q, d) / dot(d, d), 0, 1); return len(sub(q, mul(d, t))) - r; }
static float ell(V p, V r) { V a = v(p.x / r.x, p.y / r.y, p.z / r.z), b = v(a.x / r.x, a.y / r.y, a.z / r.z); float k = len(a), m = len(b); return m < 1e-6f ? -mn(r.x, mn(r.y, r.z)) : k * (k - 1) / m; }
static float ext(float d2, float z, float h, float r) { float a = d2 + r, b = fabsf(z) - h + r; return mn(mx(a, b), 0) + h2(mx(a, 0), mx(b, 0)) - r; }
static float seg2(float x, float y, float ax, float ay, float bx, float by) { float px = x - ax, py = y - ay, dx = bx - ax, dy = by - ay, t = cl((px * dx + py * dy) / (dx * dx + dy * dy), 0, 1); return h2(px - dx * t, py - dy * t); }
// distance to an arc: centre, radius, middle direction, half opening
static float arc2(float x, float y, float R, float mid, float half) { float c = cosf(mid), s = sinf(mid), u = x * c + y * s, w = fabsf(-x * s + y * c), a = atan2f(w, u); return a < half ? fabsf(h2(x, y) - R) : h2(u - R * cosf(half), w - R * sinf(half)); }
static float coin(V p, float R, float h) { // a thick coin with a raised rim
  float d = cylz(p, R, h, 0.05f), dish = cylz(v(p.x, p.y, fabsf(p.z) - h), R * 0.76f, 0.045f, 0.03f);
  return smax(d, -dish, 0.03f);
}

// ---------- objects: dG = glass, dO = solid parts (mat 1 ivory, 2 gold) ----------
static int OBJ;
static const char *NAMES[] = { "lens", "moon", "three", "sprout", "lock", "bell", "pig" };
#define NOBJ 7
static float dG(V p) {
  switch (OBJ) {
    case 0: { // magnifying glass over a coin
      V q = rotz(sub(p, v(-0.2f, 0.28f, 0.25f)), -0.75f);
      float rim = smax(cylz(q, 0.98f, 0.17f, 0.08f), -cylz(q, 0.76f, 0.5f, 0.02f), 0.06f), lens = ell(q, v(0.8f, 0.8f, 0.2f));
      float neck = caps(q, v(0, -1.0f, 0), v(0, -1.2f, 0), 0.1f), grip = caps(q, v(0, -1.36f, 0), v(0, -2.0f, 0), 0.185f);
      return mn(mn(rim, lens), smin(neck, grip, 0.08f));
    }
    case 1: { // crescent moon with a small ball
      float a = h2(p.x, p.y) - 1.22f, b = h2(p.x - 0.56f, p.y - 0.34f) - 0.98f;
      return ext(smax(a, -b, 0.1f), p.z, 0.36f, 0.2f);
    }
    case 2: { // the figure 3 on a round base
      float x = p.x, y = p.y - 0.14f;
      float d = mn(arc2(x, y - 0.5f, 0.47f, 0.35f, 2.0f), arc2(x, y + 0.48f, 0.56f, -0.35f, 2.05f)) - 0.235f;
      return mn(ext(d, p.z, 0.36f, 0.09f), cyly(sub(p, v(0, -1.52f, 0)), 1.22f, 0.17f, 0.07f));
    }
    case 3: { // a sprout on a stack of coins
      float s = 1e9f;
      for (int i = 0; i < 3; i++) s = mn(s, cyly(sub(p, v((i == 1) * 0.09f - 0.04f, -1.42f + i * 0.32f, (i == 2) * 0.06f)), 0.95f - i * 0.05f, 0.145f, 0.055f));
      float stem = caps(p, v(0, -0.7f, 0), v(0.04f, 0.4f, 0), 0.075f), l = 1e9f;
      for (int i = 0; i < 2; i++) {
        V q = rotz(sub(p, v(i ? 0.6f : -0.56f, i ? 0.82f : 0.5f, 0)), i ? 0.62f : -0.5f);
        q.z -= 0.22f * q.x * q.x; // leaves curl
        float u = h2(q.x, q.y + 0.52f) - 0.86f, w = h2(q.x, q.y - 0.52f) - 0.86f;
        l = mn(l, ext(smax(u, w, 0.05f), q.z, 0.17f, 0.13f) * 0.85f);
      }
      return mn(s, smin(stem, l, 0.1f));
    }
    case 4: { // padlock
      float body = box(sub(p, v(0, -0.5f, 0)), 0.98f, 0.8f, 0.38f, 0.22f);
      float y = p.y - 0.52f, r = y > 0 ? fabsf(h2(p.x, y) - 0.62f) : fabsf(fabsf(p.x) - 0.62f);
      float sh = mx(h2(r, p.z) - 0.165f, -(p.y + 0.0f)); // the shackle ends inside the body
      float hole = mn(cylz(sub(p, v(0, -0.36f, 0)), 0.2f, 1, 0.02f), box(sub(p, v(0, -0.66f, 0)), 0.085f, 0.26f, 1, 0.04f));
      return mn(smax(body, -(hole - 0.0f), 0.05f), sh);
    }
    case 5: { // bell
      float y = p.y, R = 0.42f + 0.28f * sst(0.75f, 0.1f, y) + 0.46f * powf(cl((0.25f - y) / 1.15f, 0, 1), 2.2f);
      float o = smax(h2(p.x, p.z) - R, y - 0.85f, 0.5f), shell = smax(smax(o * 0.8f, -(o * 0.8f + 0.17f), 0.04f), -y - 0.86f, 0.06f);
      float knob = h2(h2(p.x, p.y - 1.06f) - 0.17f, p.z) - 0.085f;
      return mn(smin(shell, knob, 0.1f), 1e9f);
    }
    default: { // piggy bank
      V q = p; q.z = fabsf(q.z); // the pig looks to the right: x is its length
      float b = ell(sub(p, v(-0.08f, 0, 0)), v(1.14f, 0.9f, 0.86f));
      V s = sub(p, v(1.02f, 0.02f, 0)); float snout = cylz(v(s.z, s.y, s.x), 0.34f, 0.24f, 0.09f);
      b = smin(b, snout, 0.16f);
      b = smin(b, caps(q, v(0.5f, -0.6f, 0.42f), v(0.52f, -1.02f, 0.44f), 0.2f), 0.14f);
      b = smin(b, caps(q, v(-0.62f, -0.6f, 0.42f), v(-0.64f, -1.02f, 0.44f), 0.2f), 0.14f);
      V e = rotz(sub(q, v(0.52f, 0.82f, 0.42f)), -0.5f); b = smin(b, ell(e, v(0.17f, 0.3f, 0.1f)), 0.08f);
      V t = sub(p, v(-1.28f, 0.22f, 0)); b = smin(b, h2(h2(t.x, t.y) - 0.14f, t.z) - 0.05f, 0.07f);
      return smax(b, -box(sub(p, v(-0.1f, 0.95f, 0)), 0.36f, 0.2f, 0.07f, 0.03f), 0.04f);
    }
  }
}
static float dO(V p, int *m) {
  float a = 1e9f, g = 1e9f; // ivory, gold
  switch (OBJ) {
    case 0: g = coin(rotx(roty(sub(p, v(0.62f, -0.72f, -0.62f)), -0.4f), 0.1f), 0.72f, 0.12f); break;
    case 1: g = len(sub(p, v(0.6f, 0.42f, 0.05f))) - 0.3f; break;
    case 3: break;
    case 4: break;
    case 5: a = len(sub(p, v(0, -0.92f, 0))) - 0.23f; break;
    case 6: { V q = p; q.z = fabsf(q.z); a = len(sub(q, v(0.78f, 0.3f, 0.5f))) - 0.075f; g = coin(rotz(sub(p, v(-0.1f, 1.22f, 0)), 0.16f), 0.42f, 0.055f); break; }
    default: break;
  }
  *m = a < g ? 1 : 2;
  return mn(a, g);
}

// ---------- studio ----------
static int LIGHTCARD;
static V srgb(int h) { V c = v((h >> 16 & 255) / 255.f, (h >> 8 & 255) / 255.f, (h & 255) / 255.f); return v(powf(c.x, 2.2f), powf(c.y, 2.2f), powf(c.z, 2.2f)); }
static V mixv(V a, V b, float t) { return add(mul(a, 1 - t), mul(b, t)); }
static V CT, CM, CB;
static float panel(V d, V c, V u, float w, float h) { // a soft rectangular lamp in direction c
  V r = cross(u, c); float z = dot(d, c); if (z <= 0.05f) return 0;
  return sst(w, w * 0.8f, fabsf(dot(d, r) / z)) * sst(h, h * 0.8f, fabsf(dot(d, u) / z));
}
static V env(V d) {
  float y = d.y * 0.5f + 0.5f;
  V back = LIGHTCARD ? mixv(CB, CT, sst(0.2f, 0.8f, y)) : (y < 0.42f ? mixv(CB, CM, sst(0.14f, 0.42f, y)) : mixv(CM, CT, sst(0.42f, 0.66f, y)));
  V front = LIGHTCARD ? v(0.10f, 0.14f, 0.09f) : v(0.05f, 0.09f, 0.06f);
  V c = mixv(front, back, sst(0.3f, -0.35f, d.z));
  static V a, b, e, f, g, ua, ub; static int init = 0;
  if (!init) { a = norm(v(-0.25f, 1, 0.35f)); ua = norm(v(-0.2f, -0.35f, 1)); b = norm(v(-1, 0.25f, 0.45f)); ub = v(0, 1, 0); e = norm(v(1, 0.15f, 0.2f)); f = norm(v(0.45f, 0.5f, 1)); g = norm(v(0.2f, -1, 0.3f)); init = 1; }
  V up2 = norm(sub(ub, mul(b, dot(ub, b)))), up3 = norm(sub(ub, mul(e, dot(ub, e)))), up4 = norm(sub(ub, mul(f, dot(ub, f)))), up1 = norm(sub(ua, mul(a, dot(ua, a))));
  c = add(c, mul(v(1, 1, 0.97f), 7.0f * panel(d, a, up1, 0.75f, 0.28f)));
  c = add(c, mul(v(0.95f, 1, 0.93f), 5.0f * panel(d, b, up2, 0.16f, 0.9f)));
  c = add(c, mul(v(0.93f, 1, 0.72f), 4.2f * panel(d, e, up3, 0.3f, 0.9f)));
  // black cards beside the lamps draw the dark lines that make glass read as glass
  c = mul(c, 1 - 0.85f * sst(0.1f, 0.02f, fabsf(d.x - 0.62f)) * sst(-0.2f, 0.3f, d.z)); c = mul(c, 1 - 0.85f * sst(0.1f, 0.02f, fabsf(d.x + 0.55f)) * sst(-0.2f, 0.3f, d.z));
  c = add(c, mul(v(1, 1, 1), 2.6f * panel(d, f, up4, 0.12f, 0.2f)));
  c = add(c, mul(v(0.85f, 0.95f, 0.4f), 0.7f * sst(0.3f, 1, dot(d, g))));
  return c;
}

// ---------- tracing ----------
typedef struct { uint64_t s; } R;
static inline float rnd(R *r) { r->s ^= r->s << 13; r->s ^= r->s >> 7; r->s ^= r->s << 17; return (float)((r->s * 2685821657736338717ULL) >> 40) / 16777216.f; }
static V nrmG(V p) { const float e = 0.0012f; return norm(v(dG(v(p.x + e, p.y, p.z)) - dG(v(p.x - e, p.y, p.z)), dG(v(p.x, p.y + e, p.z)) - dG(v(p.x, p.y - e, p.z)), dG(v(p.x, p.y, p.z + e)) - dG(v(p.x, p.y, p.z - e)))); }
static V nrmO(V p) { const float e = 0.0012f; int m; return norm(v(dO(v(p.x + e, p.y, p.z), &m) - dO(v(p.x - e, p.y, p.z), &m), dO(v(p.x, p.y + e, p.z), &m) - dO(v(p.x, p.y - e, p.z), &m), dO(v(p.x, p.y, p.z + e), &m) - dO(v(p.x, p.y, p.z - e), &m))); }
static float YAW, PITCH;
// 0 nothing, 1 glass, 2 solid
static int march(V o, V d, int in, float *t, int *m) {
  float s = 0; int k;
  for (int i = 0; i < 220; i++) {
    V p = add(o, mul(d, s)); float g = dG(p), b = dO(p, &k); if (in) g = -g;
    if (b < 0.0006f) { *t = s; *m = k; return 2; }
    if (g < 0.0006f) { *t = s; return 1; }
    s += mx(0.0012f, mn(g, b) * 0.92f);
    if (s > 14) break;
    if (dot(p, p) > 16 && dot(p, d) > 0) break;
  }
  return 0;
}
static V view(V d) { return roty(rotx(d, PITCH), YAW); }   // camera -> object
static V unview(V d) { return rotx(roty(d, -YAW), -PITCH); } // object -> camera: the studio stays fixed while the object turns
// side 0 follows the reflection at the first surface, 1 the light going in: both are always sampled, so edges stay clean
static V trace(V o, V d, R *r, int *hit, float ior, int side) {
  V th = v(1, 1, 1), L = v(0, 0, 0); int in = 0; *hit = 0;
  const V sig = LIGHTCARD ? v(5.4f, 1.15f, 2.5f) : v(2.5f, 0.52f, 1.0f); // emerald; deeper on a pale card, which floods the glass with light
  for (int b = 0; b < 16; b++) {
    float t; int m, k = march(o, d, in, &t, &m);
    if (!k) { V e = env(unview(d)); if (b > 1) e = v(mn(e.x, 3), mn(e.y, 3), mn(e.z, 3)); return add(L, had(th, e)); }
    if (!b) *hit = 1;
    V p = add(o, mul(d, t));
    if (in) th = had(th, v(expf(-sig.x * t), expf(-sig.y * t), expf(-sig.z * t)));
    if (k == 2) {
      V n = nrmO(p); float c = mx(0, -dot(d, n)), F = 0.05f + 0.95f * powf(1 - c, 5);
      V u = norm(v(rnd(r) - 0.5f, rnd(r) - 0.5f, rnd(r) - 0.5f));
      if (m == 2) { th = had(th, mixv(v(0.98f, 0.8f, 0.28f), v(1, 1, 1), F)); d = norm(add(sub(d, mul(n, 2 * dot(d, n))), mul(u, 0.1f * rnd(r)))); }
      else if (rnd(r) < F) d = sub(d, mul(n, 2 * dot(d, n)));
      else { th = had(th, v(0.93f, 0.94f, 0.86f)); d = norm(add(n, mul(u, 0.98f))); }
      o = add(p, mul(n, 0.003f));
      // a solid part inside glass keeps the ray inside
    } else {
      V n = nrmG(p); if (in) n = mul(n, -1);
      float c = mx(0, -dot(d, n)), e = in ? ior : 1 / ior, s2 = e * e * (1 - c * c), F = 1;
      if (s2 < 1) { float ct = sqrtf(1 - s2), a = in ? ior : 1, q = in ? 1 : ior, rs = (a * c - q * ct) / (a * c + q * ct), rp = (a * ct - q * c) / (a * ct + q * c); F = 0.5f * (rs * rs + rp * rp); }
      int refl; if (!b && s2 < 1) { refl = !side; th = mul(th, 2 * (refl ? F : 1 - F)); } else refl = rnd(r) < F;
      if (refl) { d = norm(add(d, mul(n, 2 * c))); o = add(p, mul(n, 0.003f)); }
      else { d = norm(add(mul(d, e), mul(n, e * c - sqrtf(1 - s2)))); o = sub(p, mul(n, 0.003f)); in = !in; }
    }
    if (b > 5) { float q = mx(th.x, mx(th.y, th.z)); if (q < 0.02f || rnd(r) > mn(1, q + 0.2f)) return L; th = mul(th, 1 / mn(1, q + 0.2f)); }
  }
  return L;
}
static float tone(float x) { x *= 1.05f; x = (x * (2.51f * x + 0.03f)) / (x * (2.43f * x + 0.59f) + 0.14f); return powf(cl(x, 0, 1), 1 / 2.2f); } // filmic curve

int main(int n, char **a) {
  if (n < 8) { fprintf(stderr, "usage: glass <lens|moon|three|sprout|lock|bell|pig> <dark|light> <size> <samples> <yaw> <pitch> <out.pam>\n"); return 2; }
  OBJ = -1; for (int i = 0; i < NOBJ; i++) if (!strcmp(a[1], NAMES[i])) OBJ = i;
  if (OBJ < 0) { fprintf(stderr, "unknown object %s\n", a[1]); return 2; }
  LIGHTCARD = !strcmp(a[2], "light");
  if (LIGHTCARD) { CT = srgb(0xfdf8b4); CM = CT; CB = srgb(0xf3ee9a); } else { CT = srgb(0x050604); CM = srgb(0x3d4a14); CB = srgb(0xd9e08a); }
  int S = atoi(a[3]), N = atoi(a[4]); YAW = atof(a[5]) * 0.0174533f; PITCH = atof(a[6]) * 0.0174533f;
  uint8_t *px = malloc((size_t)S * S * 4);
#pragma omp parallel for schedule(dynamic, 4)
  for (int j = 0; j < S; j++) for (int i = 0; i < S; i++) {
    R r = { 0x9E3779B97F4A7C15ULL ^ ((uint64_t)(j * S + i + 1) * 0xD1B54A32D192ED03ULL) }; for (int k = 0; k < 4; k++) rnd(&r);
    V c = v(0, 0, 0); int cov = 0;
    for (int k = 0; k < N; k++) {
      float x = ((i + rnd(&r)) / S * 2 - 1) * 0.262f, y = (1 - (j + rnd(&r)) / S * 2) * 0.262f; int h;
      V o = view(v(0, -0.12f, 8)), d = view(norm(v(x, y, -1)));
      V s = trace(o, d, &r, &h, 1.47f, k & 1);
      if (!h) continue;
      if (!(s.x + s.y + s.z < 1e6f)) continue;
      cov++; c = add(c, s);
    }
    uint8_t *q = px + ((size_t)j * S + i) * 4; float w = cov ? 1.f / cov : 0;
    q[0] = tone(c.x * w) * 255 + 0.5f; q[1] = tone(c.y * w) * 255 + 0.5f; q[2] = tone(c.z * w) * 255 + 0.5f; q[3] = 255.f * cov / N + 0.5f;
  }
  FILE *f = fopen(a[7], "wb"); if (!f) { perror(a[7]); return 1; }
  fprintf(f, "P7\nWIDTH %d\nHEIGHT %d\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n", S, S);
  fwrite(px, 4, (size_t)S * S, f); fclose(f);
  return 0;
}
