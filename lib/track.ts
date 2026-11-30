// Hand-picked control points for the racing line: an original circuit
// layout (not a real track). Closed loop, run anticlockwise:
//   long main straight → fast sweeping T1 → chicane up the right side →
//   top straight → a tight hairpin dive into the infield → top-left corner →
//   back straight down the left → final corner onto the main straight.
// Pairs of points pin the straights; clustered points make tight corners.
// Z gives gentle elevation so it reads as 3D, not a flat outline.

const RAW: ReadonlyArray<readonly [number, number, number]> = [
  [-2.6, -1.5, 0.0], // main straight
  [-0.4, -1.52, 0.02],
  [1.8, -1.5, 0.06],
  [2.6, -1.35, 0.1], // T1, fast right-hander
  [3.0, -0.8, 0.16],
  [2.9, -0.1, 0.22],
  [2.3, 0.2, 0.26], // chicane
  [2.75, 0.65, 0.26],
  [2.85, 1.25, 0.22],
  [2.6, 1.75, 0.16], // top-right corner
  [2.0, 1.88, 0.1],
  [0.6, 1.85, 0.0], // top straight
  [0.1, 1.6, -0.06],
  [-0.3, 0.9, -0.14], // dive into the infield
  [-0.9, 0.7, -0.2], // hairpin
  [-1.1, 1.2, -0.2],
  [-1.3, 1.7, -0.16],
  [-2.0, 1.9, -0.12], // top-left
  [-2.9, 1.6, -0.08],
  [-3.15, 0.8, -0.05], // back straight
  [-3.1, -0.4, -0.02],
  [-3.0, -1.2, 0.0], // final corner
];

// Centre the layout on the origin so it spins around its own middle.
const xs = RAW.map((p) => p[0]);
const ys = RAW.map((p) => p[1]);
const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
const cy = (Math.min(...ys) + Math.max(...ys)) / 2;

export const TRACK_POINTS = RAW.map(([x, y, z]) => [x - cx, y - cy, z] as const);

/** Width of the layout in local units, used to fit it to the viewport. */
export const TRACK_WIDTH = Math.max(...xs) - Math.min(...xs);
