// Chhota live loss graph (log scale, kyunki loss bahut tezi se girta hai)
export function createLossGraph(parent, width = 238, height = 80) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  canvas.className = "loss-graph";
  parent.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  function draw(history) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "rgba(2, 6, 23, 0.6)";
    ctx.fillRect(0, 0, width, height);
    if (history.length < 2) {
      ctx.fillStyle = "#64748b"; ctx.font = "11px sans-serif";
      ctx.fillText("Train shuru karo...", 8, height / 2);
      return;
    }
    const logs = history.map((v) => Math.log10(Math.max(v, 1e-7)));
    const hi = Math.max(...logs), lo = Math.min(...logs), span = Math.max(hi - lo, 0.5);

    ctx.strokeStyle = "#facc15"; ctx.lineWidth = 1.5; ctx.beginPath();
    logs.forEach((v, i) => {
      const x = (i / (logs.length - 1)) * (width - 8) + 4;
      const y = height - 6 - ((v - lo) / span) * (height - 12);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();

    ctx.fillStyle = "#94a3b8"; ctx.font = "10px sans-serif";
    ctx.fillText("max " + Math.pow(10, hi).toExponential(1), 6, 11);
    ctx.fillText("min " + Math.pow(10, lo).toExponential(1), 6, height - 3);
  }
  return { draw };
}
