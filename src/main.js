import { ARCHITECTURES, DEFAULT_ARCHITECTURE } from "./models/configs.js";
import { createDataset, DEFAULT_SAMPLES } from "./data/datasets.js";

import { createScene } from "./visualization/scene.js";
import { addActivationLabels, updateNeuronVisuals } from "./visualization/labels.js";
import { colorConnections } from "./visualization/connections.js";
import { createPicker } from "./visualization/picking.js";

import { buildNetwork } from "./engine/network.js";
import { createTrainer } from "./engine/trainer.js";
import { startLoop } from "./engine/loop.js";

import { createMonitor } from "./ui/monitor.js";
import { createInspector } from "./ui/inspector.js";
import { createImagePanel } from "./ui/imagePanel.js";
import { createPanel } from "./utils/dom.js";

import "./styles/main.css";

// 1. Scene + network + data + trainer
const container = document.querySelector("#visualization");
const view = createScene(container);
const network = buildNetwork(view.scene, ARCHITECTURES[DEFAULT_ARCHITECTURE]);
const dataset = createDataset(DEFAULT_SAMPLES());
const trainer = createTrainer(network, dataset);

addActivationLabels(network.neurons);

// 2. UI panels (left: training, right: inspector + image reconstruction)
const monitor = createMonitor(container, { network, trainer, dataset });
const rightCol = createPanel("right-col", "", container);
const inspector = createInspector(rightCol, network);
const imagePanel = createImagePanel(rightCol, { trainer, dataset });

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
  imagePanel.update();
  view.render();
});
