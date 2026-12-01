import * as THREE from "three";
import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

// Ek layer ke neurons: cols=1 to seedhi line, cols>1 to grid (y = rows, z = columns)
export function createLayer(scene, cfg, x) {
  const { name, size, color, cols = 1, spacing = 1.6, radius = 0.35, pixels = false } = cfg;
  const rows = Math.ceil(size / cols);
  const geometry = new THREE.SphereGeometry(radius, 20, 20);
  const neurons = [];

  for (let i = 0; i < size; i++) {
    const material = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.15, roughness: 0.4, metalness: 0.3 });
    const neuron = new THREE.Mesh(geometry, material);
    neuron.position.set(x, ((rows - 1) / 2 - Math.floor(i / cols)) * spacing, ((i % cols) - (cols - 1) / 2) * spacing);

    neuron.userData = {
      layerName: name,
      neuronIndex: i,
      activation: 0,
      bias: 0,
      incoming: [],            // [{ line, from }] -> connections.js bharta hai
      labelDiv: null,          // activation label (labels.js bharta hai)
      showLabel: size <= 8,    // bade layers par label nahi (bheed ho jaati hai)
      pixel: pixels,           // true = grayscale pixel ki tarah dikhao
    };
    scene.add(neuron);
    neurons.push(neuron);
  }

  const title = document.createElement("div");
  title.className = "layer-label";
  title.textContent = name;
  const titleObj = new CSS2DObject(title);
  titleObj.position.set(x, (rows * spacing) / 2 + 0.3, 0);
  scene.add(titleObj);

  return neurons;
}
