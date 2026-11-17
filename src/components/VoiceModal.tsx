import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, X, AlertCircle, Languages, Radio, Volume2, ArrowRight, Sparkles } from 'lucide-react';
import { Language } from '../types';
import { SUPPORTED_LANGUAGES, getBcp47ForLanguage } from '../utils/speech';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscriptReady: (transcript: string, detectedLanguage?: Language) => void;
  onActionPlanReady?: (transcript: string) => void;
  language: Language;
  onLanguageChange?: (lang: Language) => void;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  isOpen,
  onClose,
  onTranscriptReady,
  onActionPlanReady,
  language,
  onLanguageChange,
}) => {
  const [selectedLang, setSelectedLang] = useState<Language>(language);
  const [mode, setMode] = useState<'transcribe' | 'live'>('transcribe');
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [translatedPreview, setTranslatedPreview] = useState('');
  const [liveAssistantText, setLiveAssistantText] = useState('');
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const transcriptRef = useRef('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<any>(null);

  // Live API Audio Refs
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  useEffect(() => {
    setSelectedLang(language);
  }, [language]);

  const stopAllCapture = () => {
    setIsRecording(false);
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (inputCtxRef.current) {
      void inputCtxRef.current.close();
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      void outputCtxRef.current.close();
      outputCtxRef.current = null;
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopAllCapture();
      setTranscript('');
      transcriptRef.current = '';
      setTranslatedPreview('');
      setLiveAssistantText('');
      setVoiceError(null);
      setIsProcessing(false);
    }
    return () => stopAllCapture();
  }, [isOpen]);

  const pcmToBase64 = (float32: Float32Array): string => {
    const int16 = new Int16Array(float32.length);
    for (let i = 0; i < float32.length; i++) {
      const s = Math.max(-1, Math.min(1, float32[i]));
      int16[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
    const bytes = new Uint8Array(int16.buffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  };

  const playPcm24kChunk = (ctx: AudioContext, base64: string) => {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    const int16 = new Int16Array(bytes.buffer);
    const float32 = new Float32Array(int16.length);
    for (let i = 0; i < int16.length; i++) float32[i] = int16[i] / 32768;

    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.connect(ctx.destination);

    const startTime = Math.max(ctx.currentTime, nextStartTimeRef.current);
    src.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;
  };

  const startLiveVoiceSession = async () => {
    stopAllCapture();
    setVoiceError(null);
    setLiveAssistantText('');
    setTranscript('');
    transcriptRef.current = '';

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const ws = new WebSocket(`${protocol}//${window.location.host}/live?lang=${selectedLang}`);
      wsRef.current = ws;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      ws.onopen = () => {
        setIsRecording(true);
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        source.connect(processor);
        processor.connect(inputCtx.destination);
        processor.onaudioprocess = (e) => {
          if (ws.readyState === WebSocket.OPEN) {
            const b64 = pcmToBase64(e.inputBuffer.getChannelData(0));
            ws.send(JSON.stringify({ audio: b64 }));
          }
        };
      };

      ws.onmessage = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.error) {
          setVoiceError(msg.error);
          stopAllCapture();
          return;
        }
        if (msg.inputTranscript) {
          setTranscript((prev) => {
            const next = `${prev} ${msg.inputTranscript}`.trim();
            transcriptRef.current = next;
            return next;
          });
        }
        if (msg.outputTranscript) {
          setLiveAssistantText((prev) => `${prev} ${msg.outputTranscript}`.trim());
        }
        if (msg.audio && outputCtxRef.current) {
          playPcm24kChunk(outputCtxRef.current, msg.audio);
        }
        if (msg.interrupted && outputCtxRef.current) {
          nextStartTimeRef.current = outputCtxRef.current.currentTime;
        }
      };

      ws.onerror = () => {
        setVoiceError('Live audio WebSocket encountered an error. You can still use Record & Transcribe mode.');
        stopAllCapture();
      };
    } catch (err: any) {
      setVoiceError(err?.message || 'Microphone permission is needed for JanVoice.');
      stopAllCapture();
    }
  };

  const startTranscribeRecording = async () => {
    stopAllCapture();
    setVoiceError(null);
    setTranslatedPreview('');
    setTranscript('');
    transcriptRef.current = '';

    // Also start browser SpeechRecognition for instant interim captions when available
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      try {
        const rec = new SpeechRecognition();
        rec.continuous = true;
        rec.interimResults = true;
        rec.lang = getBcp47ForLanguage(selectedLang);
        rec.onresult = (e: any) => {
          let combined = '';
          for (let i = 0; i < e.results.length; i++) {
            combined += `${e.results[i][0].transcript} `;
          }
          transcriptRef.current = combined.trim();
          setTranscript(transcriptRef.current);
        };
        rec.onerror = () => {
          // Audio recorder below handles server transcription seamlessly
        };
        rec.start();
        recognitionRef.current = rec;
      } catch {
        // Fallback solely to server audio transcription
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 400) return;

        setIsProcessing(true);
        try {
          const base64Audio: string = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(new Error('Failed to encode audio.'));
            reader.onload = () => {
              const s = String(reader.result || '');
              resolve(s.includes(',') ? s.split(',')[1] : s);
            };
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/gemini/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              base64Audio,
              mimeType: recorder.mimeType || 'audio/webm',
              targetLanguage: selectedLang,
            }),
          });
          const data = await res.json();
          if (res.ok && data.transcript) {
            setTranscript(data.transcript);
            transcriptRef.current = data.transcript;
            if (data.translatedText && data.translatedText !== data.transcript) {
              setTranslatedPreview(data.translatedText);
            }
            if (data.detectedLanguage && onLanguageChange) {
              setSelectedLang(data.detectedLanguage as Language);
            }
          } else if (!transcriptRef.current) {
            setVoiceError(data?.error || 'Could not transcribe audio cleanly. Try speaking closer to your mic.');
          }
        } catch (err: any) {
          if (!transcriptRef.current) {
            setVoiceError(err?.message || 'Speech transcription failed.');
          }
        } finally {
          setIsProcessing(false);
        }
      };

      recorder.start();
      setIsRecording(true);
    } catch {
      setVoiceError('Microphone permission denied or unavailable. You can type your query directly below.');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-[#071024] border border-cyan-500/25 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          aria-label="Close JanVoice"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-violet-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
            <Volume2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-extrabold text-white tracking-tight">
              JanVoice — 6-Language Citizen Voice AI
            </h3>
            <p className="text-xs text-slate-400">
              Kannada • English • Hindi • Tamil • Telugu • Malayalam
            </p>
          </div>
        </div>

        {/* Language Pills & Mode Selector */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {SUPPORTED_LANGUAGES.map((l) => (
              <button
                key={l.code}
                onClick={() => {
                  setSelectedLang(l.code);
                  onLanguageChange?.(l.code);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  selectedLang === l.code
                    ? 'bg-cyan-500 text-slate-950 font-bold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
                }`}
              >
                {l.nativeName}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950/70 border border-white/10 text-xs">
            <button
              onClick={() => {
                stopAllCapture();
                setMode('transcribe');
              }}
              className={`py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'transcribe' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-slate-400'
              }`}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>Record & Translate</span>
            </button>
            <button
              onClick={() => {
                stopAllCapture();
                setMode('live');
              }}
              className={`py-2 rounded-lg font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'live' ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' : 'text-slate-400'
              }`}
            >
              <Radio className="w-3.5 h-3.5" />
              <span>Live Voice Stream</span>
            </button>
          </div>
        </div>

        {/* Central Mic Control */}
        <div className="flex flex-col items-center justify-center py-2 space-y-3">
          <button
            onClick={() => {
              if (isRecording) {
                stopAllCapture();
              } else if (mode === 'live') {
                void startLiveVoiceSession();
              } else {
                void startTranscribeRecording();
              }
            }}
            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-xl ${
              isRecording
                ? 'bg-rose-500 text-white shadow-rose-500/40 scale-105'
                : 'bg-gradient-to-tr from-cyan-500 to-violet-600 text-white shadow-cyan-500/30 hover:scale-105'
            }`}
          >
            {isRecording ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
          </button>

          <span className="text-xs font-medium text-slate-300">
            {isRecording
              ? mode === 'live'
                ? 'Live two-way JanVoice active — click to stop'
                : 'Recording audio — click to stop & transcribe'
              : isProcessing
              ? 'Transcribing & detecting language...'
              : 'Tap microphone to start speaking'}
          </span>
        </div>

        {/* Editable Transcript Box */}
        <div className="space-y-2">
          <textarea
            rows={3}
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              transcriptRef.current = e.target.value;
            }}
            placeholder="Your spoken query (or type directly) in Kannada, English, Hindi, Tamil, Telugu, or Malayalam..."
            className="w-full p-3 rounded-2xl bg-slate-950/75 border border-white/10 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500"
          />

          {translatedPreview && (
            <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/25 text-xs text-cyan-200">
              <span className="font-bold block text-[10px] uppercase text-cyan-400">Translated Preview</span>
              {translatedPreview}
            </div>
          )}

          {liveAssistantText && (
            <div className="p-2.5 rounded-xl bg-violet-500/10 border border-violet-500/25 text-xs text-violet-200">
              <span className="font-bold block text-[10px] uppercase text-violet-300">JanVoice Live Reply</span>
              {liveAssistantText}
            </div>
          )}
        </div>

        {voiceError && (
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{voiceError}</span>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          <button
            disabled={!transcript.trim()}
            onClick={() => {
              if (!transcript.trim()) return;
              onTranscriptReady(transcript.trim(), selectedLang);
              onClose();
            }}
            className="flex-1 py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Search & Ask AI</span>
          </button>

          {onActionPlanReady && (
            <button
              disabled={!transcript.trim()}
              onClick={() => {
                if (!transcript.trim()) return;
                onActionPlanReady(transcript.trim());
                onClose();
              }}
              className="py-2.5 px-4 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <span>Prepare Complaint</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="text-[11px] text-slate-400 flex items-center justify-between border-t border-white/10 pt-3">
          <span>Accessible voice pipeline • Built alongside BHASHINI standards</span>
          <a
            href="https://bhashini.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 hover:underline font-medium"
          >
            bhashini.gov.in
          </a>
        </div>
      </div>
    </div>
  );
};
