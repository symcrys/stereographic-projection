// Vectors and 3×3 matrices of the Cartesian crystal frame (x ∥ a in the orthogonal systems, z ∥ c). Without DOM.

export type Vec3 = [number, number, number];
export type Mat3 = [Vec3, Vec3, Vec3];

export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const normalize = (a: Vec3): Vec3 => scale(a, 1 / Math.hypot(a[0], a[1], a[2]));
export const mulVec = (m: Mat3, v: Vec3): Vec3 => [dot(m[0], v), dot(m[1], v), dot(m[2], v)];
export const mulMat = (a: Mat3, b: Mat3) => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j])) as Mat3;
export const transpose = (a: Mat3) => [0, 1, 2].map((i) => [0, 1, 2].map((j) => a[j][i])) as Mat3;
export const det = (m: Mat3) => dot(m[0], cross(m[1], m[2]));
export const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
/** Whether two unit vectors lie on one line. */
export const sameLine = (a: Vec3, b: Vec3) => Math.abs(dot(a, b)) > 1 - 1e-6;
/** The x with rows·x = d, or null where the rows do not fix one. */
export function solve(rows: Mat3, d: Vec3): Vec3 | null {
  const n = det(rows);
  if (Math.abs(n) < 1e-9) return null;
  const [a, b, c] = rows;
  return scale(add(add(scale(cross(b, c), d[0]), scale(cross(c, a), d[1])), scale(cross(a, b), d[2])), 1 / n);
}

/** The angle between two directions, in radians. */
export const angleBetween = (a: Vec3, b: Vec3) => Math.acos(Math.max(-1, Math.min(1, dot(a, b) / length(a) / length(b))));
