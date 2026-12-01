import { trainAutoencoder } from "./core/training2.js";
import { CSS2DRenderer, CSS2DObject } from "three/addons/renderers/CSS2DRenderer.js";
import { forwardPass } from "./core/forwardPass.js";
import * as THREE from "three";

import { OrbitControls } from
    "three/addons/controls/OrbitControls.js";

import { createLayer } from "./visualization/neurons.js";
import { createConnections } from "./visualization/connections.js";

import "./styles/main.css";

// 1. Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080b16);
const container = document.querySelector("#visualization");

// 2. Camera
const camera = new THREE.PerspectiveCamera(
    60,
    container.clientWidth / container.clientHeight,
    0.1,
    1000
);

camera.position.set(0, 0, 12);
camera.lookAt(0,0,0);

// 3. Renderer
const renderer = new THREE.WebGLRenderer({
    antialias: true
});

renderer.setSize(container.clientWidth,
    container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));


container.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer();

labelRenderer.setSize(
    container.clientWidth,
    container.clientHeight
);

labelRenderer.domElement.style.position = "absolute";
labelRenderer.domElement.style.zIndex = "2";
labelRenderer.domElement.style.top = "0px";
labelRenderer.domElement.style.left = "0px";
labelRenderer.domElement.style.pointerEvents = "none";

container.appendChild(labelRenderer.domElement);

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
// Test input data
const inputValues = [0.2, 0.5, 0.8, 1.0];

// Run forward propagation
const outputValues = forwardPass(
    inputLayer,
    encoderLayer,
    latentLayer,
    decoderLayer,
    outputLayer,
    allConnections,
    inputValues
);

const trainingResults = trainAutoencoder(
    inputLayer,
    encoderLayer,
    latentLayer,
    decoderLayer,
    outputLayer,
    allConnections,
    inputValues,
    100,
    0.1
  );
  
  console.log("Training Complete!");
  console.log("Initial MSE:", reconstructionLoss);
  console.log("Final Training Loss:", trainingResults.finalLoss);
  console.log("Loss History:", trainingResults.lossHistory);
  

console.log("Input:", inputValues);
console.log("Reconstructed Output:", outputValues);
// Calculate Mean Squared Error
const reconstructionLoss = inputValues.reduce(
    (sum, input, index) => {
        return sum + (input - outputValues[index]) ** 2;
    },
    0
) / inputValues.length;

console.log("Reconstruction MSE:", reconstructionLoss);
console.log("Total neurons:", allNeurons.length);
console.log(allNeurons);
function updateNeuronActivations() {
    allNeurons.forEach((neuron) => {
        const activation = neuron.userData.activation ?? 0;

        neuron.material.emissiveIntensity = activation * 2;
    });
}

updateNeuronActivations();
function createActivationLabels() {
    allNeurons.forEach((neuron) => {
        const labelDiv = document.createElement("div");

        labelDiv.className = "activation-label";
        labelDiv.textContent =
    `A: ${neuron.userData.activation.toFixed(2)}`;

        const label = new CSS2DObject(labelDiv);

        label.position.set(0, 0.7, 0);

        neuron.add(label);
    });
}

createActivationLabels();
// Training Monitor
const monitor = document.createElement("div");

monitor.className = "training-monitor";

monitor.innerHTML = `
    <h3>Network Monitor</h3>

    <div class="metric">
        <span>Network Status</span>
        <strong>Forward Pass Complete</strong>
    </div>

    <div class="metric">
        <span>Total Neurons</span>
        <strong>${allNeurons.length}</strong>
    </div>

    <div class="metric">
        <span>Total Connections</span>
        <strong>${allConnections.length}</strong>
    </div>

    <div class="metric">
        <span>Input Features</span>
        <strong>${inputValues.length}</strong>
    </div>

    <div class="metric">
        <span>Output Features</span>
        <strong>${outputValues.length}</strong>
    </div>
    <div class="metric">
    <span>Reconstruction Loss (MSE)</span>
    <strong>${reconstructionLoss.toFixed(5)}</strong>
</div>

    <div class="metric">
        <span>Training Epochs</span>
        <strong>Not started</strong>
    </div>
`;

container.appendChild(monitor);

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

    // Find incoming connections
    const incomingConnections = allConnections.filter(
        line => line.userData.neuronB === neuron
    );

    // Find outgoing connections
    const outgoingConnections = allConnections.filter(
        line => line.userData.neuronA === neuron
    );

    infoPanel.innerHTML = `
        <h3>Neuron Inspector</h3>

        <p><strong>Layer:</strong> ${data.layerName}</p>

        <p><strong>Neuron ID:</strong> ${data.neuronIndex}</p>

        <hr>

        <h4>Position</h4>

        <p>X: ${neuron.position.x.toFixed(2)}</p>
        <p>Y: ${neuron.position.y.toFixed(2)}</p>
        <p>Z: ${neuron.position.z.toFixed(2)}</p>

        <hr>

        <h4>Connections</h4>

        <p>Incoming: ${incomingConnections.length}</p>

        <p>Outgoing: ${outgoingConnections.length}</p>

        <p>Total: ${
            incomingConnections.length +
            outgoingConnections.length
        }</p>

        <hr>

        <p>
    <strong>Activation:</strong>
    ${data.activation.toFixed(4)}
</p>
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
    labelRenderer.render(scene, camera);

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
// CSS2D Label Renderer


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


