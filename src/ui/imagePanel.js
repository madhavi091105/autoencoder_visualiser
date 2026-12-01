import { createPanel } from "../utils/dom.js";
import { loadImageFile, LIBRARY } from "../data/images.js";

const toGray = (v) => Math.round(Math.max(0, Math.min(1, v)) * 255);

function drawVector(canvas, vec) {
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(8, 8);
  vec.forEach((v, i) => img.data.set([toGray(v), toGray(v), toGray(v), 255], i * 4));
  ctx.putImageData(img, 0, 0);
}

// Original vs Reconstructed + quality numbers + sample chunna / image upload karna
export function createImagePanel(parent, { trainer, dataset }) {
  const { state } = trainer;

  const panel = createPanel("image-panel", `
    <h3>Image Reconstruction</h3>
    <div class="img-row">
      <figure><canvas data-k="orig" width="8" height="8"></canvas><figcaption>Original</figcaption></figure>
      <figure><canvas data-k="recon" width="8" height="8"></canvas><figcaption>Reconstructed</figcaption></figure>
      <figure><canvas data-k="diff" width="8" height="8"></canvas><figcaption>Error</figcaption></figure>
    </div>
    <div class="metric"><span>MSE</span><strong data-k="mse">-</strong></div>
    <div class="metric"><span>PSNR</span><strong data-k="psnr">-</strong></div>
    <div class="metric"><span>Quality</span><strong data-k="quality">-</strong></div>
    <h4>Sample</h4>
    <select data-k="sample"></select>
    <div class="controls">
      <button data-k="upload">Upload image</button>
      <button data-k="remove" class="secondary">Remove</button>
    </div>
    <select data-k="add"><option value="">+ Add built-in sample...</option>
      ${Object.keys(LIBRARY).map((k) => `<option>${k}</option>`).join("")}</select>
    <input data-k="file" type="file" accept="image/*" hidden>
    <small>Image changes to 8*8 grid nd join in training process.</small>
  `, parent);

  const q = (k) => panel.querySelector(`[data-k="${k}"]`);
  let shownVersion = -1;

  function refreshList() {
    q("sample").replaceChildren(...dataset.samples.map((s, i) => {
      const o = document.createElement("option");
      o.value = i; o.textContent = s.name;
      return o;
    }));
    q("sample").value = dataset.index;
    shownVersion = dataset.version;
  }

  q("sample").onchange = (e) => dataset.select(+e.target.value);
  q("remove").onclick = () => dataset.remove(dataset.index);
  q("add").onchange = (e) => {
    if (e.target.value) dataset.add(e.target.value, LIBRARY[e.target.value]());
    e.target.value = "";
  };
  q("upload").onclick = () => q("file").click();
  q("file").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      dataset.add(file.name.slice(0, 16), await loadImageFile(file));
    } catch (err) {
      alert(err.message);
    }
  };

  function update() {
    if (shownVersion !== dataset.version) refreshList();

    const orig = dataset.current.vec, out = state.outputValues;
    if (out.length !== 64) return;
    drawVector(q("orig"), orig);
    drawVector(q("recon"), out);
    drawVector(q("diff"), orig.map((v, i) => Math.abs(v - out[i])));

    const mse = state.currentLoss;
    const psnr = mse > 0 ? 10 * Math.log10(1 / mse) : Infinity;
    q("mse").textContent = mse.toFixed(5);
    q("psnr").textContent = isFinite(psnr) ? psnr.toFixed(1) + " dB" : "inf";
    q("quality").textContent = psnr < 12 ? "Poor" : psnr < 18 ? "Fair" : psnr < 25 ? "Good" : "Excellent";
  }
  return { update };
}
