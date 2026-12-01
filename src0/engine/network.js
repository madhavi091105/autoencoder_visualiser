import { createLayer } from "../visualization/neurons.js";
import { createConnections } from "../visualization/connections.js";
import { LAYER_GAP } from "../models/configs.js";

// architecture config se poora network (layers + neurons + connections) banao
export function buildNetwork(scene, architecture) {
  const n = architecture.layers.length;

  const layers = architecture.layers.map((cfg, i) =>
    createLayer(scene, cfg.size, (i - (n - 1) / 2) * LAYER_GAP, cfg.color, cfg.name)
  );

  const connections = [];
  for (let i = 0; i < n - 1; i++) connections.push(...createConnections(scene, layers[i], layers[i + 1]));

  return { layers, neurons: layers.flat(), connections };
}
