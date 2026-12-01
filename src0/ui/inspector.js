import { createPanel } from "../utils/dom.js";

// Neuron Inspector panel: layer, activation, bias, incoming weights
export function createInspector(container, network) {
  const panel = createPanel("neuron-info", `<h3>Neuron Inspector</h3><p>Click on any neuron to inspect it.</p>`, container);
  let current = null;

  function render(neuron) {
    const d = neuron.userData;
    const outgoing = network.connections.filter((l) => l.userData.neuronA === neuron);
    const rows = d.incoming
      .map(({ line, from }) => `<p>${from.userData.layerName} #${from.userData.neuronIndex}: w = ${line.userData.weight.toFixed(3)}</p>`)
      .join("");

    panel.innerHTML = `
      <h3>Neuron Inspector</h3>
      <p><strong>Layer:</strong> ${d.layerName}</p>
      <p><strong>Neuron ID:</strong> ${d.neuronIndex}</p>
      <hr>
      <p><strong>Activation:</strong> ${d.activation.toFixed(4)}</p>
      <p><strong>Bias:</strong> ${d.bias.toFixed(4)}</p>
      <hr>
      <p>Incoming: ${d.incoming.length} | Outgoing: ${outgoing.length}</p>
      ${d.incoming.length ? `<h4>Incoming weights</h4>${rows}` : ""}
    `;
  }

  return {
    show(neuron) { current = neuron; render(neuron); },
    refresh() { if (current) render(current); },   // training ke dauran live update
  };
}
