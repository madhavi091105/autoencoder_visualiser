import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";

// Scene, camera, dono renderers, controls, lights. render() har frame bulao.
export function createScene(container) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080b16);

  const camera = new THREE.PerspectiveCamera(60, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(11, 3.5, 8.5);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const labelRenderer = new CSS2DRenderer();
  labelRenderer.setSize(container.clientWidth, container.clientHeight);
  Object.assign(labelRenderer.domElement.style, { position: "absolute", top: "0px", left: "0px", zIndex: "2", pointerEvents: "none" });
  container.appendChild(labelRenderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 7;
  controls.maxDistance = 30;

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const pointLight = new THREE.PointLight(0x8b5cf6, 30);
  pointLight.position.set(0, 4, 5);
  scene.add(pointLight);

  const resize = () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
    labelRenderer.setSize(container.clientWidth, container.clientHeight);
  };
  window.addEventListener("resize", resize);

  const render = () => {
    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
  };

  return { scene, camera, renderer, labelRenderer, controls, render, resize };
}
