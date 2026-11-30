
import * as THREE from "three";

// Create one neuron
export function createNeuron(position, color = 0x8b5cf6) {
    const geometry = new THREE.SphereGeometry(0.18, 32, 32);

    const material = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.35,
        metalness: 0.2,
        emissive: color,
        emissiveIntensity: 0.15
    });

    const neuron = new THREE.Mesh(geometry, material);

    neuron.position.set(
        position.x,
        position.y,
        position.z
    );

    return neuron;
}


// Create a complete neural network layer
export function createLayer(scene, neuronCount, xPosition, color,layerName = "Layer") {
    const neurons = [];

    const spacing = 1.2;

    for (let i = 0; i < neuronCount; i++) {

        const yPosition =
            (neuronCount - 1) * spacing / 2 - i * spacing;

        const neuron = createNeuron(
            {
                x: xPosition,
                y: yPosition,
                z: 0
            },
            color
        );
        neuron.userData = {
            neuronIndex: i + 1,
            layerName: layerName,
            originalColor: color
        };

        scene.add(neuron);

        neurons.push(neuron);
    }

    return neurons;
}
