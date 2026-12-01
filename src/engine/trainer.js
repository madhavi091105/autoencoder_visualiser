import { forwardPass } from "../core/forwardPass.js";
import { trainStep, mse } from "../core/training.js";
import { resetWeights } from "../visualization/connections.js";

// Training ki poori state aur controls. Har step par training set se ek random sample.
export function createTrainer(network, dataset, { lr = 0.3, stepsPerFrame = 20, maxHistory = 400 } = {}) {
  const state = {
    running: false, started: false, steps: 0, lr,
    loss: 0,           // poore training set ka average MSE
    currentLoss: 0,    // abhi dikhai ja rahe sample ka MSE
    outputValues: [],  // abhi wale sample ka reconstruction
    lossHistory: [],
  };

  return {
    state,

    toggle() {
      state.running = !state.running;
      if (state.running) state.started = true;
    },
    setLearningRate(v) { state.lr = v; },
    reset() {
      resetWeights(network.connections, network.neurons);
      Object.assign(state, { running: false, started: false, steps: 0, lossHistory: [] });
    },

    // har frame ek baar
    update() {
      const set = dataset.samples;
      if (state.running) {
        for (let k = 0; k < stepsPerFrame; k++) {
          const s = set[Math.floor(Math.random() * set.length)];
          trainStep(network.layers, s.vec, state.lr);
        }
        state.steps += stepsPerFrame;
      }

      // average loss (sab samples), phir aakhir mein current sample (taaki 3D uska dikhaye)
      state.loss = set.reduce((sum, s) => sum + mse(s.vec, forwardPass(network.layers, s.vec)), 0) / set.length;
      const cur = dataset.current;
      state.outputValues = forwardPass(network.layers, cur.vec);
      state.currentLoss = mse(cur.vec, state.outputValues);

      if (state.running) {
        state.lossHistory.push(state.loss);
        if (state.lossHistory.length > maxHistory) state.lossHistory.shift();
      }
    },
  };
}
