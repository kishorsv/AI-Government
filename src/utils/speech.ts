import { Language, Scheme } from '../types';

/**
 * Checks if the Web Speech API (SpeechSynthesis) is supported in the current environment.
 */
export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

/**
 * Generates an informative, accessible spoken script for a government scheme in the target language.
 */
export function formatSchemeForSpeech(scheme: Scheme, language: Language): string {
  const benefit = scheme.benefits?.[0] || '';
  const eligibility = scheme.eligibilityCriteria?.summary || '';
  const topDocs = scheme.requiredDocuments?.slice(0, 3).join(', ') || '';

  if (language === 'hi') {
    const name = scheme.hindiName || scheme.name;
    const ministry = scheme.ministry || 'भारत सरकार';
    const category = scheme.category;
    const desc = scheme.shortDescription;

    return `${name}। श्रेणी: ${category}। मंत्रालय: ${ministry}। विवरण: ${desc}। मुख्य लाभ: ${benefit}। पात्रता: ${eligibility}। आवश्यक दस्तावेज: ${topDocs}। आधिकारिक पोर्टल पर आवेदन करें।`;
  }

  if (language === 'kn') {
    const name = scheme.kannadaName || scheme.name;
    const category = scheme.category;
    const desc = scheme.shortDescription;

    return `${name}. ವರ್ಗ: ${category}. ವಿವರ: ${desc}. ಪ್ರಮುಖ ಪ್ರಯೋಜನ: ${benefit}. ಅರ್ಹತೆಯ ವಿವರ: ${eligibility}. ಪ್ರಮುಖ ದಾಖಲೆಗಳು: ${topDocs}.`;
  }

  // English default
  const levelText = scheme.level === 'State' 
    ? `State Government scheme for ${scheme.applicableState || 'eligible states'}` 
    : 'Central Government scheme';
  
  return `${scheme.name}. ${levelText}. Category: ${scheme.category}. Ministry: ${scheme.ministry}. Overview: ${scheme.shortDescription}. Key Benefit: ${benefit}. Eligibility Summary: ${eligibility}. Key required documents: ${topDocs}.`;
}

/**
 * Resolves the optimal available SpeechSynthesisVoice for the requested language.
 */
export function getBestVoiceForLanguage(language: Language): SpeechSynthesisVoice | null {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const targetLangPrefix = language === 'hi' ? 'hi' : language === 'kn' ? 'kn' : 'en';

  const exactMatch = voices.find((v) => {
    const vLang = v.lang.toLowerCase().replace('_', '-');
    return vLang === `${targetLangPrefix}-in` || vLang.startsWith(targetLangPrefix);
  });
  if (exactMatch) return exactMatch;

  const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(targetLangPrefix));
  if (prefixMatch) return prefixMatch;

  const englishVoice = voices.find((v) => v.lang.toLowerCase().includes('en-in')) || voices.find((v) => v.lang.toLowerCase().startsWith('en'));
  return englishVoice || voices[0] || null;
}
