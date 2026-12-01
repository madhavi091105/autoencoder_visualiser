# Autoencoder Visualiser

An interactive **3D autoencoder** that you can watch learn, in the browser. A small neural network squeezes an 8x8 image (64 pixels) into just **2 numbers** and tries to rebuild it. Everything, including the forward pass, backpropagation and training, is written from scratch in plain JavaScript. There is no ML library. [three.js](https://threejs.org) is used only for the 3D view.

![Screenshot](docs/screenshot.png)

## Features

- **3D network view**: 162 neurons and 2112 weighted connections. Input and output layers appear as 8x8 grayscale pixel grids.
- **Live training**: Start, Pause, Resume and Reset, with a learning-rate slider and a live loss graph (log scale).
- **Image reconstruction**: Original, Reconstructed and Error map side by side, with MSE, PSNR and a quality label.
- **Your own images**: upload any picture. It is cropped to a square, shrunk to 8x8 grayscale and added to the training set.
- **Built-in samples**: Smiley, Heart, Cross, Checker, Gradient, Blob and digits 0-9.
- **Neuron inspector**: click any neuron to see its layer, activation, bias, strongest incoming weights, and (for hidden neurons) a picture of the weights it has learned.
- **Weight colours**: orange lines are positive weights, blue lines are negative. A thicker colour means a larger weight.

## Getting started

Requirements: [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev
```

Open the address Vite prints (usually `http://localhost:5173`).

Other commands:

```bash
npm run build     # production build into dist/
npm run preview   # serve the production build locally
```

## How to use it

1. Press **Start**. The loss graph begins to fall and the Reconstructed image sharpens.
2. Pick another image in the **Sample** dropdown to see how well it is rebuilt.
3. Press **Upload image** or **+ Add built-in sample...** to add more images to the training set. The network trains on all of them, one random image per step.
4. Change **LR** (learning rate) while training to see its effect. Around 0.3 works well. Very high values can make training get stuck.
5. **Drag** to rotate the 3D view, **scroll** to zoom, **click** a neuron to inspect it. Its connections turn yellow and the rest fade.
6. If training gets stuck at a high loss, press **Reset** to start again from new random weights.

## How it works

**Architecture:** `64 -> 16 -> 2 -> 16 -> 64` (input, encoder, latent space, decoder, output). Every neuron computes a weighted sum of the previous layer plus a bias, then applies a sigmoid.

**Training:** each step takes one random image from the training set, runs a forward pass, measures the error against the input itself (mean squared error), and then walks the layers backwards (backpropagation) nudging every weight and bias against the error. The loss in the panel is the average over the whole training set.

**Quality numbers:**

| Metric | Meaning |
|---|---|
| MSE | Average squared difference between original and reconstruction (lower is better) |
| PSNR | `10 * log10(1 / MSE)` in dB (higher is better) |
| Quality | Poor below 12 dB, Fair below 18 dB, Good below 25 dB, otherwise Excellent |

**Why 2 numbers?** The latent layer is a bottleneck. With only 2 values the network must learn a compact code, so many different images at once will come out blurry. That is the idea behind compression.

## Project structure

```
ae-visualise/
├── index.html
├── package.json
└── src/
    ├── main.js                  # wires everything together
    ├── core/                    # the ML maths
    │   ├── forwardPass.js
    │   └── training.js          # backpropagation, MSE
    ├── data/
    │   ├── images.js            # built-in 8x8 images, image upload -> vector
    │   └── datasets.js          # training set (samples, selection)
    ├── models/
    │   └── configs.js           # layer sizes, colours, 3D grid layout
    ├── engine/
    │   ├── network.js           # builds layers and connections from the config
    │   ├── trainer.js           # start / pause / reset, steps, loss history
    │   └── loop.js              # animation loop
    ├── visualization/           # three.js
    │   ├── scene.js, neurons.js, connections.js, labels.js, picking.js
    ├── ui/                      # HTML panels
    │   ├── monitor.js, imagePanel.js, inspector.js, lossGraph.js
    ├── utils/
    │   ├── dom.js, random.js
    └── styles/
        └── main.css
```

## Configuration

- **Network shape:** edit the `layers` list in `src/models/configs.js` (sizes, colours, grid layout).
- **Training speed:** `lr` and `stepsPerFrame` in `src/engine/trainer.js`.
- **Built-in images:** add entries to `LIBRARY` in `src/data/images.js`.

## Roadmap

| Phase | Status |
|---|---|
| 1. Neural network visualisation | Done |
| 2. Autoencoder engine (forward pass, MSE, backprop) | Done |
| 3. Training studio (controls, learning rate, loss graph) | Done |
| 4. Dataset and reconstruction (upload, original vs reconstructed) | Done |
| 5. Latent space visualisation (2D plot, interpolation) | Planned |
| 6. Architecture builder (add or remove layers, activations) | Planned |


## Built with

- [three.js](https://threejs.org) for 3D rendering
- [Vite](https://vitejs.dev) for the dev server and build
## author:
@mad-avi
