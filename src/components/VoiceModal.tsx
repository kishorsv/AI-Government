import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, X, Sparkles, AlertCircle } from 'lucide-react';
import { Language } from '../types';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscriptReady: (transcript: string) => void;
  language: Language;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  isOpen,
  onClose,
  onTranscriptReady,
  language,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [voiceStatus, setVoiceStatus] = useState<'listening' | 'processing' | 'ready'>('listening');
  const [speechError, setSpeechError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) {
      setIsListening(false);
      setTranscript('');
      setSpeechError(null);
      return;
    }

    // Check for browser SpeechRecognition API
    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setSpeechError('Speech recognition is not supported in this browser. You can type your query in the search bar.');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';

      recognition.onstart = () => {
        setIsListening(true);
        setVoiceStatus('listening');
        setSpeechError(null);
      };

      recognition.onresult = (event: any) => {
        const current = event.resultIndex;
        const currentTranscript = event.results[current][0].transcript;
        setTranscript(currentTranscript);
      };

      recognition.onerror = (event: any) => {
        console.warn('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setSpeechError('Microphone permission was denied. Please allow microphone access in your browser settings.');
        } else {
          setSpeechError('Could not capture audio. Please try again or type your question.');
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setVoiceStatus('processing');
        if (transcript.trim()) {
          setTimeout(() => {
            onTranscriptReady(transcript.trim());
            onClose();
          }, 600);
        }
      };

      recognition.start();

      return () => {
        try {
          recognition.stop();
        } catch (e) {
          // ignore
        }
      };
    } catch (err) {
      setSpeechError('Unable to initialize voice assistant.');
    }
  }, [isOpen, language]);

  if (!isOpen) return null;

  const handleManualSubmit = () => {
    if (transcript.trim()) {
      onTranscriptReady(transcript.trim());
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-md bg-[#070E20]/95 border border-white/15 rounded-3xl p-8 shadow-2xl flex flex-col items-center text-center space-y-6 animate-in zoom-in-95 duration-200">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Central Orb & Waveform */}
        <div className="relative flex flex-col items-center justify-center pt-4">
          <div className="relative w-28 h-28 flex items-center justify-center">
            {/* Pulsing rings */}
            <div className={`absolute inset-0 rounded-full border-2 border-cyan-400/40 ${isListening ? 'animate-ping' : ''}`} style={{ animationDuration: '2s' }} />
            <div className="absolute inset-3 rounded-full bg-cyan-500/10 backdrop-blur-md" />

            {/* Glowing Microphone Core */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-[0_0_30px_rgba(56,189,248,0.7)]">
              <Mic className="w-8 h-8 text-slate-950 animate-pulse" />
            </div>
          </div>

          {/* Audio Waveform Bars */}
          {isListening && (
            <div className="flex items-center justify-center gap-1.5 h-8 mt-4">
              <div className="w-1 bg-cyan-400 rounded-full wave-bar-1" />
              <div className="w-1 bg-cyan-400 rounded-full wave-bar-2" />
              <div className="w-1 bg-cyan-300 rounded-full wave-bar-3" />
              <div className="w-1 bg-cyan-400 rounded-full wave-bar-4" />
              <div className="w-1 bg-cyan-500 rounded-full wave-bar-5" />
            </div>
          )}
        </div>

        {/* State Information */}
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white tracking-tight">
            {isListening ? 'Listening...' : voiceStatus === 'processing' ? 'Understanding...' : 'Voice Assistant'}
          </h3>
          <p className="text-xs text-slate-400">
            Speak in English, हिंदी, or ಕನ್ನಡ about any government scheme, service, or portal.
          </p>
        </div>

        {/* Live Transcript Display */}
        <div className="w-full min-h-[60px] p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-sm text-slate-200 flex items-center justify-center italic">
          {transcript ? (
            <span>&ldquo;{transcript}&rdquo;</span>
          ) : (
            <span className="text-slate-500 not-italic">Say e.g., &ldquo;Find student scholarship schemes in Karnataka&rdquo;</span>
          )}
        </div>

        {speechError && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{speechError}</span>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center gap-3 w-full">
          {transcript.trim() && (
            <button
              onClick={handleManualSubmit}
              className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold text-xs shadow-lg shadow-cyan-500/20 transition-colors"
            >
              Ask GovAI Now
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-xs transition-colors"
          >
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
};
