import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

// Har neuron ke upar "A: 0.00" label
export function addActivationLabels(neurons) {
  neurons.forEach((neuron) => {
    const div = document.createElement("div");
    div.className = "activation-label";
    const label = new CSS2DObject(div);
    label.position.set(0, 0.7, 0);
    neuron.add(label);
    neuron.userData.labelDiv = div;
  });
}

// Activation ke hisaab se glow + label text; hover/selected par extra glow
export function updateNeuronVisuals(neurons, hovered, selected) {
  neurons.forEach((neuron) => {
    const a = neuron.userData.activation;
    neuron.userData.labelDiv.textContent = `A: ${a.toFixed(2)}`;
    const boost = neuron === selected ? 0.8 : neuron === hovered ? 0.4 : 0;
    neuron.material.emissiveIntensity = 0.1 + a * 1.2 + boost;
  });
}
