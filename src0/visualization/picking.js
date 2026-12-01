import * as THREE from "three";

// Hover aur click dono ke liye ek hi raycast
export function createPicker({ renderer, camera, neurons, onSelect }) {
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hovered = null;

  function pick(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(neurons)[0];
    return hit ? hit.object : null;
  }

  renderer.domElement.addEventListener("pointermove", (e) => {
    hovered = pick(e);
    renderer.domElement.style.cursor = hovered ? "pointer" : "grab";
  });
  renderer.domElement.addEventListener("click", (e) => {
    const hit = pick(e);
    if (hit) onSelect(hit);
  });

  return { get hovered() { return hovered; } };
}
