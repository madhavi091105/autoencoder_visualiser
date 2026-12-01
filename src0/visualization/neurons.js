import * as THREE from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

const geometry = new THREE.SphereGeometry(0.35, 32, 32);

// Ek layer ke neurons banata hai (x par seedhi line mein, y mein spread)
export function createLayer(scene, count, x, color, layerName) {
  const neurons = [];
  const spacing = 1.6;

  for (let i = 0; i < count; i++) {
    const material = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.15,
      roughness: 0.4,
      metalness: 0.3,
    });

    const neuron = new THREE.Mesh(geometry, material);
    neuron.position.set(x, (i - (count - 1) / 2) * spacing, 0);

    neuron.userData = {
      layerName,
      neuronIndex: i,
      activation: 0,
      bias: 0,
      incoming: [],      // [{ line, from }] -> connections.js bharta hai
      labelDiv: null,    // activation label (main.js bharta hai)
    };

    scene.add(neuron);
    neurons.push(neuron);
  }

  // Layer ka naam, sabse upar wale neuron ke upar
  const title = document.createElement("div");
  title.className = "layer-label";
  title.textContent = layerName;
  const titleObj = new CSS2DObject(title);
  titleObj.position.set(x, (count / 2) * spacing + 0.2, 0);
  scene.add(titleObj);

  return neurons;
}
