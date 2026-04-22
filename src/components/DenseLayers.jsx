import { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';

/**
 * DenseLayers — Step 4
 * SVG visualization of a real Neural Network path.
 * Shows pooled features being multiplied by weight matrices, biases added, 
 * and passed through ReLU and Sigmoid functions.
 */
export default function DenseLayers({ pooled, denseData }) {
  const [animPhase, setAnimPhase] = useState('idle'); // idle | layer1 | layer2 | output | done
  const predPercent = (denseData.prediction * 100).toFixed(1);

  /* ---- Layer configuration ---- */
  const inputNodes = pooled.length; // Render all input nodes
  const hidden1Nodes = 6;
  const hidden2Nodes = 4;
  const outputNodes = 1;

  const layers = [
    { name: `Pooled Features (${pooled.length})`, count: inputNodes, x: 80, values: pooled },
    { name: 'Hidden 1 (ReLU)', count: hidden1Nodes, x: 250, values: denseData.h1 },
    { name: 'Hidden 2 (ReLU)', count: hidden2Nodes, x: 420, values: denseData.h2 },
    { name: 'Output (Sigmoid)', count: outputNodes, x: 590, values: [denseData.prediction] },
  ];

  const svgWidth = 680;
  const svgHeight = Math.max(320, inputNodes * 28 + 60);

  /** Get Y positions for nodes in a layer */
  const getNodePositions = (count) => {
    const spacing = Math.min(40, (svgHeight - 60) / count);
    const startY = (svgHeight - (count - 1) * spacing) / 2;
    return Array.from({ length: count }, (_, i) => startY + i * spacing);
  };

  /** Determine if a layer is "active" based on animation phase */
  const isLayerActive = (layerIdx) => {
    const phases = ['idle', 'layer1', 'layer2', 'output', 'done'];
    const phaseIdx = phases.indexOf(animPhase);
    return phaseIdx > layerIdx;
  };

  /** Run the animation sequence */
  const runAnimation = () => {
    setAnimPhase('idle');
    setTimeout(() => setAnimPhase('layer1'), 300);
    setTimeout(() => setAnimPhase('layer2'), 900);
    setTimeout(() => setAnimPhase('output'), 1500);
    setTimeout(() => setAnimPhase('done'), 2100);
  };

  const handleReset = () => setAnimPhase('idle');

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="step-card p-6 md:p-10"
    >
      {/* Header */}
      <div className="mb-6">
        <span className="step-badge mb-3">Step 4</span>
        <h2 className="text-2xl font-bold text-slate-200 mt-3">Fully-Connected Dense Layers</h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          All <strong>{pooled.length}</strong> pooled features are dynamically flattened and multiplied by learned Weight matrices and Biases: <code className="text-neon-pink bg-neon-pink/10 px-1 rounded">(X × W) + B</code>.
          Notice how the layer automatically scales its bias against the length to prevent sum explosions!
          The hidden layers apply a <code className="text-neon-cyan">ReLU</code> activation. 
          Finally, <code className="text-neon-green">Sigmoid</code> squashes the raw sum ({denseData.rawSum.toFixed(2)}) into a 0-100% probability.
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-6">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={runAnimation}
          className="px-5 py-2 text-sm font-semibold rounded-lg bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 hover:bg-neon-cyan/30 transition-all"
        >
          ▶ Animate Forward Pass
        </motion.button>
        <button
          onClick={handleReset}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 transition-all"
        >
          ↺ Reset
        </button>
      </div>

      {/* SVG Neural Network */}
      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full max-w-3xl mx-auto"
          style={{ minWidth: 500 }}
        >
          {/* Connections between layers */}
          {layers.slice(0, -1).map((fromLayer, lIdx) => {
            const toLayer = layers[lIdx + 1];
            const fromYs = getNodePositions(fromLayer.count);
            const toYs = getNodePositions(toLayer.count);
            const active = isLayerActive(lIdx + 1);

            return fromYs.map((fy, fi) =>
              toYs.map((ty, ti) => (
                <motion.line
                  key={`${lIdx}-${fi}-${ti}`}
                  x1={fromLayer.x + 16}
                  y1={fy}
                  x2={toLayer.x - 16}
                  y2={ty}
                  stroke={active ? '#00f0ff' : '#1e293b'}
                  strokeWidth={active ? 1.5 : 0.5}
                  strokeOpacity={active ? 0.6 : 0.3}
                  initial={{ pathLength: 0 }}
                  animate={{
                    pathLength: active ? 1 : 0,
                    stroke: active ? '#00f0ff' : '#1e293b',
                    strokeOpacity: active ? 0.6 : 0.3,
                  }}
                  transition={{ duration: 0.5, delay: active ? (fi * toLayer.count + ti) * 0.01 : 0 }}
                />
              ))
            );
          })}

          {/* Nodes */}
          {layers.map((layer, lIdx) => {
            const ys = getNodePositions(layer.count);
            const active = lIdx === 0 || isLayerActive(lIdx);
            const isOutput = lIdx === layers.length - 1;

            return ys.map((y, nIdx) => (
              <g key={`node-${lIdx}-${nIdx}`}>
                {/* Glow circle for active nodes */}
                {active && (
                  <motion.circle
                    cx={layer.x}
                    cy={y}
                    r={isOutput ? 26 : 18}
                    fill="none"
                    stroke={isOutput && animPhase === 'done' ? '#39ff14' : '#00f0ff'}
                    strokeWidth={1}
                    opacity={0.3}
                    initial={{ r: isOutput ? 20 : 14 }}
                    animate={{ r: isOutput ? [26, 30, 26] : [18, 22, 18] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}

                {/* Main node */}
                <motion.circle
                  cx={layer.x}
                  cy={y}
                  r={isOutput ? 22 : 14}
                  fill={
                    active
                      ? isOutput && animPhase === 'done'
                        ? 'rgba(57, 255, 20, 0.15)'
                        : 'rgba(0, 240, 255, 0.1)'
                      : '#0f172a'
                  }
                  stroke={
                    active
                      ? isOutput && animPhase === 'done'
                        ? '#39ff14'
                        : '#00f0ff'
                      : '#334155'
                  }
                  strokeWidth={active ? 2 : 1}
                  initial={{ scale: 0.8 }}
                  animate={{
                    scale: 1,
                    fill: active
                      ? isOutput && animPhase === 'done'
                        ? 'rgba(57, 255, 20, 0.2)'
                        : 'rgba(0, 240, 255, 0.1)'
                      : '#0f172a',
                  }}
                  transition={{ duration: 0.3 }}
                />

                {/* Output prediction text for output node overlay only */}
                {isOutput && animPhase === 'done' && (
                  <motion.text
                    x={layer.x}
                    y={y + 4}
                    textAnchor="middle"
                    fill="#39ff14"
                    fontSize={11}
                    fontWeight={700}
                    fontFamily="JetBrains Mono, monospace"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    {predPercent}%
                  </motion.text>
                )}

                {/* Node numeric values */}
                {(!isOutput || animPhase !== 'done') && (
                  <text
                    x={layer.x}
                    y={y + 3}
                    textAnchor="middle"
                    fill={active ? '#00f0ff' : '#64748b'}
                    fontSize={isOutput ? 10 : 7}
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {active && layer.values[nIdx] !== undefined 
                      ? (isOutput ? layer.values[nIdx].toFixed(3) : layer.values[nIdx].toFixed(1)) 
                      : ''}
                  </text>
                )}
              </g>
            ));
          })}

          {/* Layer labels */}
          {layers.map((layer) => (
            <text
              key={`label-${layer.name}`}
              x={layer.x}
              y={svgHeight - 8}
              textAnchor="middle"
              fill="#64748b"
              fontSize={9}
              fontFamily="Inter, sans-serif"
            >
              {layer.name}
            </text>
          ))}
        </svg>
      </div>

      {/* Final Prediction Result */}
      {animPhase === 'done' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 text-center"
        >
          <div className="inline-block px-8 py-5 rounded-2xl bg-slate-800 border border-slate-700 shadow-lg">
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Model Prediction</p>
            <p className="font-mono text-4xl font-bold text-emerald-400">
              {predPercent}%
            </p>
            <p className="text-sm text-slate-300 mt-2">Probability of Transcription Factor Binding</p>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
