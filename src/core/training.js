import { forwardPass } from "./forwardPass.js";

export const mse = (target, output) =>
  target.reduce((s, t, i) => s + (t - output[i]) ** 2, 0) / target.length;

// Ek step: forward -> galti -> peeche se weights/biases hilao. Step se pehle ka loss return karta hai.
export function trainStep(layers, inputValues, lr) {
  const output = forwardPass(layers, inputValues);
  const loss = mse(inputValues, output);
  const last = layers[layers.length - 1];

  // output layer ki galti (sigmoid slope = a * (1 - a))
  let deltas = last.map((n, i) => {
    const a = n.userData.activation;
    return (a - inputValues[i]) * a * (1 - a);
  });

  for (let l = layers.length - 1; l >= 1; l--) {
    const prev = layers[l - 1];
    const acc = Array(prev.length).fill(0);

    layers[l].forEach((n, j) => {
      const d = deltas[j];
      n.userData.incoming.forEach(({ line, from }) => {
        const i = from.userData.neuronIndex;
        acc[i] += line.userData.weight * d;                        // galti peeche bhejo (purane weight se)
        line.userData.weight -= lr * d * from.userData.activation; // phir weight hilao
      });
      n.userData.bias -= lr * d;
    });

    deltas = prev.map((n, i) => {
      const a = n.userData.activation;
      return acc[i] * a * (1 - a);
    });
  }
  return loss;
}

// Kai epochs ek saath
export function trainAutoencoder(layers, inputValues, epochs = 100, lr = 0.5) {
  const lossHistory = [];
  for (let e = 0; e < epochs; e++) lossHistory.push(trainStep(layers, inputValues, lr));
  const output = forwardPass(layers, inputValues);
  return { finalLoss: mse(inputValues, output), lossHistory };
}
