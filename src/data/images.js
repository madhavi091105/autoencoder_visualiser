// 8x8 grayscale tasveerein: built-in library + uploaded image ko vector mein badalna
const N = 8;
const fromRows = (rows) => rows.join("").split("").map((c) => (c === "#" ? 1 : 0));

const blob = (cx, cy) => {
  const o = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o.push(Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / 1.5));
  return o;
};

// 0-9 ke 5x7 bitmap
const GL = [[14,17,19,21,25,17,14],[4,12,4,4,4,4,14],[14,17,1,2,4,8,31],[30,1,1,14,1,1,30],[2,6,10,18,31,2,2],
            [31,16,30,1,1,17,14],[6,8,16,30,17,17,14],[31,1,2,4,8,8,8],[14,17,17,14,17,17,14],[14,17,17,15,1,2,12]];
const digit = (d) => {
  const o = Array(64).fill(0);
  GL[d].forEach((row, y) => { for (let x = 0; x < 5; x++) if ((row >> (4 - x)) & 1) o[y * 8 + x + 1] = 1; });
  return o;
};

// naam -> vector banane wala function
export const LIBRARY = {
  Smiley: () => fromRows(["..####..", ".#....#.", "#.#..#.#", "#......#", "#.#..#.#", "#..##..#", ".#....#.", "..####.."]),
  Heart: () => fromRows([".##..##.", "########", "########", "########", ".######.", "..####..", "...##...", "........"]),
  Cross: () => fromRows(["...##...", "...##...", "...##...", "########", "########", "...##...", "...##...", "...##..."]),
  Checker: () => Array.from({ length: 64 }, (_, i) => ((i % 8) + Math.floor(i / 8)) % 2),
  Gradient: () => Array.from({ length: 64 }, (_, i) => (i % 8) / 7),
  Blob: () => blob(3, 4),
  ...Object.fromEntries(Array.from({ length: 10 }, (_, d) => [`Digit ${d}`, () => digit(d)])),
};

// Image ko 8x8 grayscale vector (64 numbers, 0..1) mein badlo: centre square crop + contrast stretch
export function imageToVector(img) {
  const c = document.createElement("canvas");
  c.width = c.height = N;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  const s = Math.min(img.width, img.height);
  ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, N, N);
  const { data } = ctx.getImageData(0, 0, N, N);

  const g = [];
  for (let i = 0; i < N * N; i++) {
    const a = data[i * 4 + 3] / 255;                                       // transparent = safed
    const lum = (0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2]) / 255;
    g.push(lum * a + (1 - a));
  }
  const lo = Math.min(...g), hi = Math.max(...g);
  return hi - lo < 0.05 ? g : g.map((v) => (v - lo) / (hi - lo));
}

export function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { const v = imageToVector(img); URL.revokeObjectURL(url); resolve(v); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Image load nahi hui")); };
    img.src = url;
  });
}
