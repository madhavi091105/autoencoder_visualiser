import { forwardPass } from "../core/forwardPass.js";
import { trainStep, mse } from "../core/training.js";
import { resetWeights } from "../visualization/connections.js";

// Training ki poori state aur controls. UI sirf state padhti hai aur methods bulati hai.
export function createTrainer(network, inputValues, { lr = 0.5, stepsPerFrame = 5, maxHistory = 400 } = {}) {
  const state = { running: false, started: false, epoch: 0, loss: 0, lr, outputValues: [], lossHistory: [] };

  const forward = () => (state.outputValues = forwardPass(network.layers, inputValues));

  return {
    state,

    toggle() {                       // Start / Pause / Resume
      state.running = !state.running;
      if (state.running) state.started = true;
    },

    setLearningRate(v) { state.lr = v; },

    reset() {
      resetWeights(network.connections, network.neurons);
      Object.assign(state, { running: false, started: false, epoch: 0, lossHistory: [] });
    },

    // har frame ek baar
    update() {
      if (state.running) {
        for (let k = 0; k < stepsPerFrame; k++) trainStep(network.layers, inputValues, state.lr);
        state.epoch += stepsPerFrame;
      }
      forward();
      state.loss = mse(inputValues, state.outputValues);
      if (state.running) {
        state.lossHistory.push(state.loss);
        if (state.lossHistory.length > maxHistory) state.lossHistory.shift();
      }
    },
  };
}
