import { LIBRARY } from "./images.js";

// Training set: sample = { name, vec (64 numbers) }. UI version badalne par list refresh karti hai.
export const DEFAULT_SAMPLES = () => ["Smiley", "Heart", "Digit 7"].map((name) => ({ name, vec: LIBRARY[name]() }));

export function createDataset(samples) {
  const ds = {
    samples,
    index: 0,          // abhi dikhai jaane wala sample
    version: 0,
    get current() { return ds.samples[ds.index]; },
    select(i) { ds.index = i; ds.version++; },
    add(name, vec) { ds.samples.push({ name, vec }); ds.index = ds.samples.length - 1; ds.version++; },
    remove(i) {
      if (ds.samples.length <= 1) return;
      ds.samples.splice(i, 1);
      ds.index = Math.min(ds.index, ds.samples.length - 1);
      ds.version++;
    },
  };
  return ds;
}
