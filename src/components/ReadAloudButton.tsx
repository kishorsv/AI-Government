import React from 'react';
import { Volume2, VolumeX, Sparkles } from 'lucide-react';
import { Language, Scheme } from '../types';
import { useSpeech } from '../context/SpeechContext';

interface ReadAloudButtonProps {
  scheme: Scheme;
  language: Language;
  variant?: 'default' | 'compact' | 'icon-only' | 'badge';
  customId?: string;
  className?: string;
}

export const ReadAloudButton: React.FC<ReadAloudButtonProps> = ({
  scheme,
  language,
  variant = 'default',
  customId,
  className = '',
}) => {
  const { speakScheme, stopSpeaking, isSpeaking } = useSpeech();
  const id = customId || scheme.id;
  const active = isSpeaking(id);

  const getLabel = () => {
    if (active) {
      if (language === 'hi') return 'रोकें (Stop)';
      if (language === 'kn') return 'ನಿಲ್ಲಿಸಿ (Stop)';
      return 'Stop Reading';
    }
    if (language === 'hi') return 'सुनें (Read Aloud)';
    if (language === 'kn') return 'ಆಲಿಸಿ (Read Aloud)';
    return 'Read Aloud';
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (active) {
      stopSpeaking();
    } else {
      speakScheme(scheme, language, id);
    }
  };

  if (variant === 'icon-only') {
    return (
      <button
        type="button"
        onClick={handleClick}
        title={getLabel()}
        aria-label={`${getLabel()} for ${scheme.name}`}
        aria-pressed={active}
        className={`p-2 rounded-xl transition-all duration-200 flex items-center justify-center ${
          active
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 ring-2 ring-amber-400/30'
            : 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-cyan-300 border border-white/10'
        } ${className}`}
      >
        {active ? (
          <div className="flex items-center gap-1">
            <VolumeX className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-2 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '0ms' }} />
              <span className="w-0.5 h-3 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '150ms' }} />
              <span className="w-0.5 h-1.5 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '300ms' }} />
            </span>
          </div>
        ) : (
          <Volume2 className="w-4 h-4" />
        )}
      </button>
    );
  }

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${getLabel()} for ${scheme.name}`}
        aria-pressed={active}
        className={`py-1.5 px-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 ${
          active
            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 ring-1 ring-amber-400/40 shadow-sm shadow-amber-500/20'
            : 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-white border border-white/10'
        } ${className}`}
      >
        {active ? (
          <>
            <span className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-2 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '0ms' }} />
              <span className="w-0.5 h-3 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '150ms' }} />
              <span className="w-0.5 h-1.5 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '300ms' }} />
            </span>
            <span className="text-[11px] font-bold text-amber-300">{getLabel()}</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[11px] font-medium">{getLabel()}</span>
          </>
        )}
      </button>
    );
  }

  if (variant === 'badge') {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label={`${getLabel()} for ${scheme.name}`}
        aria-pressed={active}
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-all duration-200 ${
          active
            ? 'bg-amber-500/25 text-amber-200 border border-amber-500/50 shadow-md shadow-amber-500/20 ring-1 ring-amber-400/50'
            : 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30'
        } ${className}`}
      >
        {active ? (
          <>
            <span className="flex items-end gap-0.5 h-3">
              <span className="w-0.5 h-2 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '0ms' }} />
              <span className="w-0.5 h-3 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '150ms' }} />
              <span className="w-0.5 h-1.5 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '300ms' }} />
            </span>
            <span>{getLabel()}</span>
          </>
        ) : (
          <>
            <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>{getLabel()}</span>
          </>
        )}
      </button>
    );
  }

  // Default button variant
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={`${getLabel()} for ${scheme.name}`}
      aria-pressed={active}
      className={`py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all duration-200 ${
        active
          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-md shadow-amber-500/20 ring-1 ring-amber-400/40 animate-pulse'
          : 'bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 hover:text-cyan-300 border border-white/10'
      } ${className}`}
    >
      {active ? (
        <>
          <span className="flex items-end gap-0.5 h-3">
            <span className="w-0.5 h-2 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '0ms' }} />
            <span className="w-0.5 h-3 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '150ms' }} />
            <span className="w-0.5 h-1.5 bg-amber-400 animate-bounce rounded-full" style={{ animationDelay: '300ms' }} />
          </span>
          <span>{getLabel()}</span>
        </>
      ) : (
        <>
          <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>{getLabel()}</span>
        </>
      )}
    </button>
  );
};
