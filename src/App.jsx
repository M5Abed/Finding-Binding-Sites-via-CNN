import { useState, useMemo, useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import HeroSection from './components/HeroSection';
import OneHotEncoding from './components/OneHotEncoding';
import Conv1DScanner from './components/Conv1DScanner';
import MaxPooling from './components/MaxPooling';
import DenseLayers from './components/DenseLayers';
import SaliencyMap from './components/SaliencyMap';
import {
  DEFAULT_MOTIF,
  DEFAULT_SEQUENCE,
  oneHotEncode,
  generateFilter,
  computeActivations,
  maxPool,
  computeSaliency,
  computeDenseLayers,
} from './utils/dna';

/**
 * App — Root component managing global state and pipeline data flow.
 * Each section represents a step in the 1D CNN pipeline.
 */
export default function App() {
  /* ---- Global state ---- */
  const [sequence, setSequence] = useState(DEFAULT_SEQUENCE);
  const [motif, setMotif] = useState(DEFAULT_MOTIF);
  const [activeStep, setActiveStep] = useState(0);
  const [poolSize, setPoolSize] = useState(2);
  const sectionRefs = useRef([]);

  /* ---- Derived data (recalculated when sequence changes) ---- */
  const matrix = useMemo(() => oneHotEncode(sequence), [sequence]);
  const filter = useMemo(() => generateFilter(motif), [motif]);
  const activations = useMemo(() => computeActivations(matrix, filter), [matrix, filter]);
  const pooled = useMemo(() => maxPool(activations, poolSize), [activations, poolSize]);
  const denseData = useMemo(() => computeDenseLayers(pooled, motif.length), [pooled, motif.length]);
  const prediction = denseData.prediction;
  const saliency = useMemo(() => computeSaliency(sequence, motif), [sequence, motif]);

  /* ---- Step definitions ---- */
  const steps = [
    { id: 0, label: 'Input' },
    { id: 1, label: 'Encode' },
    { id: 2, label: 'Conv1D' },
    { id: 3, label: 'Pool' },
    { id: 4, label: 'Dense' },
    { id: 5, label: 'Interpret' },
  ];

  /** Scroll to a section and set it as active */
  const goToStep = (idx) => {
    setActiveStep(idx);
  };

  /** Advance to the next step */
  const nextStep = () => {
    if (activeStep < steps.length - 1) goToStep(activeStep + 1);
  };

  /** Effect to scroll automatically when a new section is activated and rendered */
  useEffect(() => {
    // Wait briefly for React to render the new conditional component, then scroll to its ref
    const timer = setTimeout(() => {
      sectionRefs.current[activeStep]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
    return () => clearTimeout(timer);
  }, [activeStep]);

  /** Go back to previous step */
  const prevStep = () => {
    if (activeStep > 0) goToStep(activeStep - 1);
  };

  return (
    <div className="min-h-screen bg-deep-bg bg-grid relative">
      {/* ===== Sticky Top Navigation ===== */}
      <nav className="sticky top-0 z-40 bg-deep-bg/80 backdrop-blur-xl border-b border-border-dim">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded border border-neon-cyan/30 bg-[#0c1220] flex items-center justify-center shadow-[0_0_10px_rgba(0,240,255,0.2)]">
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5 text-neon-cyan">
                <path d="M5 6C5 6 8.5 12 12 12C15.5 12 19 18 19 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                <path d="M5 18C5 18 8.5 12 12 12C15.5 12 19 6 19 6" stroke="url(#nav-grad)" strokeWidth="2" strokeLinecap="round"/>
                <circle cx="12" cy="12" r="2.5" fill="#00f0ff" />
                <circle cx="5" cy="6" r="1.5" fill="#a855f7" />
                <circle cx="19" cy="18" r="1.5" fill="#a855f7" />
                <circle cx="19" cy="6" r="1.5" fill="#00f0ff" />
                <circle cx="5" cy="18" r="1.5" fill="#00f0ff" />
                <defs>
                  <linearGradient id="nav-grad" x1="5" y1="18" x2="19" y2="6" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#a855f7" />
                    <stop offset="1" stopColor="#00f0ff" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="font-bold text-sm tracking-[0.15em] text-white hidden sm:inline uppercase">
              TFBS x CNN
            </span>
          </div>

          {/* Step pills */}
          <div className="flex items-center gap-1">
            {steps.map((step) => (
              <button
                key={step.id}
                onClick={() => goToStep(step.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all duration-300 ${
                  activeStep === step.id
                    ? 'bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/40'
                    : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
                }`}
              >
                {step.label}
              </button>
            ))}
          </div>

          {/* Next / Prev controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={prevStep}
              disabled={activeStep === 0}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-white/5 text-slate-400 hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              ← Prev
            </button>
            <button
              onClick={nextStep}
              disabled={activeStep === steps.length - 1}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-neon-cyan/20 text-neon-cyan border border-neon-cyan/30 hover:bg-neon-cyan/30 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            >
              Next →
            </button>
          </div>
        </div>
      </nav>

      {/* ===== Main Content ===== */}
      <main className="max-w-6xl mx-auto px-4 py-8 space-y-16">
        <AnimatePresence>
          <section ref={(el) => (sectionRefs.current[0] = el)}>
            <HeroSection sequence={sequence} setSequence={setSequence} motif={motif} setMotif={setMotif} onNext={nextStep} />
          </section>

          {activeStep >= 1 && (
            <section ref={(el) => (sectionRefs.current[1] = el)}>
              <OneHotEncoding sequence={sequence} matrix={matrix} />
            </section>
          )}

          {activeStep >= 2 && (
            <section ref={(el) => (sectionRefs.current[2] = el)}>
              <Conv1DScanner
                sequence={sequence}
                matrix={matrix}
                filter={filter}
                activations={activations}
                motif={motif}
              />
            </section>
          )}

          {activeStep >= 3 && (
            <section ref={(el) => (sectionRefs.current[3] = el)}>
              <MaxPooling 
                activations={activations} 
                pooled={pooled} 
                poolSize={poolSize} 
                setPoolSize={setPoolSize} 
              />
            </section>
          )}

          {activeStep >= 4 && (
            <section ref={(el) => (sectionRefs.current[4] = el)}>
              <DenseLayers pooled={pooled} denseData={denseData} />
            </section>
          )}

          {activeStep >= 5 && (
            <section ref={(el) => (sectionRefs.current[5] = el)}>
              <SaliencyMap sequence={sequence} saliency={saliency} prediction={prediction} motif={motif} />
            </section>
          )}
        </AnimatePresence>
      </main>

      {/* ===== Footer ===== */}
      <footer className="text-center py-8 text-slate-600 text-[10px] uppercase tracking-widest border-t border-border-dim mt-16 font-mono">
        TFBS x CNN Visualizer — An educational tool for understanding 1D Convolutional Neural Networks
      </footer>
    </div>
  );
}
