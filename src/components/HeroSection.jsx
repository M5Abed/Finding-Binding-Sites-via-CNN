import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { generateRandomDNA, findMotifIndices } from '../utils/dna';

/**
 * HeroSection — Step 0: Data Input
 * Displays the header, DNA sequence editor, motif highlighting, and "Generate Random" button.
 */
export default function HeroSection({ sequence, setSequence, motif, setMotif, onNext }) {
  const [inputValue, setInputValue] = useState(sequence);
  const [motifInput, setMotifInput] = useState(motif);

  const motifRanges = useMemo(() => findMotifIndices(sequence, motif), [sequence, motif]);

  /** Handle edits — only allow A, C, G, T characters */
  const handleInput = (e) => {
    const cleaned = e.target.value.toUpperCase().replace(/[^ACGT]/g, '');
    setInputValue(cleaned);
    if (cleaned.length >= 10) setSequence(cleaned);
  };

  const handleMotifInput = (e) => {
    const cleaned = e.target.value.toUpperCase().replace(/[^ACGT]/g, '');
    setMotifInput(cleaned);
    if (cleaned.length >= 4 && cleaned.length <= 30) setMotif(cleaned);
  };

  /** Generate a random sequence and update state */
  const handleRandom = () => {
    const newSeq = generateRandomDNA(50, true, motif);
    setInputValue(newSeq);
    setSequence(newSeq);
  };

  /** Check if a position index falls within any motif range */
  const isInMotif = (idx) => motifRanges.some((start) => idx >= start && idx < start + motif.length);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: 'easeOut' }}
      className="step-card p-8 md:p-12"
    >
      {/* Header */}
      <div className="text-center mb-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="inline-block mb-4"
        >
          <span className="step-badge">🧬 Interactive Demo</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-4xl md:text-5xl font-extrabold mb-4 leading-tight"
        >
          <span className="text-white">
            Finding the Hidden Code
          </span>
          <br />
          <span className="text-slate-300 text-2xl md:text-3xl font-semibold">
            CNNs in DNA
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-slate-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed"
        >
          Watch a 1D Convolutional Neural Network scan DNA to find transcription factor binding sites.
          Enter a DNA sequence below to see the full pipeline in action.
        </motion.p>
      </div>

      {/* DNA Sequence Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="max-w-3xl mx-auto"
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="relative md:col-span-2">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              <span>DNA Sequence (A, C, G, T)</span>
              <span className="text-neon-cyan">{inputValue.length} Bases</span>
            </label>
            <input
              type="text"
              value={inputValue}
              onChange={handleInput}
              maxLength={500}
              spellCheck={false}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 font-mono text-lg tracking-[0.2em] text-slate-200 focus:outline-none focus:border-neon-cyan/50 transition-all"
              placeholder="Sequence..."
            />
          </div>
          <div className="relative md:col-span-1">
            <label className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              <span>Target Motif</span>
              <span className="text-neon-green">{motifInput.length >= 4 ? `${motifInput.length} Bases` : 'Min 4'}</span>
            </label>
            <input
              type="text"
              value={motifInput}
              onChange={handleMotifInput}
              maxLength={30}
              spellCheck={false}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 font-mono text-lg tracking-[0.2em] text-slate-200 focus:outline-none focus:border-neon-green/50 transition-all"
              placeholder="Motif..."
            />
          </div>
        </div>
        
        <div className="flex justify-center mb-6">
          <button
            onClick={handleRandom}
            className="px-6 py-2 text-sm font-semibold rounded-lg bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 transition-all"
          >
            🎲 Generate Random
          </button>
        </div>

        {/* Visual DNA sequence with motif highlighting */}
        <div className="flex flex-wrap gap-1 justify-center mb-6">
          {Array.from(sequence).map((base, idx) => (
            <motion.span
              key={`${idx}-${base}`}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7 + idx * 0.02, duration: 0.2 }}
              className={`inline-flex items-center justify-center w-8 h-9 font-mono font-bold text-sm rounded-md transition-all ${
                isInMotif(idx)
                  ? 'motif-highlight text-neon-green'
                  : base === 'A'
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                  : base === 'C'
                  ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                  : base === 'G'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                  : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
              }`}
            >
              {base}
            </motion.span>
          ))}
        </div>

        {/* Legend */}
        {motifRanges.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="text-center text-xs text-slate-500"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-neon-green/10 border border-neon-green/20 rounded-full">
              <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse"></span>
              Target motif: <span className="font-mono text-neon-green">{motif}</span> detected
            </span>
          </motion.div>
        )}

        {/* Next button */}
        <div className="text-center mt-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onNext}
            className="px-8 py-3 text-sm font-bold rounded-xl bg-neon-cyan text-slate-900 hover:bg-sky-400 transition-all"
          >
            Begin Pipeline →
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}
