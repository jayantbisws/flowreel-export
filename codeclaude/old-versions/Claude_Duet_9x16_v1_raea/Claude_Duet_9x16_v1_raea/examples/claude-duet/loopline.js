// The centre line of the Duet mark's hand-drawn line, read from the logo (units of its 162 x 162 icon box).
// It runs left to right: a tail, the first loop (up the left side, over, down the right, crossing itself),
// a dip, the second, larger loop, and the rising tail. Width of the real stroke: about 6.3 units.
const RAW = [
  [17, 99], [24, 100.5], [31, 101.5], [38, 100.5], [44, 98], [49, 94.5], [50.5, 91],
  [48.5, 85], [48, 78], [50, 71], [54, 65], [59, 61.5], [63.5, 62], [66.3, 66], [66, 72], [63.5, 78.5], [60, 84.5], [56.5, 89.5], [54, 93.5],
  [57, 97], [62, 100], [68, 102.3], [75, 103], [82, 102.3], [86, 100.3],
  [83.5, 94.5], [82, 87], [82.5, 79], [85, 71], [89, 65], [94, 62], [99.5, 61.5], [104, 64], [106.5, 69], [106.5, 76], [104, 82.5], [100, 88.5], [96, 94], [93, 98],
  [97, 101.5], [103, 103.8], [110, 105], [117, 105], [124, 103.5], [130, 100], [136, 95], [141, 90.5], [145.5, 85.5],
];
// compared over the real mark: the read points sit about one unit up and left of its centre
export const LOOP = RAW.map(([x, y]) => [x + 0.8, y + 1.1]);
export const LOOP_WIDTH = 6.9;
