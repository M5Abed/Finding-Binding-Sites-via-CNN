import { useState } from 'react';
import { motion } from 'framer-motion';
import { NUCLEOTIDES } from '../utils/dna';

/**
 * OneHotEncoding — Step 1
 * Visualizes the DNA→matrix translation with interactive hover highlighting.
 */
export default function OneHotEncoding({ sequence, matrix }) {
  const [hoveredCol, setHoveredCol] = useState(null);

  /** Color for each nucleotide row label */
  const rowColors = {
    A: 'text-blue-400',
    C: 'text-amber-400',
    G: 'text-emerald-400',
    T: 'text-rose-400',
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
        <span className="step-badge mb-3">Step 1</span>
        <h2 className="text-2xl font-bold text-slate-200 mt-3">One-Hot Encoding</h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Each nucleotide is converted to a binary vector. Hover over a letter to see its encoding.
        </p>
      </div>

      {/* DNA letters row */}
      <div className="overflow-x-auto pb-4">
        <div className="inline-flex items-end gap-0 min-w-max">
          {/* Row labels spacer */}
          <div className="w-10 shrink-0" />

          {/* Column letters */}
          {Array.from(sequence).map((base, colIdx) => (
            <motion.div
              key={colIdx}
              onMouseEnter={() => setHoveredCol(colIdx)}
              onMouseLeave={() => setHoveredCol(null)}
              className={`dna-cell cursor-pointer font-mono font-bold text-xs transition-all ${
                hoveredCol === colIdx
                  ? 'bg-neon-cyan/30 text-neon-cyan scale-110 shadow-neon-cyan'
                  : base === 'A'
                  ? 'text-blue-400'
                  : base === 'C'
                  ? 'text-amber-400'
                  : base === 'G'
                  ? 'text-emerald-400'
                  : 'text-rose-400'
              }`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: colIdx * 0.02 }}
            >
              {base}
            </motion.div>
          ))}
        </div>

        {/* Matrix grid */}
        <div className="mt-1 inline-block min-w-max">
          {NUCLEOTIDES.map((nuc, rowIdx) => (
            <div key={nuc} className="flex items-center gap-0">
              {/* Row label */}
              <div className={`w-10 shrink-0 text-right pr-2 font-mono text-xs font-bold ${rowColors[nuc]}`}>
                {nuc}
              </div>

              {/* Matrix cells */}
              {matrix[rowIdx].map((val, colIdx) => (
                <motion.div
                  key={colIdx}
                  className={`dna-cell text-xs ${
                    hoveredCol === colIdx
                      ? val === 1
                        ? 'dna-cell-hover'
                        : 'bg-neon-cyan/5 border border-neon-cyan/20 text-slate-500'
                      : val === 1
                      ? 'dna-cell-active'
                      : 'dna-cell-inactive'
                  }`}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + (rowIdx * sequence.length + colIdx) * 0.003 }}
                >
                  {val}
                </motion.div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Encoding explanation */}
      {hoveredCol !== null && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-neon-cyan/10 border border-neon-cyan/20 rounded-lg"
        >
          <span className="text-xs text-slate-400">Position {hoveredCol}:</span>
          <span className="font-mono text-sm text-neon-cyan font-bold">{sequence[hoveredCol]}</span>
          <span className="text-xs text-slate-400">→</span>
          <span className="font-mono text-sm text-neon-cyan">
            [{NUCLEOTIDES.map((_, r) => matrix[r][hoveredCol]).join(', ')}]
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}
