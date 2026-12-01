import { createPanel } from "../utils/dom.js";
import { createLossGraph } from "./lossGraph.js";
import { PRESETS } from "../data/datasets.js";

// Training Studio panel: status, epoch, loss, LR, loss graph, input sliders
export function createMonitor(container, { network, trainer, inputValues }) {
  const { state } = trainer;

  const panel = createPanel("training-monitor", `
    <h3>Training Studio</h3>
    <div class="metric"><span>Status</span><strong data-k="status">Idle</strong></div>
    <div class="metric"><span>Neurons / Connections</span><strong>${network.neurons.length} / ${network.connections.length}</strong></div>
    <div class="metric"><span>Epochs</span><strong data-k="epoch">0</strong></div>
    <div class="metric"><span>Loss (MSE)</span><strong data-k="loss">-</strong></div>
    <div class="metric"><span>Output</span><strong data-k="out">-</strong></div>
    <div class="controls">
      <button data-k="train">Start</button>
      <button data-k="reset" class="secondary">Reset</button>
    </div>
    <div class="slider-row"><span>LR</span>
      <input data-k="lr" type="range" min="0.01" max="2" step="0.01" value="${state.lr}">
      <output data-k="lrv">${state.lr.toFixed(2)}</output></div>
    <h4>Loss graph (log scale)</h4>
    <div data-k="graph"></div>
    <h4>Input</h4>
    <select data-k="preset">${Object.keys(PRESETS).map((k) => `<option>${k}</option>`).join("")}</select>
    <div data-k="sliders"></div>
  `, container);

  const q = (k) => panel.querySelector(`[data-k="${k}"]`);
  const graph = createLossGraph(q("graph"));

  // input sliders
  const sliders = inputValues.map((v, i) => {
    const row = document.createElement("div");
    row.className = "slider-row";
    row.innerHTML = `<span>x${i}</span><input type="range" min="0" max="1" step="0.01" value="${v}"><output>${v.toFixed(2)}</output>`;
    const input = row.querySelector("input"), out = row.querySelector("output");
    input.oninput = () => { inputValues[i] = +input.value; out.textContent = inputValues[i].toFixed(2); };
    q("sliders").appendChild(row);
    return { input, out };
  });

  q("preset").onchange = (e) => {
    PRESETS[e.target.value].forEach((v, i) => {
      inputValues[i] = v;
      sliders[i].input.value = v;
      sliders[i].out.textContent = v.toFixed(2);
    });
  };

  q("train").onclick = () => trainer.toggle();
  q("reset").onclick = () => trainer.reset();
  q("lr").oninput = (e) => { trainer.setLearningRate(+e.target.value); q("lrv").textContent = (+e.target.value).toFixed(2); };

  // har frame
  function update() {
    q("train").textContent = !state.started ? "Start" : state.running ? "Pause" : "Resume";
    q("status").textContent = state.running ? "Training" : state.started ? "Paused" : "Idle";
    q("epoch").textContent = state.epoch;
    q("loss").textContent = state.loss.toFixed(5);
    q("out").textContent = state.outputValues.map((v) => v.toFixed(2)).join(", ");
    graph.draw(state.lossHistory);
  }

  return { update };
}
