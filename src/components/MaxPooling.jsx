import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * MaxPooling — Step 3
 * Animates the max pooling operation: grouping activation scores into pairs
 * and extracting only the maximum from each group.
 */
export default function MaxPooling({ activations, pooled, poolSize, setPoolSize }) {
  const [animPhase, setAnimPhase] = useState('idle'); // idle | grouping | extracting | done
  const [activeGroup, setActiveGroup] = useState(-1);
  const timerRef = useRef(null);

  /** Reset if activations or poolSize changes during animation */
  useEffect(() => {
    handleReset();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activations, poolSize]);

  /** Run the pooling animation sequence */
  const runAnimation = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    setAnimPhase('grouping');
    setActiveGroup(-1);

    // Sequentially highlight each group (batch updates for large arrays)
    const numGroups = Math.ceil(activations.length / poolSize);
    const stepSize = Math.max(1, Math.ceil(numGroups / 20)); // Limit to ~20 visual jumps max
    let current = -1;

    timerRef.current = setInterval(() => {
      current += stepSize;
      setActiveGroup(current);
      
      if (current >= numGroups) {
        clearInterval(timerRef.current);
        setTimeout(() => setAnimPhase('extracting'), 400);
        setTimeout(() => setAnimPhase('done'), 1200);
      }
    }, 150);
  };

  const handleReset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setAnimPhase('idle');
    setActiveGroup(-1);
  };

  /** Group activations into pools of poolSize */
  const groups = [];
  for (let i = 0; i < activations.length; i += poolSize) {
    groups.push(activations.slice(i, i + poolSize));
  }

  const maxScore = Math.max(...activations, 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="step-card p-6 md:p-10"
    >
      {/* Header */}
      <div className="mb-6">
        <span className="step-badge mb-3">Step 3</span>
        <h2 className="text-2xl font-bold text-slate-200 mt-3">Max Pooling</h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Pooling reduces dimensionality by keeping only the strongest signal from each group
          of {poolSize} activations. This preserves the important features while reducing computation.
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-6">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={runAnimation}
          disabled={animPhase === 'grouping' || animPhase === 'extracting'}
          className="px-5 py-2 text-sm font-semibold rounded-lg bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 hover:bg-neon-cyan/30 disabled:opacity-40 transition-all"
        >
          ▶ Animate Pooling
        </motion.button>
        <button
          onClick={handleReset}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 transition-all"
        >
          ↺ Reset
        </button>
        <span className={`text-xs font-mono px-2 py-1 rounded ${
          animPhase === 'done' ? 'bg-neon-green/20 text-neon-green' : 'bg-white/5 text-slate-500'
        }`}>
          {animPhase === 'idle' ? 'Ready' : animPhase === 'grouping' ? 'Grouping...' : animPhase === 'extracting' ? 'Extracting max...' : '✓ Complete'}
        </span>

        {/* Pool Size Selector */}
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-slate-500 uppercase tracking-wide">Pool Size:</span>
          <div className="flex bg-deep-bg border border-border-dim rounded-lg overflow-hidden">
            {[2, 3, 4].map(size => (
              <button
                key={size}
                disabled={animPhase !== 'idle'}
                onClick={() => setPoolSize(size)}
                className={`px-3 py-1 text-xs font-mono transition-all ${
                  poolSize === size 
                    ? 'bg-neon-cyan/20 text-neon-cyan border-b-2 border-neon-cyan' 
                    : 'text-slate-400 hover:bg-slate-800 disabled:opacity-50'
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Input activations */}
      <div className="mb-2">
        <span className="text-xs text-slate-500 uppercase tracking-wide">Input: Activation Scores ({activations.length} values)</span>
      </div>

      <div className="flex flex-wrap gap-1 mb-6">
        {groups.map((group, gIdx) => (
          <div
            key={gIdx}
            className={`flex gap-[2px] rounded-lg p-1 transition-all duration-300 ${
              animPhase !== 'idle' && (activeGroup >= gIdx || animPhase === 'extracting' || animPhase === 'done')
                ? 'border-2 border-neon-purple/50 bg-neon-purple/5'
                : 'border-2 border-transparent'
            }`}
          >
            {group.map((score, sIdx) => {
              const globalIdx = gIdx * poolSize + sIdx;
              const isMax = score === pooled[gIdx];
              const showExtraction = (animPhase === 'extracting' || animPhase === 'done') && !isMax;

              return (
                <motion.div
                  key={globalIdx}
                  className={`relative flex flex-col items-center justify-end rounded-md overflow-hidden transition-all duration-300 ${
                    showExtraction ? 'opacity-20' : ''
                  }`}
                  style={{ width: 32, height: 64 }}
                  animate={{
                    opacity: showExtraction ? 0.15 : 1,
                    scale: (animPhase === 'extracting' || animPhase === 'done') && isMax ? 1.1 : 1,
                  }}
                >
                  {/* Bar */}
                  <motion.div
                    className={`w-full rounded-t-sm ${
                      (animPhase === 'extracting' || animPhase === 'done') && isMax
                        ? 'bg-neon-green'
                        : activeGroup >= gIdx || animPhase === 'extracting' || animPhase === 'done'
                        ? 'bg-neon-purple/60'
                        : 'bg-slate-600/60'
                    }`}
                    style={{
                      height: `${Math.max((score / maxScore) * 100, 5)}%`,
                    }}
                  />
                  {/* Score label */}
                  <span className="text-[9px] font-mono text-slate-400 mt-0.5">
                    {score.toFixed(1)}
                  </span>
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Arrow down */}
      {(animPhase === 'extracting' || animPhase === 'done') && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center text-neon-cyan text-2xl mb-4"
        >
          ↓ Max from each group ↓
        </motion.div>
      )}

      {/* Output pooled values */}
      {(animPhase === 'extracting' || animPhase === 'done') && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="text-xs text-slate-500 uppercase tracking-wide">
            Output: Pooled Values ({pooled.length} values — {Math.round((1 - pooled.length / activations.length) * 100)}% reduction)
          </span>
          <div className="flex flex-wrap gap-2 mt-2">
            {pooled.map((val, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
                className="flex flex-col items-center justify-end rounded-lg border border-neon-green/30 bg-neon-green/10 p-1"
                style={{ width: 40, height: 64 }}
              >
                <motion.div
                  className="w-full bg-neon-green rounded-t-sm"
                  style={{ height: `${Math.max((val / maxScore) * 100, 5)}%` }}
                />
                <span className="text-[9px] font-mono text-neon-green mt-0.5 font-bold">
                  {val.toFixed(1)}
                </span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
