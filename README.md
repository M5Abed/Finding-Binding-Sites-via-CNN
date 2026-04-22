# TFBS × CNN Visualizer

An interactive, browser-based educational tool demonstrating how **1D Convolutional Neural Networks (CNNs)** can scan genomic sequences to identify **Transcription Factor Binding Sites (TFBS)**. Built entirely with React, Tailsind CSS, and Framer Motion.

## 🧬 Overview

Neural Networks are notoriously difficult to interpret, often acting as "black boxes." This web application peeks inside the box, allowing users to watch a 1D CNN visually process DNA sequences in real-time. It completely visualizes the full pipeline: from DNA sequence ingestion to feature extraction, aggregation, downsampling, and logical mapping, ending with an interpretable Saliency Map.

## ✨ Features

- **DNA One-Hot Encoding**: Watch raw DNA bases (`A, C, G, T`) map to numerical computational grid inputs.
- **Dynamic 1D Convolutions**: A sliding window dynamically computes real-time dot products across the sequence, matching for a user-customizable target motif.
- **Biological Mutation Heuristics**: The underlying filter weight generation algorithms mathematically respect evolutionary biology, specifically applying higher tolerance intermediate weights to chemical **Transition Mutations** (Purine $\leftrightarrow$ Purine, Pyrimidine $\leftrightarrow$ Pyrimidine) compared to Transversions!
- **Configurable Max Pooling**: Visually aggregate and down-sample features using pool sizes of 2, 3, or 4 to understand dimensionality reduction.
- **Organic Dense Layers Math Engine**: The fully-connected Dense Layers dynamically scale and grade theoretical activation probability ceilings purely structurally, assigning robust sub-100% probabilities to 1-base and 2-base mutations elegantly.
- **Saliency Maps**: A final interpretation graph highlights the highest-gradient contributions.
- **Sleek Academic Aesthetic**: A clean, distraction-free "Dark Science Dashboard" interface designed for maximum legibility.

## 🚀 Tech Stack

- **Frontend**: [React 18](https://reactjs.org/) + [Vite](https://vitejs.dev/)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)

## 🛠️ Usage & Installation

It is recommended to run this project via Vite to enable Fast Refresh and full dynamic rendering.

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/cnn-dna-visualizer.git
   cd cnn-dna-visualizer
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run the local development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**: Local server runs securely at `http://localhost:5173`. Select the customizable DNA array to generate structural probability insights.

## 🌐 Deploying to GitHub Pages

This project is fully configured to deploy seamlessly out-of-the-box to GitHub Pages! Because this is a static client-side React app built with Vite, hosting it is 100% free.

1. Commit and push the repository to your GitHub account.
2. In your GitHub repository, go to **Settings** -> **Pages**.
3. Under **Build and deployment**, set the **Source** to **GitHub Actions**.
4. GitHub will automatically detect the Vite config and deploy your site on the web for free! The `vite.config.js` is already pre-configured with a relative base path (`base: './'`) to elegantly handle GitHub subdirectory routing.

## 🔬 Mathematical Approach
The project opts for real architectural mathematical implementations rather than "faked" hardcoded animations. Everything from dot products computed inside the Conv1D layer, to thresholding using Sigmoid functions, respects generic deterministic equations aligned intrinsically to the motif sizes.

## 📜 License
MIT License. Feel free to use and adapt this repository for educational or research purposes!
