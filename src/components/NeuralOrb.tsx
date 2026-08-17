import React, { useState, useEffect } from 'react';
import { Sparkles, ShieldCheck, Check } from 'lucide-react';

interface NeuralOrbProps {
  statusText?: string;
  stageIndex?: number;
}

export const NeuralOrb: React.FC<NeuralOrbProps> = ({ statusText, stageIndex: customStage }) => {
  const [currentStage, setCurrentStage] = useState(0);

  const stages = [
    'Understanding your request...',
    'Finding relevant government services & schemes...',
    'Checking verified official sources...',
    'Preparing structured response...',
  ];

  useEffect(() => {
    if (customStage !== undefined) {
      setCurrentStage(customStage);
      return;
    }

    const interval = setInterval(() => {
      setCurrentStage((prev) => (prev < stages.length - 1 ? prev + 1 : prev));
    }, 1100);

    return () => clearInterval(interval);
  }, [customStage, stages.length]);

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center space-y-6">
      {/* Cinematic Animated Neural Orb */}
      <div className="relative w-28 h-28 flex items-center justify-center">
        {/* Outer orbital rings */}
        <div className="absolute inset-0 rounded-full border border-cyan-500/20 animate-spin" style={{ animationDuration: '14s' }} />
        <div className="absolute inset-2 rounded-full border border-blue-500/30 animate-spin" style={{ animationDuration: '9s', animationDirection: 'reverse' }} />
        
        {/* Floating orbit nodes */}
        <div className="absolute w-2.5 h-2.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#38BDF8] animate-orbit-node-1" />
        <div className="absolute w-2 h-2 rounded-full bg-orange-400 shadow-[0_0_10px_#F97316] animate-orbit-node-2" />
        <div className="absolute w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#10B981] animate-orbit-node-3" />

        {/* Central Glowing Core Nucleus */}
        <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-blue-600 via-cyan-400 to-indigo-500 animate-neural-core flex items-center justify-center shadow-2xl">
          <Sparkles className="w-5 h-5 text-white/90" />
        </div>
      </div>

      {/* Dynamic Processing Status */}
      <div className="space-y-2 max-w-sm">
        <div className="text-xs font-mono font-bold text-cyan-300 tracking-wide">
          {statusText || stages[currentStage]}
        </div>
        <p className="text-[11px] text-slate-400">
          Searching verified NIC and official government repositories
        </p>

        {/* Dynamic Stage Progression Dots */}
        <div className="flex items-center justify-center gap-1.5 pt-2">
          {stages.map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === currentStage
                  ? 'w-6 bg-cyan-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]'
                  : idx < currentStage
                  ? 'w-1.5 bg-emerald-400'
                  : 'w-1.5 bg-white/20'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
