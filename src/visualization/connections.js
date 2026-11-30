
import * as THREE from "three";

export function createConnections(scene, layerA, layerB) {

    const connections = [];

    const material = new THREE.LineBasicMaterial({
        color: 0x64748b,
        transparent: true,
        opacity: 0.45
    });

    // Connect every neuron in layer A
    // to every neuron in layer B

    layerA.forEach((neuronA) => {

        layerB.forEach((neuronB) => {

            const points = [
                neuronA.position.clone(),
                neuronB.position.clone()
            ];

            const geometry = new THREE.BufferGeometry()
                .setFromPoints(points);

            const line = new THREE.Line(
                geometry,
                material
            );

            scene.add(line);

            connections.push(line);

        });

    });

    return connections;
}
