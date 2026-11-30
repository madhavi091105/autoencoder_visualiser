


import * as THREE from "three";

import { OrbitControls } from
    "three/addons/controls/OrbitControls.js";

import { createLayer } from "./visualization/neurons.js";
import { createConnections } from "./visualization/connections.js";

import "./styles/main.css";

// 1. Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080b16);

// 2. Camera
const camera = new THREE.PerspectiveCamera(
    60,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 0, 12);
camera.lookAt(0,0,0);

// 3. Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

const container = document.querySelector("#visualization");
container.appendChild(renderer.domElement);

// 4. Mouse camera controls
const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 7;
controls.maxDistance = 25;

// 5. Lighting
scene.add(new THREE.AmbientLight(0xffffff, 1.5));

const pointLight = new THREE.PointLight(0x8b5cf6, 30);
pointLight.position.set(0, 4, 5);
scene.add(pointLight);






console.log("Test sphere added!");
// 6. Create network layers
const inputLayer = createLayer(
    scene, 4, -5, 0x38bdf8, "Input Layer"
);

const encoderLayer = createLayer(
    scene, 3, -2.5, 0x8b5cf6, "Encoder"
);

const latentLayer = createLayer(
    scene, 2, 0, 0xfacc15, "Latent Space"
);

const decoderLayer = createLayer(
    scene, 3, 2.5, 0xa78bfa, "Decoder"
);

const outputLayer = createLayer(
    scene, 4, 5, 0x38bdf8, "Output Layer"
);

// 7. Create connections

 // 7. Create and collect connections

 const allConnections = [
    ...createConnections(scene, inputLayer, encoderLayer),
    ...createConnections(scene, encoderLayer, latentLayer),
    ...createConnections(scene, latentLayer, decoderLayer),
    ...createConnections(scene, decoderLayer, outputLayer)
];

console.log("Total connections:", allConnections.length);

// Collect all neurons
const allNeurons = [
    ...inputLayer,
    ...encoderLayer,
    ...latentLayer,
    ...decoderLayer,
    ...outputLayer
];
console.log("Total neurons:", allNeurons.length);
console.log(allNeurons);

// 8. Raycaster setup
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

let hoveredNeuron = null;
let selectedNeuron = null;

// 9. Information panel
const infoPanel = document.createElement("div");

infoPanel.className = "neuron-info";
infoPanel.innerHTML = `
    <h3>Neuron Inspector</h3>
    <p>Click on any neuron to inspect it.</p>
`;

container.appendChild(infoPanel);

// Helper: change neuron glow
function setGlow(neuron, intensity) {
    if (neuron) {
        neuron.material.emissiveIntensity = intensity;
    }
}

// Helper: update information panel
function showNeuronInfo(neuron) {
    const data = neuron.userData;

    infoPanel.innerHTML = `
        <h3>Neuron Inspector</h3>
        <p><strong>Layer:</strong> ${data.layerName}</p>
        <p><strong>Neuron:</strong> ${data.neuronIndex}</p>
        <p><strong>Position:</strong></p>
        <p>X: ${neuron.position.x.toFixed(2)}</p>
        <p>Y: ${neuron.position.y.toFixed(2)}</p>
        <p>Z: ${neuron.position.z.toFixed(2)}</p>
    `;
}

// 10. Mouse movement: hover detection
renderer.domElement.addEventListener("pointermove", (event) => {

    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const intersections = raycaster.intersectObjects(allNeurons);

    const newHoveredNeuron = intersections.length > 0
        ? intersections[0].object
        : null;

    if (hoveredNeuron !== newHoveredNeuron) {

        if (hoveredNeuron && hoveredNeuron !== selectedNeuron) {
            setGlow(hoveredNeuron, 0.15);
        }

        hoveredNeuron = newHoveredNeuron;

        if (hoveredNeuron && hoveredNeuron !== selectedNeuron) {
            setGlow(hoveredNeuron, 0.9);
        }
    }

    renderer.domElement.style.cursor =
        hoveredNeuron ? "pointer" : "grab";
});

// 11. Click: select neuron
renderer.domElement.addEventListener("click", () => {

    if (!hoveredNeuron) return;

    if (selectedNeuron) {
        setGlow(selectedNeuron, 0.15);
    }

    selectedNeuron = hoveredNeuron;

    setGlow(selectedNeuron, 1.5);

    showNeuronInfo(selectedNeuron);

    highlightConnections(selectedNeuron);
});

// 12. Animation loop
function animate() {
    requestAnimationFrame(animate);

    controls.update();

    renderer.render(scene, camera);
}

animate();

// 13. Window resize
window.addEventListener("resize", () => {

    camera.aspect = container.clientWidth / container.clientHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );
});

 // Highlight connections of selected neuron

 
function highlightConnections(selectedNeuron) {

    allConnections.forEach((line) => {

        const { neuronA, neuronB } = line.userData;

        const isConnected =
            neuronA === selectedNeuron ||
            neuronB === selectedNeuron;

        if (isConnected) {

            // Highlight connected lines
            line.material.color.set(0xfacc15);
            line.material.opacity = 1;
            line.material.transparent = true;

        } else {

            // Dim unrelated lines
            line.material.color.set(0x64748b);
            line.material.opacity = 0.08;
            line.material.transparent = true;

        }

        line.material.needsUpdate = true;

    });
}


