
import { forwardPass } from "./forwardPass.js";

export function trainStep(
  inputLayer,
  encoderLayer,
  latentLayer,
  decoderLayer,
  outputLayer,
  allConnections,
  inputValues,
  learningRate = 0.1
) {
  const layers = [
    inputLayer,
    encoderLayer,
    latentLayer,
    decoderLayer,
    outputLayer
  ];

export function trainAutoencoder(
    inputLayer,
    encoderLayer,
    latentLayer,
    decoderLayer,
    outputLayer,
    allConnections,
    inputValues,
    epochs = 100,
    learningRate = 0.1
  ) {
    const lossHistory = [];
  
    for (let epoch = 0; epoch < epochs; epoch++) {
      const loss = trainStep(
        inputLayer,
        encoderLayer,
        latentLayer,
        decoderLayer,
        outputLayer,
        allConnections,
        inputValues,
        learningRate
      );
  
      lossHistory.push(loss);
    }
  
    return {
      lossHistory,
      finalLoss: lossHistory[lossHistory.length - 1]
    };
  }
  


  // 1. Forward propagation
  const outputs = forwardPass(
    inputLayer,
    encoderLayer,
    latentLayer,
    decoderLayer,
    outputLayer,
    allConnections,
    inputValues
  );

  // 2. Calculate MSE
  let loss = 0;

  outputs.forEach((output, index) => {
    loss += (output - inputValues[index]) ** 2;
  });

  loss /= outputs.length;

  // 3. Calculate output layer gradients
  const deltas = [];

  const outputDeltas = outputLayer.map((neuron, index) => {
    const activation = neuron.userData.activation;
    const error = 2 * (activation - inputValues[index]) / outputs.length;

    return error * activation * (1 - activation);
  });

  deltas[4] = outputDeltas;

  // 4. Backpropagation through hidden layers
  for (let layerIndex = 3; layerIndex >= 1; layerIndex--) {
    const currentLayer = layers[layerIndex];
    const nextLayer = layers[layerIndex + 1];

    deltas[layerIndex] = currentLayer.map(neuron => {
      let gradientSum = 0;

      allConnections.forEach(connection => {
        if (connection.userData.neuronA === neuron) {
          const nextNeuron = connection.userData.neuronB;
          const nextIndex = nextLayer.indexOf(nextNeuron);

          if (nextIndex !== -1) {
            gradientSum +=
              connection.userData.weight *
              deltas[layerIndex + 1][nextIndex];
          }
        }
      });

      const activation = neuron.userData.activation;

      return gradientSum * activation * (1 - activation);
    });
  }

  // 5. Update weights
  allConnections.forEach(connection => {
    const source = connection.userData.neuronA;
    const target = connection.userData.neuronB;

    const targetLayerIndex = layers.findIndex(layer =>
      layer.includes(target)
    );

    const targetIndex = layers[targetLayerIndex].indexOf(target);

    connection.userData.weight -=
      learningRate *
      source.userData.activation *
      deltas[targetLayerIndex][targetIndex];
  });

  // 6. Update biases
  for (let i = 1; i < layers.length; i++) {
    layers[i].forEach((neuron, index) => {
      neuron.userData.bias ??= 0;

      neuron.userData.bias -=
        learningRate * deltas[i][index];
    });
  }

  return loss;
}
