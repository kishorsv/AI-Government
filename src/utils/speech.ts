import { Language, Scheme } from '../types';

export const SUPPORTED_LANGUAGES: { code: Language; name: string; nativeName: string; bcp47: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', bcp47: 'kn-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', bcp47: 'ta-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', bcp47: 'te-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', bcp47: 'ml-IN' },
];

export function getBcp47ForLanguage(language: Language): string {
  return SUPPORTED_LANGUAGES.find((l) => l.code === language)?.bcp47 || 'en-IN';
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function formatSchemeForSpeech(scheme: Scheme, language: Language): string {
  const benefit = scheme.benefits?.[0] || '';
  const eligibility = scheme.eligibilityCriteria?.summary || '';
  const topDocs = scheme.requiredDocuments?.slice(0, 3).join(', ') || '';

  if (language === 'hi') {
    const name = scheme.hindiName || scheme.name;
    return `${name}। श्रेणी: ${scheme.category}। विवरण: ${scheme.shortDescription}। मुख्य लाभ: ${benefit}। पात्रता: ${eligibility}। आवश्यक दस्तावेज: ${topDocs}।`;
  }

  if (language === 'kn') {
    const name = scheme.kannadaName || scheme.name;
    return `${name}. ವರ್ಗ: ${scheme.category}. ವಿವರ: ${scheme.shortDescription}. ಪ್ರಮುಖ ಪ್ರಯೋಜನ: ${benefit}. ಅರ್ಹತೆಯ ವಿವರ: ${eligibility}. ಪ್ರಮುಖ ದಾಖಲೆಗಳು: ${topDocs}.`;
  }

  const levelText =
    scheme.level === 'State'
      ? `State Government scheme for ${scheme.applicableState || 'eligible states'}`
      : 'Central Government scheme';

  return `${scheme.name}. ${levelText}. Category: ${scheme.category}. Ministry: ${scheme.ministry}. Overview: ${scheme.shortDescription}. Key Benefit: ${benefit}. Eligibility Summary: ${eligibility}. Key required documents: ${topDocs}.`;
}

export function getBestVoiceForLanguage(language: Language): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const targetLangPrefix = language;

  const exactMatch = voices.find((v) => {
    const vLang = v.lang.toLowerCase().replace('_', '-');
    return vLang === `${targetLangPrefix}-in` || vLang.startsWith(targetLangPrefix);
  });
  if (exactMatch) return exactMatch;

  const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(targetLangPrefix));
  if (prefixMatch) return prefixMatch;

  const englishVoice =
    voices.find((v) => v.lang.toLowerCase().includes('en-in')) ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return englishVoice || voices[0] || null;
}

/**
 * Invokes server-side Gemini 3.8 Flash Lite TTS for high-clarity multilingual audio playback.
 */
export async function playNeuralTTS(text: string, language: Language): Promise<HTMLAudioElement> {
  const res = await fetch('/api/gemini/tts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
  });
  const data = await res.json();
  if (!res.ok || !data.audioBase64) {
    throw new Error(data.error || 'Neural TTS failed.');
  }
  const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
  await audio.play();
  return audio;
}
