import * as THREE from "three";
import { randomWeight } from "../utils/random.js";

const ORANGE = new THREE.Color(0xd9622b);
const BLUE = new THREE.Color(0x2b6fd9);
const YELLOW = new THREE.Color(0xfacc15);
const GREY = new THREE.Color(0x64748b);

// layerA ke har neuron se layerB ke har neuron tak ek line (= ek weight)
export function createConnections(scene, layerA, layerB) {
  const lines = [];

  layerA.forEach((a) => {
    layerB.forEach((b) => {
      const geometry = new THREE.BufferGeometry().setFromPoints([a.position, b.position]);
      const material = new THREE.LineBasicMaterial({ color: GREY, transparent: true, opacity: 0.35 });
      const line = new THREE.Line(geometry, material);

      const weight = randomWeight(layerA.length);
      // bade layers ke beech 1000+ lines hoti hain, isliye unhe halka rakho
      const alpha = layerA.length * layerB.length > 300 ? 0.4 : 1;
      line.userData = { neuronA: a, neuronB: b, weight, alpha };

      b.userData.incoming.push({ line, from: a });   // forward/backprop isi list ko use karte hain

      scene.add(line);
      lines.push(line);
    });
  });

  return lines;
}

// Weight ke hisaab se rang: orange = positive, neela = negative, mota rang = bada |weight|.
// Agar selectedNeuron diya hai to uski lines peeli, baaki dhundhli.
export function colorConnections(connections, selectedNeuron = null) {
  connections.forEach((line) => {
    const { neuronA, neuronB, weight, alpha } = line.userData;

    if (selectedNeuron) {
      const connected = neuronA === selectedNeuron || neuronB === selectedNeuron;
      line.material.color.copy(connected ? YELLOW : GREY);
      line.material.opacity = connected ? 1 : 0.04;
    } else {
      line.material.color.copy(weight >= 0 ? ORANGE : BLUE);
      line.material.opacity = (0.12 + Math.min(1, Math.abs(weight) * 1.5) * 0.8) * alpha;
    }
  });
}

// Sab weights dobara random, biases 0
export function resetWeights(connections, neurons) {
  connections.forEach((line) => {
    line.userData.weight = randomWeight(line.userData.neuronB.userData.incoming.length);
  });
  neurons.forEach((n) => (n.userData.bias = 0));
}
