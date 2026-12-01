import { createPanel } from "../utils/dom.js";
import { createLossGraph } from "./lossGraph.js";

// Training Studio panel: status, steps, loss, LR, loss graph
export function createMonitor(container, { network, trainer, dataset }) {
  const { state } = trainer;

  const panel = createPanel("training-monitor", `
    <h3>Training Studio</h3>
    <div class="metric"><span>Status</span><strong data-k="status">Idle</strong></div>
    <div class="metric"><span>Neurons / Connections</span><strong>${network.neurons.length} / ${network.connections.length}</strong></div>
    <div class="metric"><span>Training samples</span><strong data-k="samples">0</strong></div>
    <div class="metric"><span>Steps</span><strong data-k="steps">0</strong></div>
    <div class="metric"><span>Loss (train set)</span><strong data-k="loss">-</strong></div>
    <div class="controls">
      <button data-k="train">Start</button>
      <button data-k="reset" class="secondary">Reset</button>
    </div>
    <div class="slider-row"><span>LR</span>
      <input data-k="lr" type="range" min="0.05" max="3" step="0.05" value="${state.lr}">
      <output data-k="lrv">${state.lr.toFixed(2)}</output></div>
    <h4>Loss graph (log scale)</h4>
    <div data-k="graph"></div>
  `, container);

  const q = (k) => panel.querySelector(`[data-k="${k}"]`);
  const graph = createLossGraph(q("graph"));

  q("train").onclick = () => trainer.toggle();
  q("reset").onclick = () => trainer.reset();
  q("lr").oninput = (e) => { trainer.setLearningRate(+e.target.value); q("lrv").textContent = (+e.target.value).toFixed(2); };

  function update() {
    q("train").textContent = !state.started ? "Start" : state.running ? "Pause" : "Resume";
    q("status").textContent = state.running ? "Training" : state.started ? "Paused" : "Idle";
    q("samples").textContent = dataset.samples.length;
    q("steps").textContent = state.steps;
    q("loss").textContent = state.loss.toFixed(5);
    graph.draw(state.lossHistory);
  }
  return { update };
}
