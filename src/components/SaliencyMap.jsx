import { useState } from 'react';
import { motion } from 'framer-motion';
import { findMotifIndices } from '../utils/dna';

/**
 * SaliencyMap — Step 5: Model Interpretation
 * Bar chart showing "importance" of each nucleotide to the prediction.
 * Bars aligned under the DNA sequence; motif positions get tallest bars.
 */
export default function SaliencyMap({ sequence, saliency, prediction, motif }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const motifStarts = findMotifIndices(sequence, motif);

  /** Check if a position is part of the motif */
  const isInMotif = (idx) =>
    motifStarts.some((start) => idx >= start && idx < start + motif.length);

  const maxSaliency = Math.max(...saliency);
  const predPercent = (prediction * 100).toFixed(1);

  /** Color for nucleotide */
  const baseColor = (base) =>
    base === 'A' ? 'text-blue-400' : base === 'C' ? 'text-amber-400' : base === 'G' ? 'text-emerald-400' : 'text-rose-400';

  /** Bar color based on importance */
  const barColor = (idx) => {
    const importance = saliency[idx] / maxSaliency;
    if (importance > 0.7) return 'bg-neon-green';
    if (importance > 0.4) return 'bg-neon-cyan';
    return 'bg-slate-600';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="step-card p-6 md:p-10"
    >
      {/* Header */}
      <div className="mb-6">
        <span className="step-badge mb-3">Step 5</span>
        <h2 className="text-2xl font-bold text-slate-200 mt-3">Saliency Map — Model Interpretation</h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Which nucleotides matter most? The saliency map reveals how each base contributes
          to the model's prediction. Taller bars = higher importance.
        </p>
      </div>

      {/* Prediction reminder */}
      <div className="mb-6 inline-flex items-center gap-3 px-4 py-2 bg-neon-green/10 border border-neon-green/20 rounded-lg">
        <span className="text-xs text-slate-400">Model prediction:</span>
        <span className="font-mono text-lg font-bold text-neon-green">{predPercent}%</span>
        <span className="text-xs text-slate-400">binding probability</span>
      </div>

      {/* Saliency visualization */}
      <div className="overflow-x-auto pb-4">
        <div className="inline-flex flex-col items-start min-w-max">
          {/* DNA Sequence row */}
          <div className="flex gap-[2px] mb-1">
            {Array.from(sequence).map((base, idx) => (
              <div
                key={`base-${idx}`}
                className={`w-7 h-7 flex items-center justify-center font-mono font-bold text-xs rounded-sm transition-all ${
                  isInMotif(idx)
                    ? 'motif-highlight text-neon-green'
                    : baseColor(base)
                } ${hoveredIdx === idx ? 'ring-1 ring-neon-cyan scale-110' : ''}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {base}
              </div>
            ))}
          </div>

          {/* Bar chart */}
          <div className="flex gap-[2px] items-end" style={{ height: 140 }}>
            {saliency.map((score, idx) => {
              const barPx = Math.max((score / maxSaliency) * 130, 4);
              const isImportant = score / maxSaliency > 0.7;

              return (
                <div
                  key={`bar-${idx}`}
                  className="relative flex items-end"
                  style={{ height: 140 }}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <motion.div
                    className={`w-7 rounded-t-sm cursor-pointer transition-colors ${barColor(idx)} ${
                      hoveredIdx === idx ? 'opacity-100 shadow-lg' : 'opacity-80'
                    }`}
                    initial={{ height: 0 }}
                    animate={{ height: barPx }}
                    transition={{ delay: idx * 0.02, duration: 0.4, ease: 'easeOut' }}
                  />

                  {/* Tooltip */}
                  {hoveredIdx === idx && (
                    <motion.div
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="saliency-tooltip"
                      style={{
                        bottom: '100%',
                        left: '50%',
                        transform: 'translateX(-50%)',
                        marginBottom: 8,
                      }}
                    >
                      <div className="font-mono text-neon-cyan font-bold text-sm mb-1">
                        Position {idx}: {sequence[idx]}
                      </div>
                      <div className="text-slate-300 text-xs">
                        Importance: <span className={`font-bold ${isImportant ? 'text-neon-green' : 'text-slate-400'}`}>
                          {(score * 100).toFixed(1)}%
                        </span>
                      </div>
                      {isImportant && (
                        <div className="text-neon-amber text-xs mt-1">
                          ⚠ High gradient: Changing this letter heavily drops the prediction.
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Importance scale legend */}
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-neon-green" />
              <span className="text-xs text-slate-400">High importance</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-neon-cyan" />
              <span className="text-xs text-slate-400">Medium</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-sm bg-slate-600" />
              <span className="text-xs text-slate-400">Low</span>
            </div>
            <div className="flex items-center gap-1.5 ml-4">
              <div className="w-3 h-3 rounded-sm border border-neon-green/50 bg-neon-green/10" />
              <span className="text-xs text-slate-400">Target motif region</span>
            </div>
          </div>
        </div>
      </div>

      {/* Summary insight */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="mt-8 p-6 rounded-xl bg-slate-800/80 border border-slate-700"
      >
        <h3 className="text-sm font-semibold text-sky-400 mb-2">🔬 Interpretation</h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          The saliency map confirms that the model focuses heavily on the{' '}
          <span className="font-mono text-neon-green font-bold">{motif}</span>{' '}
          motif region. Nucleotides within this binding site contribute the most gradient signal,
          meaning perturbations to these positions would most significantly reduce the prediction.
          This aligns with biological expectations — the CNN has learned to recognize the
          transcription factor's binding signature.
        </p>
      </motion.div>
    </motion.div>
  );
}
