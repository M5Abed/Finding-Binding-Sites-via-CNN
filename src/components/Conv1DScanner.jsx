import { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { NUCLEOTIDES, findMotifIndices } from '../utils/dna';

/**
 * Conv1DScanner — Step 2: The core animation.
 * Shows a sliding filter overlay scanning the one-hot encoded DNA matrix,
 * with live activation score computation. Scores spike when the filter
 * passes over the target motif.
 */
export default function Conv1DScanner({ sequence, matrix, filter, activations, motif }) {
  const FILTER_WIDTH = filter[0].length; // 8
  const maxPos = sequence.length - FILTER_WIDTH;

  const [filterPos, setFilterPos] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(600); // ms per step
  const intervalRef = useRef(null);
  const scrollContainerRef = useRef(null);

  const motifStarts = useMemo(() => findMotifIndices(sequence, motif), [sequence, motif]);

  /** Check if current filter position overlaps the motif */
  const isOverMotif = useMemo(() => {
    return motifStarts.some(
      (start) => filterPos <= start + motif.length - 1 && filterPos + FILTER_WIDTH - 1 >= start
    );
  }, [filterPos, motifStarts, FILTER_WIDTH, motif]);

  /** Is the filter perfectly aligned with the motif? */
  const isPerfectMatch = useMemo(() => {
    return motifStarts.includes(filterPos);
  }, [filterPos, motifStarts]);

  /** Current activation score at filter position */
  const currentScore = activations[filterPos] ?? 0;
  const maxScore = Math.max(...activations);

  /** Play/Pause scanning animation */
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        setFilterPos((prev) => {
          if (prev >= maxPos) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
    }
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, speed, maxPos]);

  const handlePlay = () => {
    if (filterPos >= maxPos) setFilterPos(0);
    setIsPlaying(!isPlaying);
  };

  const handleReset = () => {
    setIsPlaying(false);
    setFilterPos(0);
  };

  /** Cell width matching the OneHotEncoding grid */
  const cellSize = 28;

  /** Auto-scroll to keep the moving filter centered horizontally */
  useEffect(() => {
    if (scrollContainerRef.current) {
      const container = scrollContainerRef.current;
      const filterPixelLeft = 40 + filterPos * cellSize; // 40px offsets the label col
      const centerOffset = container.clientWidth / 2 - (FILTER_WIDTH * cellSize) / 2;
      
      container.scrollTo({
        left: Math.max(0, filterPixelLeft - centerOffset),
        behavior: isPlaying ? 'smooth' : 'auto'
      });
    }
  }, [filterPos, cellSize, FILTER_WIDTH, isPlaying]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="step-card p-6 md:p-10"
    >
      {/* Header */}
      <div className="mb-6">
        <span className="step-badge mb-3">Step 2</span>
        <h2 className="text-2xl font-bold text-slate-200 mt-3">Conv1D Layer — The Scanner</h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          A learned filter slides across the DNA matrix, computing dot products at each position.
          Watch how the activation spikes when it finds the binding motif.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={handlePlay}
          className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all ${
            isPlaying
              ? 'bg-neon-pink/20 text-neon-pink border border-neon-pink/30'
              : 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 hover:bg-neon-cyan/30'
          }`}
        >
          {isPlaying ? '⏸ Pause' : '▶ Play Scan'}
        </motion.button>

        <button
          onClick={handleReset}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 transition-all"
        >
          ↺ Reset
        </button>

        {/* Speed slider */}
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-slate-500">Speed:</span>
          <input
            type="range"
            min={100}
            max={1200}
            step={50}
            value={1300 - speed}
            onChange={(e) => setSpeed(1300 - Number(e.target.value))}
            className="w-24 accent-neon-cyan"
          />
          <span className="text-xs text-slate-500 font-mono w-12">{speed}ms</span>
        </div>

        {/* Position indicator */}
        <div className="text-xs text-slate-500 font-mono">
          pos: {filterPos + 1}/{maxPos + 1}
        </div>
      </div>

      {/* Matrix + Filter Overlay */}
      <div ref={scrollContainerRef} className="overflow-x-auto pb-4">
        <div className="relative inline-block min-w-max">
          {/* DNA letters row */}
          <div className="flex items-end" style={{ paddingLeft: 40 }}>
            {Array.from(sequence).map((base, idx) => {
              const inFilter = idx >= filterPos && idx < filterPos + FILTER_WIDTH;
              return (
                <div
                  key={idx}
                  className={`dna-cell font-mono font-bold text-xs transition-all duration-200 ${
                    inFilter
                      ? isPerfectMatch
                        ? 'text-neon-green scale-110'
                        : 'text-neon-purple scale-105'
                      : 'text-slate-500'
                  }`}
                >
                  {base}
                </div>
              );
            })}
          </div>

          {/* Matrix rows with filter overlay */}
          <div className="relative mt-1">
            {NUCLEOTIDES.map((nuc, rowIdx) => (
              <div key={nuc} className="flex items-center">
                <div className={`w-10 shrink-0 text-right pr-2 font-mono text-xs font-bold ${
                  nuc === 'A' ? 'text-blue-400' : nuc === 'C' ? 'text-amber-400' : nuc === 'G' ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {nuc}
                </div>
                {matrix[rowIdx].map((val, colIdx) => {
                  const inFilter = colIdx >= filterPos && colIdx < filterPos + FILTER_WIDTH;
                  return (
                    <div
                      key={colIdx}
                      className={`dna-cell text-xs transition-all duration-200 ${
                        inFilter
                          ? val === 1
                            ? isPerfectMatch
                              ? 'bg-neon-green/30 text-neon-green border border-neon-green/60'
                              : 'bg-neon-purple/25 text-neon-purple border border-neon-purple/50'
                            : 'bg-neon-purple/5 text-slate-600 border border-neon-purple/20'
                          : val === 1
                          ? 'dna-cell-active'
                          : 'dna-cell-inactive'
                      }`}
                    >
                      {val}
                    </div>
                  );
                })}
              </div>
            ))}

            {/* Animated filter overlay border */}
            <motion.div
              className="filter-overlay"
              style={{ width: cellSize * FILTER_WIDTH + 2 }}
              animate={{
                left: 40 + filterPos * cellSize,
                borderColor: isPerfectMatch
                  ? 'rgba(16, 185, 129, 0.8)' // Emerald
                  : 'rgba(139, 92, 246, 0.6)', // Violet
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            />
          </div>
        </div>
      </div>

      {/* Position slider */}
      <div className="mt-4 max-w-lg">
        <input
          type="range"
          min={1}
          max={maxPos + 1}
          value={filterPos + 1}
          onChange={(e) => {
            setIsPlaying(false);
            setFilterPos(Number(e.target.value) - 1);
          }}
          className="w-full accent-neon-purple"
        />
      </div>

      {/* Learned Filter Weights Container */}
      <div className="mt-8 mb-2">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Learned Filter Weights (Model's target signature)
          </span>
        </div>
        <div className="inline-block bg-deep-bg border border-border-dim rounded-xl p-4 overflow-x-auto max-w-full">
          <div className="flex gap-3">
            {/* Nucleotide Labels */}
            <div className="flex flex-col gap-[2px] pr-3 border-r border-slate-700/50 justify-center">
              {NUCLEOTIDES.map(nuc => (
                <div key={`label-${nuc}`} className={`h-6 flex items-center font-mono text-xs font-bold ${
                  nuc === 'A' ? 'text-blue-400' : nuc === 'C' ? 'text-amber-400' : nuc === 'G' ? 'text-emerald-400' : 'text-rose-400'
                }`}>
                  {nuc}
                </div>
              ))}
            </div>
            
            {/* Weights Matrix */}
            <div className="flex gap-[2px]">
              {filter[0].map((_, colIdx) => (
                <div key={`col-${colIdx}`} className="flex flex-col gap-[2px]">
                  {filter.map((row, rowIdx) => {
                    const weight = row[colIdx];
                    const isPositive = weight > 0;
                    // Highlight very strong positive weights
                    const isStrong = weight > 0.4;
                    
                    return (
                      <div
                        key={`cell-${rowIdx}-${colIdx}`}
                        className={`w-11 h-6 flex items-center justify-center text-[10px] font-mono rounded-[2px] transition-colors ${
                          isStrong 
                            ? 'bg-neon-green/20 text-neon-green border border-neon-green/30 font-bold' 
                            : isPositive 
                              ? 'bg-emerald-500/10 text-emerald-400/80 border border-emerald-500/20' 
                              : 'bg-slate-800/50 text-slate-500 border border-transparent'
                        }`}
                        title={`Weight: ${weight.toFixed(3)}`}
                      >
                        {weight > 0 ? '+' : ''}{weight.toFixed(2)}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Activation Score Display */}
      <motion.div
        className={`mt-6 p-4 rounded-xl border transition-all duration-300 ${
          isPerfectMatch
            ? 'bg-neon-green/10 border-neon-green/40 shadow-neon-green'
            : isOverMotif
            ? 'bg-neon-purple/10 border-neon-purple/30'
            : 'bg-card-bg border-border-dim'
        }`}
        animate={{ scale: isPerfectMatch ? 1.02 : 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <span className="text-xs text-slate-500 uppercase tracking-wide">Calculation</span>
            <p className="font-mono text-sm text-slate-300 mt-1">
              Filter × Matrix[{filterPos + 1}:{filterPos + FILTER_WIDTH + 1}] = 
            </p>
          </div>
          <div className="text-center">
            <span className="text-xs text-slate-500 uppercase tracking-wide">Activation Score</span>
            <motion.p
              className={`font-mono text-3xl font-bold mt-1 ${
                isPerfectMatch ? 'text-neon-green text-glow-green' : 'text-neon-cyan'
              }`}
              animate={{ scale: isPerfectMatch ? [1, 1.2, 1] : 1 }}
              transition={{ duration: 0.5 }}
            >
              {currentScore.toFixed(2)}
            </motion.p>
          </div>
          {isPerfectMatch && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="px-3 py-1 bg-neon-green/20 text-neon-green text-xs font-bold rounded-full border border-neon-green/40"
            >
              🎯 MOTIF MATCH!
            </motion.span>
          )}
        </div>
      </motion.div>

      {/* Activation Score Bar Chart (mini preview) */}
      <div className="mt-6">
        <span className="text-xs text-slate-500 uppercase tracking-wide">All Activation Scores</span>
        <div className="flex items-end gap-[2px] mt-2 h-20">
          {activations.map((score, idx) => {
            const barHeight = maxScore > 0 ? (score / maxScore) * 100 : 0;
            const isActive = idx === filterPos;
            const isMotifPos = motifStarts.includes(idx);
            return (
              <motion.div
                key={idx}
                className={`flex-1 rounded-t-sm transition-all duration-200 ${
                  isActive
                    ? isMotifPos
                      ? 'bg-neon-green shadow-neon-green'
                      : 'bg-neon-cyan'
                    : isMotifPos
                    ? 'bg-neon-green/40'
                    : 'bg-slate-700/50'
                }`}
                style={{ height: `${Math.max(barHeight, 2)}%` }}
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(barHeight, 2)}%` }}
                transition={{ delay: idx * 0.02 }}
              />
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
