import { ARCHITECTURES, DEFAULT_ARCHITECTURE } from "./models/configs.js";
import { DEFAULT_INPUT } from "./data/datasets.js";

import { createScene } from "./visualization/scene.js";
import { addActivationLabels, updateNeuronVisuals } from "./visualization/labels.js";
import { colorConnections } from "./visualization/connections.js";
import { createPicker } from "./visualization/picking.js";

import { buildNetwork } from "./engine/network.js";
import { createTrainer } from "./engine/trainer.js";
import { startLoop } from "./engine/loop.js";

import { createMonitor } from "./ui/monitor.js";
import { createInspector } from "./ui/inspector.js";

import "./styles/main.css";

// 1. Scene + network + trainer
const container = document.querySelector("#visualization");
const view = createScene(container);
const network = buildNetwork(view.scene, ARCHITECTURES[DEFAULT_ARCHITECTURE]);
const inputValues = [...DEFAULT_INPUT];
const trainer = createTrainer(network, inputValues);

addActivationLabels(network.neurons);

// 2. UI panels
const inspector = createInspector(container, network);
const monitor = createMonitor(container, { network, trainer, inputValues });

// 3. Neuron select (click)
let selected = null;
const picker = createPicker({
  renderer: view.renderer,
  camera: view.camera,
  neurons: network.neurons,
  onSelect(neuron) {
    selected = neuron;
    colorConnections(network.connections, selected);
    inspector.show(neuron);
  },
});

// 4. Loop
trainer.update();
colorConnections(network.connections);

let frame = 0;
startLoop(() => {
  trainer.update();
  if (frame++ % 6 === 0) {
    colorConnections(network.connections, selected);
    inspector.refresh();
  }
  updateNeuronVisuals(network.neurons, picker.hovered, selected);
  monitor.update();
  view.render();
});
