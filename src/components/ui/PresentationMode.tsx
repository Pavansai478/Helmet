import React, { useState, useEffect } from 'react';
import { 
  X, 
  ChevronRight, 
  ChevronLeft, 
  Play, 
  Pause, 
  RotateCcw, 
  Presentation, 
  CheckCircle2, 
  Layers,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { DisplayMode, HelmetViewMode, PresentationStep } from '../../types/helmet';
import { PRESENTATION_STEPS } from '../../data/componentsData';

interface PresentationModeProps {
  onClose: () => void;
  onApplyStepCamera: (step: PresentationStep) => void;
}

export const PresentationMode: React.FC<PresentationModeProps> = ({
  onClose,
  onApplyStepCamera
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [timerSeconds, setTimerSeconds] = useState<number>(10);

  const step = PRESENTATION_STEPS[currentStepIndex];

  // Apply step changes
  useEffect(() => {
    if (step) {
      onApplyStepCamera(step);
      setTimerSeconds(10);
    }
  }, [currentStepIndex, step, onApplyStepCamera]);

  // Auto-play timer
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          // Go to next step
          if (currentStepIndex < PRESENTATION_STEPS.length - 1) {
            setCurrentStepIndex((curr) => curr + 1);
          } else {
            // Completed tour!
            try {
              confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
            } catch {}
            setIsPlaying(false);
          }
          return 10;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPlaying, currentStepIndex]);

  const handleNext = () => {
    if (currentStepIndex < PRESENTATION_STEPS.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      try {
        confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      } catch {}
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  return (
    <div 
      id="presentation-mode-card"
      className="fixed bottom-6 left-6 right-6 lg:left-auto lg:right-96 lg:w-[460px] z-40 bg-[#151619] border border-[#2a2d32] rounded shadow-2xl p-4 sm:p-5 animate-slide-up select-none"
    >
      {/* Top Header & Progress */}
      <div className="flex items-center justify-between pb-3 border-b border-[#2a2d32]">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-sm bg-[#2a2d32] border border-[#3f434a] text-[#f27d26] flex items-center justify-center">
            <Presentation className="w-4 h-4" />
          </div>
          <div>
            <div className="text-[10px] font-mono font-bold text-[#f27d26] uppercase">
              EPICS EXHIBITION TOUR ({currentStepIndex + 1}/{PRESENTATION_STEPS.length})
            </div>
            <div className="text-xs font-bold text-white uppercase font-mono truncate max-w-[240px]">
              {step.title}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Play/Pause Timer */}
          <button
            id="btn-presentation-playpause"
            onClick={() => setIsPlaying(!isPlaying)}
            className="px-2 py-1 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-300 text-xs font-mono flex items-center gap-1 transition-colors"
          >
            {isPlaying ? <Pause className="w-3 h-3 text-[#f27d26]" /> : <Play className="w-3 h-3 text-[#00ff00]" />}
            <span>{isPlaying ? `${timerSeconds}s` : 'PAUSED'}</span>
          </button>

          <button
            id="btn-presentation-close"
            onClick={onClose}
            className="w-7 h-7 rounded bg-[#2a2d32] hover:bg-[#3f434a] text-gray-400 hover:text-white flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Progress Dots Bar */}
      <div className="flex items-center gap-1.5 py-3">
        {PRESENTATION_STEPS.map((s, idx) => (
          <button
            key={s.id}
            id={`step-dot-${s.id}`}
            onClick={() => setCurrentStepIndex(idx)}
            className={`h-1.5 rounded-sm transition-all ${
              idx === currentStepIndex
                ? 'w-7 bg-[#f27d26] shadow-sm'
                : idx < currentStepIndex
                ? 'w-3 bg-[#f27d26]/40'
                : 'w-2 bg-[#2a2d32] hover:bg-[#3f434a]'
            }`}
            title={s.title}
          />
        ))}
      </div>

      {/* Step Content */}
      <div className="space-y-2.5">
        <div>
          <div className="text-xs font-mono font-semibold text-[#f27d26]">
            {step.subtitle}
          </div>
          <p className="text-xs text-gray-300 mt-1 leading-relaxed">
            {step.description}
          </p>
        </div>

        {/* Bullet Points */}
        <div className="space-y-1.5 bg-[#1c1e22] p-3 rounded border border-[#2a2d32]">
          {step.bulletPoints.map((pt, i) => (
            <div key={i} className="flex items-start gap-2 text-xs text-gray-300 font-mono">
              <span className="w-1.5 h-1.5 rounded-full bg-[#f27d26] mt-1.5 shrink-0" />
              <span>{pt}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Navigation Buttons */}
      <div className="flex items-center justify-between pt-3 mt-3 border-t border-[#2a2d32]">
        <button
          id="btn-presentation-prev"
          onClick={handlePrev}
          disabled={currentStepIndex === 0}
          className={`flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono font-medium border transition-colors ${
            currentStepIndex === 0
              ? 'opacity-30 cursor-not-allowed border-[#2a2d32] text-gray-600'
              : 'bg-[#2a2d32] hover:bg-[#3f434a] text-gray-200 border-[#3f434a]'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>PREV</span>
        </button>

        <span className="text-[11px] font-mono text-gray-500">
          STEP {currentStepIndex + 1} / {PRESENTATION_STEPS.length}
        </span>

        <button
          id="btn-presentation-next"
          onClick={handleNext}
          className="flex items-center gap-1 px-4 py-1.5 rounded bg-[#f27d26] hover:bg-[#ffa057] text-black text-xs font-mono font-bold transition-all"
        >
          <span>{currentStepIndex === PRESENTATION_STEPS.length - 1 ? 'FINISH TOUR' : 'NEXT STEP'}</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
