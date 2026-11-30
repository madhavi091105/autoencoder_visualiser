
// Sigmoid activation function
export function sigmoid(x) {
    return 1 / (1 + Math.exp(-x));
}


// Forward propagation
export function forwardPass(
    inputLayer,
    encoderLayer,
    latentLayer,
    decoderLayer,
    outputLayer,
    allConnections,
    inputValues
) {

    const layers = [
        inputLayer,
        encoderLayer,
        latentLayer,
        decoderLayer,
        outputLayer
    ];

    // Assign input values to input neurons
    inputLayer.forEach((neuron, index) => {
        neuron.userData.activation = inputValues[index];
    });

    // Process each layer
    for (let i = 1; i < layers.length; i++) {

        const previousLayer = layers[i - 1];
        const currentLayer = layers[i];

        currentLayer.forEach((neuron) => {

            let weightedSum = 0;

            // Initialize bias if not present
            if (typeof neuron.userData.bias !== "number") {
                neuron.userData.bias = 0;
            }

            // Find incoming connections
            const incomingConnections = allConnections.filter(
                line => line.userData.neuronB === neuron
            );

            incomingConnections.forEach((line) => {

                const sourceNeuron = line.userData.neuronA;

                // Initialize weight if missing
                if (typeof line.userData.weight !== "number") {
                    line.userData.weight =
                        Math.random() * 2 - 1;
                }

                weightedSum +=
                    sourceNeuron.userData.activation *
                    line.userData.weight;
            });

            // Add bias
            const z = weightedSum + neuron.userData.bias;

            // Apply activation function
            neuron.userData.activation = sigmoid(z);

        });
    }

    // Return output neuron activations
    return outputLayer.map(
        neuron => neuron.userData.activation
    );
}
