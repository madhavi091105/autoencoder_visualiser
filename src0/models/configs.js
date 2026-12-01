// Network ki definition. Phase 6 mein yahi list UI se badlegi.
export const LAYER_GAP = 2.5;

export const ARCHITECTURES = {
  default: {
    name: "4-3-2-3-4",
    layers: [
      { name: "Input Layer",  size: 4, color: 0x38bdf8 },
      { name: "Encoder",      size: 3, color: 0x8b5cf6 },
      { name: "Latent Space", size: 2, color: 0xfacc15 },
      { name: "Decoder",      size: 3, color: 0xa78bfa },
      { name: "Output Layer", size: 4, color: 0x38bdf8 },
    ],
  },
};
export const DEFAULT_ARCHITECTURE = "default";
