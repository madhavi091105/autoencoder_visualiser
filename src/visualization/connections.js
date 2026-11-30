
import * as THREE from "three";

export function createConnections(scene, layerA, layerB) {

    const connections = [];

    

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
            const weight = Number(
                (Math.random() * 2 -1).toFixed(2)
            );
            const color = weight >= 0
                ? 0x38bdf8
                : 0xf87171;
             

              
            const material = new THREE.LineBasicMaterial({
                color: 0x64748b,
                transparent: true,
                opacity: 0.25
            });

            const line = new THREE.Line(
                geometry,
                material
            );
            line.userData = {
                neuronA: neuronA,
                neuronB: neuronB,
                weight: weight
            };

            scene.add(line);

            connections.push(line);

        });

    });

    return connections;
}
