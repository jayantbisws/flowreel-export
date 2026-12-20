// Shared 3D maths for the rock and everything drawn around it. Runs in Node and in a page.
// World: x right, y up, z towards the camera. The camera sits on +z and looks at the origin.
// The same functions place the rock on the graphics processor and the drawn layer on the canvas,
// so a drawn thing at a 3D point lands exactly where the rock is.

export const CAM = { z: 6.2, fovY: 30 * Math.PI / 180, near: 0.1, far: 100 };

// 3x3 rotation matrices, row-major [r00,r01,r02, r10,...]
export const mul3 = (a, b) => { const o = new Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[3 * i + j] = a[3 * i] * b[j] + a[3 * i + 1] * b[3 + j] + a[3 * i + 2] * b[6 + j]; return o; };
export const rotX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
export const rotY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
export const rotZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
export const axisAngle = (ax, a) => { const l = Math.hypot(...ax), [x, y, z] = ax.map((v) => v / l), c = Math.cos(a), s = Math.sin(a), C = 1 - c;
  return [c + x * x * C, x * y * C - z * s, x * z * C + y * s, y * x * C + z * s, c + y * y * C, y * z * C - x * s, z * x * C - y * s, z * y * C + x * s, c + z * z * C]; };
export const apply3 = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
export const transpose3 = (m) => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];

// a pose of the rock: rotation R (3x3), position p (world), scale s
export const pose = ({ R = [1, 0, 0, 0, 1, 0, 0, 0, 1], p = [0, 0, 0], s = 1 } = {}) => ({ R, p, s });
export const toWorld = (P, o) => { const r = apply3(P.R, o); return [P.p[0] + P.s * r[0], P.p[1] + P.s * r[1], P.p[2] + P.s * r[2]]; };
export const dirToWorld = (P, d) => apply3(P.R, d);
export const toObject = (P, w) => apply3(transpose3(P.R), [(w[0] - P.p[0]) / P.s, (w[1] - P.p[1]) / P.s, (w[2] - P.p[2]) / P.s]);

// world point -> screen pixel (x, y) and distance in front of the camera (d); k = pixels per world unit at that depth
export function project(w, W, H, cam = CAM) {
  const d = cam.z - w[2], f = (H / 2) / Math.tan(cam.fovY / 2);
  return { x: W / 2 + f * w[0] / d, y: H / 2 - f * w[1] / d, d, k: f / d };
}
// screen pixel at a given distance -> world point
export function unproject(x, y, d, W, H, cam = CAM) { const f = (H / 2) / Math.tan(cam.fovY / 2); return [(x - W / 2) * d / f, -(y - H / 2) * d / f, cam.z - d]; }

// Which side of the rock a drawn point is on. Behind = further than the rock's centre: draw it under the rock.
// The rock is close to round, so a cable that wraps it outside its skin is sorted right by this alone.
export const behind = (P, w) => w[2] < P.p[2];
