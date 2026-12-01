import { CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";

// Chhote layers ke neurons ke upar "A: 0.00" label
export function addActivationLabels(neurons) {
  neurons.forEach((neuron) => {
    if (!neuron.userData.showLabel) return;
    const div = document.createElement("div");
    div.className = "activation-label";
    const label = new CSS2DObject(div);
    label.position.set(0, 0.7, 0);
    neuron.add(label);
    neuron.userData.labelDiv = div;
  });
}

// Pixel neurons = grayscale (andhera -> safed); baaki = activation ke hisaab se glow
export function updateNeuronVisuals(neurons, hovered, selected) {
  neurons.forEach((neuron) => {
    const d = neuron.userData, a = d.activation;
    const boost = neuron === selected ? 0.8 : neuron === hovered ? 0.4 : 0;
    const m = neuron.material;

    if (d.pixel) {
      const r = 0.12 + 0.88 * a, g = 0.16 + 0.84 * a, b = 0.28 + 0.72 * a;
      m.color.setRGB(r, g, b);
      m.emissive.setRGB(r, g, b);
      m.emissiveIntensity = 0.45 + boost;
    } else {
      m.emissiveIntensity = 0.1 + a * 1.2 + boost;
    }
    if (d.labelDiv) d.labelDiv.textContent = `A: ${a.toFixed(2)}`;
  });
}
