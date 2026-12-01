import { createPanel } from "../utils/dom.js";

const ORANGE = [217, 98, 43], BLUE = [43, 111, 217];

// Neuron Inspector: layer, activation, bias, incoming weights (+ weights ki tasveer)
export function createInspector(parent, network) {
  const panel = createPanel("neuron-info", `<h3>Neuron Inspector</h3><p>Click on any neuron to inspect it.</p>`, parent);
  let current = null;

  function render(neuron) {
    const d = neuron.userData, inc = d.incoming;
    const outgoing = network.connections.filter((l) => l.userData.neuronA === neuron).length;
    const side = Math.round(Math.sqrt(inc.length));
    const asImage = inc.length >= 4 && side * side === inc.length;
    const top = [...inc].sort((a, b) => Math.abs(b.line.userData.weight) - Math.abs(a.line.userData.weight)).slice(0, 8);

    panel.innerHTML = `
      <h3>Neuron Inspector</h3>
      <p><strong>Layer:</strong> ${d.layerName}</p>
      <p><strong>Neuron ID:</strong> ${d.neuronIndex}</p>
      <hr>
      <p><strong>Activation:</strong> ${d.activation.toFixed(4)}</p>
      <p><strong>Bias:</strong> ${d.bias.toFixed(4)}</p>
      <hr>
      <p>Incoming: ${inc.length} | Outgoing: ${outgoing}</p>
      ${asImage ? `<h4>what do neuron sees? (weights)</h4><canvas class="w-img" width="${side}" height="${side}"></canvas>` : ""}
      ${inc.length ? `<h4>biggest weight</h4>` + top.map(({ line, from }) =>
        `<p>${from.userData.layerName} #${from.userData.neuronIndex}: w = ${line.userData.weight.toFixed(3)}</p>`).join("") : ""}
      ${inc.length > 8 ? `<p>...aur ${inc.length - 8} weights</p>` : ""}
    `;

    const cv = panel.querySelector(".w-img");
    if (cv) {   // orange = positive, neela = negative
      const ctx = cv.getContext("2d"), img = ctx.createImageData(side, side);
      const s = Math.max(...inc.map(({ line }) => Math.abs(line.userData.weight)), 0.01);
      inc.forEach(({ line }, i) => {
        const w = line.userData.weight, a = Math.min(1, Math.abs(w) / s), c = w >= 0 ? ORANGE : BLUE;
        img.data.set([0, 1, 2].map((q) => Math.round(255 + (c[q] - 255) * a)).concat(255), i * 4);
      });
      ctx.putImageData(img, 0, 0);
    }
  }

  return {
    show(neuron) { current = neuron; render(neuron); },
    refresh() { if (current) render(current); },
  };
}
