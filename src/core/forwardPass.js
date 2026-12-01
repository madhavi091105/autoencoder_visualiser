export const sigmoid = (v) => 1 / (1 + Math.exp(-v));

// layers = [inputLayer, ...hidden, outputLayer]. Activations userData.activation mein save hote hain.
export function forwardPass(layers, inputValues) {
  layers[0].forEach((n, i) => (n.userData.activation = inputValues[i]));

  layers.slice(1).forEach((layer) => {
    layer.forEach((n) => {
      const sum = n.userData.incoming.reduce(
        (s, { line, from }) => s + line.userData.weight * from.userData.activation,
        n.userData.bias
      );
      n.userData.activation = sigmoid(sum);
    });
  });

  return layers[layers.length - 1].map((n) => n.userData.activation);
}
