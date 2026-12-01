// Har frame onFrame() chalao
export function startLoop(onFrame) {
  const tick = () => {
    requestAnimationFrame(tick);
    onFrame();
  };
  tick();
}
