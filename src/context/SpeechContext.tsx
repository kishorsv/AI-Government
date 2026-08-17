import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { Language, Scheme } from '../types';
import { formatSchemeForSpeech, getBestVoiceForLanguage, isSpeechSynthesisSupported } from '../utils/speech';
import { useToast } from '../components/Toast';

interface SpeechContextType {
  currentSpeakingId: string | null;
  isPlaying: boolean;
  speakScheme: (scheme: Scheme, language: Language, customId?: string) => void;
  speakText: (id: string, text: string, language: Language) => void;
  stopSpeaking: () => void;
  isSpeaking: (id: string) => boolean;
}

const SpeechContext = createContext<SpeechContextType | undefined>(undefined);

export const SpeechProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentSpeakingId, setCurrentSpeakingId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const { showToast } = useToast();

  const stopSpeaking = useCallback(() => {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    setCurrentSpeakingId(null);
    setIsPlaying(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (isSpeechSynthesisSupported()) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Ensure voices are loaded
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
    (id: string, text: string, language: Language) => {
      if (!isSpeechSynthesisSupported()) {
        showToast('Web Speech API is not supported in this browser.', undefined, 'warning');
        return;
      }

      // If already speaking this item, toggle stop
      if (currentSpeakingId === id && isPlaying) {
        stopSpeaking();
        return;
      }

      // Stop any existing speech
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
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
    (id: string) => {
      return currentSpeakingId === id && isPlaying;
    },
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
  if (!context) {
    throw new Error('useSpeech must be used within a SpeechProvider');
  }
  return context;
};
