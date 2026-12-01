// Network ki definition. Phase 6 mein yahi list UI se badlegi.
// cols/spacing/radius = layer ka 3D grid layout; pixels = true -> neurons image ke pixel ki tarah (grayscale) dikhte hain
export const LAYER_GAP = 2.8;

export const ARCHITECTURES = {
  image: {
    name: "64-16-2-16-64 (8x8 image)",
    layers: [
      { name: "Input (8x8)",  size: 64, color: 0x38bdf8, cols: 8, spacing: 0.34, radius: 0.12, pixels: true },
      { name: "Encoder",      size: 16, color: 0x8b5cf6, cols: 4, spacing: 0.6,  radius: 0.2 },
      { name: "Latent Space", size: 2,  color: 0xfacc15 },
      { name: "Decoder",      size: 16, color: 0xa78bfa, cols: 4, spacing: 0.6,  radius: 0.2 },
      { name: "Output (8x8)", size: 64, color: 0x38bdf8, cols: 8, spacing: 0.34, radius: 0.12, pixels: true },
    ],
  },
};
export const DEFAULT_ARCHITECTURE = "image";
