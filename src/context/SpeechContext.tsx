import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import { Language, Scheme } from '../types';
import {
  formatSchemeForSpeech,
  getBcp47ForLanguage,
  getBestVoiceForLanguage,
  isSpeechSynthesisSupported,
  playNeuralTTS,
} from '../utils/speech';
import { useToast } from '../components/Toast';

interface SpeechContextType {
  currentSpeakingId: string | null;
  isPlaying: boolean;
  speakScheme: (scheme: Scheme, language: Language, customId?: string) => void;
  speakText: (id: string, text: string, language: Language, useNeural?: boolean) => void;
  stopSpeaking: () => void;
  isSpeaking: (id: string) => boolean;
}

const SpeechContext = createContext<SpeechContextType | undefined>(undefined);

export const SpeechProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentSpeakingId, setCurrentSpeakingId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const neuralAudioRef = useRef<HTMLAudioElement | null>(null);
  const { showToast } = useToast();

  const stopSpeaking = useCallback(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    if (neuralAudioRef.current) {
      neuralAudioRef.current.pause();
      neuralAudioRef.current = null;
    }
    setCurrentSpeakingId(null);
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
      if (neuralAudioRef.current) {
        neuralAudioRef.current.pause();
      }
    };
  }, []);

  useEffect(() => {
    if (isSpeechSynthesisSupported()) {
      const handleVoicesChanged = () => {
        window.speechSynthesis.getVoices();
      };
      window.speechSynthesis.addEventListener('voiceschanged', handleVoicesChanged);
      return () => {
        window.speechSynthesis.removeEventListener('voiceschanged', handleVoicesChanged);
      };
    }
  }, []);

  const speakText = useCallback(
    (id: string, text: string, language: Language, useNeural = false) => {
      if (currentSpeakingId === id && isPlaying) {
        stopSpeaking();
        return;
      }

      stopSpeaking();

      if (useNeural) {
        setCurrentSpeakingId(id);
        setIsPlaying(true);
        playNeuralTTS(text, language)
          .then((audio) => {
            neuralAudioRef.current = audio;
            audio.onended = () => {
              setCurrentSpeakingId(null);
              setIsPlaying(false);
            };
          })
          .catch(() => {
            // Fall back cleanly to browser Web Speech API if neural TTS key unavailable
            setCurrentSpeakingId(null);
            setIsPlaying(false);
            if (isSpeechSynthesisSupported()) {
              const utt = new SpeechSynthesisUtterance(text);
              utt.lang = getBcp47ForLanguage(language);
              utt.onstart = () => {
                setCurrentSpeakingId(id);
                setIsPlaying(true);
              };
              utt.onend = () => {
                setCurrentSpeakingId(null);
                setIsPlaying(false);
              };
              window.speechSynthesis.speak(utt);
            }
          });
        return;
      }

      if (!isSpeechSynthesisSupported()) {
        showToast('Speech playback is not supported in this browser.', undefined, 'warning');
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = getBcp47ForLanguage(language);
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const voice = getBestVoiceForLanguage(language);
      if (voice) {
        utterance.voice = voice;
      }

      utterance.onstart = () => {
        setCurrentSpeakingId(id);
        setIsPlaying(true);
      };

      utterance.onend = () => {
        setCurrentSpeakingId(null);
        setIsPlaying(false);
      };

      utterance.onerror = () => {
        setCurrentSpeakingId(null);
        setIsPlaying(false);
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.error('Failed to trigger speech synthesis:', err);
        setCurrentSpeakingId(null);
        setIsPlaying(false);
      }
    },
    [currentSpeakingId, isPlaying, showToast, stopSpeaking]
  );

  const speakScheme = useCallback(
    (scheme: Scheme, language: Language, customId?: string) => {
      const id = customId || scheme.id;
      const speechScript = formatSchemeForSpeech(scheme, language);
      speakText(id, speechScript, language);
    },
    [speakText]
  );

  const isSpeaking = useCallback(
    (id: string) => currentSpeakingId === id && isPlaying,
    [currentSpeakingId, isPlaying]
  );

  return (
    <SpeechContext.Provider
      value={{
        currentSpeakingId,
        isPlaying,
        speakScheme,
        speakText,
        stopSpeaking,
        isSpeaking,
      }}
    >
      {children}
    </SpeechContext.Provider>
  );
};

export const useSpeech = (): SpeechContextType => {
  const context = useContext(SpeechContext);
  if (!context) throw new Error('useSpeech must be used within a SpeechProvider');
  return context;
};
