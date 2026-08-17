import React, { useState, useEffect, useRef } from 'react';
import { 
  Sparkles, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  ExternalLink, 
  ShieldCheck, 
  CheckCircle, 
  HelpCircle, 
  FileText, 
  Building2, 
  BrainCircuit, 
  RefreshCw, 
  PlusCircle, 
  MessageSquare, 
  GraduationCap, 
  Coins, 
  Code2, 
  Home, 
  HeartPulse, 
  Wheat,
  Share2,
  Copy,
  Check,
  Bookmark,
  BookmarkCheck,
  ThumbsUp,
  ThumbsDown,
  ChevronRight,
  Info,
  Layers
} from 'lucide-react';
import { AIChatMessage, Language, OfficialSource, UserProfile } from '../types';
import { TRANSLATIONS } from '../data/translations';
import { NeuralOrb } from './NeuralOrb';
import { useToast } from './Toast';

interface AIAssistantProps {
  language: Language;
  userProfile: UserProfile;
  initialQuery?: string;
  onOpenSourceModal?: (source: OfficialSource) => void;
  onOpenVoiceModal?: () => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({
  language,
  userProfile,
  initialQuery,
  onOpenSourceModal,
  onOpenVoiceModal,
}) => {
  const t = TRANSLATIONS[language];
  const { showToast } = useToast();

  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Namaste! I am your AI Government Assistant (GovAI). How can I help you navigate Indian central and state government schemes, services, eligibility criteria, or required certificates today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      suggestedQuestions: [
        'I am a college student in Karnataka. What government scholarships can I explore?',
        'How do I apply for PM-KISAN ₹6,000 yearly income support?',
        'What documents are needed to update address in Aadhaar online?',
        'Am I eligible for Ayushman Bharat ₹5 Lakh cashless health cover?',
      ],
      sources: [
        {
          title: 'National Government Services Portal of India',
          portalName: 'services.india.gov.in',
          url: 'https://services.india.gov.in',
          domain: 'india.gov.in',
          isVerifiedGovDomain: true,
          lastVerifiedDate: '2026-08-01',
          ministryOrDepartment: 'National Informatics Centre (NIC)',
          verificationMethod: 'NIC_INDEXED',
        },
      ],
    },
  ]);

  const [inputPrompt, setInputPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [enableThinking, setEnableThinking] = useState(false);
  const [activeSpeakingId, setActiveSpeakingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [feedbackState, setFeedbackState] = useState<{ [msgId: string]: 'up' | 'down' }>({});
  const [activeSourceContext, setActiveSourceContext] = useState<OfficialSource | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialQuery) {
      handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  const handleSpeakText = (msgId: string, text: string) => {
    if ('speechSynthesis' in window) {
      if (activeSpeakingId === msgId) {
        window.speechSynthesis.cancel();
        setActiveSpeakingId(null);
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
      utterance.onend = () => setActiveSpeakingId(null);
      utterance.onerror = () => setActiveSpeakingId(null);
      setActiveSpeakingId(msgId);
      window.speechSynthesis.speak(utterance);
    } else {
      showToast('Speech synthesis not supported in this browser', undefined, 'warning');
    }
  };

  const handleCopyMessage = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    showToast('Copied to clipboard', 'Response text saved', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveToDashboard = (msg: AIChatMessage) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(msg.id)) {
        next.delete(msg.id);
        showToast('Removed from Dashboard', undefined, 'info');
      } else {
        next.add(msg.id);
        showToast('Saved to Citizen Dashboard', msg.structuredCard?.schemeName || 'Consultation note saved', 'success');
      }
      return next;
    });
  };

  const handleFeedback = (msgId: string, type: 'up' | 'down') => {
    setFeedbackState((prev) => ({ ...prev, [msgId]: type }));
    showToast(type === 'up' ? 'Thank you for your feedback!' : 'Feedback noted. We will refine future answers.', undefined, 'info');
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend || inputPrompt).trim();
    if (!query || isLoading) return;

    const userMsg: AIChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputPrompt('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: messages,
          language,
          userProfile,
          enableThinking,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch AI response');
      }

      const data = await response.json();

      const assistantMsg: AIChatMessage = {
        id: `msg-resp-${Date.now()}`,
        sender: 'assistant',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        structuredCard: data.structuredCard,
        sources: data.sources,
        suggestedQuestions: data.suggestedQuestions,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      if (data.structuredCard?.officialSource) {
        setActiveSourceContext(data.structuredCard.officialSource);
      } else if (data.sources?.[0]) {
        setActiveSourceContext(data.sources[0]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          sender: 'assistant',
          text: `I apologize, but I encountered an error retrieving live verification for this query: ${err.message}. Please try again or check the verified schemes directly.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const categoryChips = [
    { label: 'Scholarships', icon: GraduationCap, query: 'I am a college student. What government scholarships can I explore in Karnataka or Central level?' },
    { label: 'Financial Support', icon: Coins, query: 'What direct cash transfer and financial schemes exist for low-income families?' },
    { label: 'Skill & Jobs', icon: Code2, query: 'What skill development training and allowances are available for graduates?' },
    { label: 'Rooftop Solar & Housing', icon: Home, query: 'How does PM Surya Ghar solar rooftop subsidy and PMAY house construction work?' },
    { label: 'Healthcare & ABHA', icon: HeartPulse, query: 'Explain Ayushman Bharat ₹5 Lakh health card coverage and how to get an ABHA ID.' },
    { label: 'Agriculture & PM-KISAN', icon: Wheat, query: 'What are the eligibility conditions and mandatory e-KYC steps for PM-KISAN?' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 h-[calc(100vh-8.5rem)] min-h-[620px] flex flex-col">
      {/* Top Banner Notice */}
      <div className="mb-3 px-4 py-2 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-slate-300 flex items-center justify-between backdrop-blur-xl">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-[11px] sm:text-xs">
            {t.officialNotice}
          </span>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="text-slate-500 text-[11px]">RAG Grounded:</span>
          <span className="text-cyan-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20">
            india.gov.in · myscheme.gov.in
          </span>
        </div>
      </div>

      {/* 3-Pane Ultra-Premium Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden rounded-3xl bg-[#060D1E]/90 border border-white/10 shadow-2xl backdrop-blur-2xl">
        
        {/* LEFT PANE: History & Quick Topics (3 cols) */}
        <div className="hidden lg:flex lg:col-span-3 flex-col border-r border-white/10 bg-slate-950/40 p-4 space-y-4 overflow-y-auto">
          {/* New Chat Button */}
          <button
            onClick={() => {
              setMessages([
                {
                  id: `welcome-${Date.now()}`,
                  sender: 'assistant',
                  text: 'New conversation started. How can I assist you with government services, schemes, or certificates today?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  sources: [
                    {
                      title: 'National Government Services Portal',
                      portalName: 'services.india.gov.in',
                      url: 'https://services.india.gov.in',
                      domain: 'india.gov.in',
                      isVerifiedGovDomain: true,
                      lastVerifiedDate: '2026-08-01',
                      ministryOrDepartment: 'NIC',
                      verificationMethod: 'NIC_INDEXED',
                    },
                  ],
                },
              ]);
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.08] border border-white/10 text-xs font-bold text-white transition-all shadow-sm"
          >
            <PlusCircle className="w-4 h-4 text-cyan-400" />
            <span>New Conversation</span>
          </button>

          {/* Reasoning / Thinking Mode Toggle */}
          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <BrainCircuit className="w-3.5 h-3.5 text-amber-400" />
                <span>Deep Reasoning</span>
              </div>
              <button
                type="button"
                onClick={() => setEnableThinking(!enableThinking)}
                className={`w-8 h-4.5 flex items-center rounded-full p-0.5 transition-colors ${
                  enableThinking ? 'bg-amber-500 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="w-3.5 h-3.5 rounded-full bg-white shadow-sm" />
              </button>
            </div>
            <p className="text-[10px] text-slate-400 leading-tight">
              Uses Gemini 2.5 Flash thinking for complex multi-rule statutory eligibility.
            </p>
          </div>

          {/* Quick Category Chips */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Explore by Category
            </span>
            <div className="flex flex-col gap-1.5">
              {categoryChips.map((chip, idx) => {
                const Icon = chip.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(chip.query)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-cyan-500/30 text-left text-xs text-slate-300 hover:text-cyan-200 transition-all"
                  >
                    <Icon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* CENTER PANE: Active Chat Thread (6 cols on lg) */}
        <div className="lg:col-span-6 flex flex-col h-full bg-slate-950/20">
          
          {/* Messages Scroll Area */}
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                {/* Bubble Container */}
                <div
                  className={`max-w-[95%] sm:max-w-[88%] rounded-3xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed transition-all ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-br from-cyan-600 to-blue-700 text-white rounded-br-md shadow-xl'
                      : 'bg-[#081226]/90 border border-white/10 text-slate-200 rounded-bl-md shadow-2xl space-y-4'
                  }`}
                >
                  {/* Assistant Header */}
                  {msg.sender === 'assistant' && (
                    <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                        <div className="w-5 h-5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                          <Sparkles className="w-3 h-3 text-cyan-300" />
                        </div>
                        <span>GovAI Civic Intelligence</span>
                      </div>

                      {/* Top Message Actions */}
                      <div className="flex items-center gap-1 text-slate-400">
                        <button
                          onClick={() => handleSpeakText(msg.id, msg.text)}
                          className={`p-1.5 rounded-lg hover:text-cyan-300 hover:bg-white/5 transition-colors ${activeSpeakingId === msg.id ? 'text-cyan-400 animate-pulse' : ''}`}
                          title="Read aloud"
                        >
                          {activeSpeakingId === msg.id ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          className="p-1.5 rounded-lg hover:text-cyan-300 hover:bg-white/5 transition-colors"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  )}

                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* STRUCTURED RESPONSE CARD (If provided) */}
                  {msg.structuredCard && (
                    <div className="mt-4 p-4 sm:p-5 rounded-2xl bg-white/[0.03] border border-cyan-500/30 space-y-4 shadow-inner">
                      {/* Scheme Name Title */}
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <h4 className="font-extrabold text-cyan-300 text-sm sm:text-base">
                          {msg.structuredCard.schemeName || 'Government Scheme Details'}
                        </h4>
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            type="button"
                            onClick={() => {
                              const card = msg.structuredCard!;
                              const text = `${card.schemeName || 'Government Scheme'}. ${card.relevanceReason ? 'Relevance: ' + card.relevanceReason + '.' : ''} ${card.publishedEligibility?.length ? 'Eligibility: ' + card.publishedEligibility.join('. ') + '.' : ''} ${card.requiredDocuments?.length ? 'Required Documents: ' + card.requiredDocuments.join(', ') + '.' : ''} ${card.stepByStepProcess?.length ? 'How to apply: ' + card.stepByStepProcess.join('. ') + '.' : ''}`;
                              handleSpeakText(`card-${msg.id}`, text);
                            }}
                            className={`px-2.5 py-1 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors border ${
                              activeSpeakingId === `card-${msg.id}`
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 ring-1 ring-amber-400/40'
                                : 'bg-white/5 hover:bg-white/10 text-cyan-300 border-white/10'
                            }`}
                            title={activeSpeakingId === `card-${msg.id}` ? 'Stop' : 'Read Aloud'}
                          >
                            {activeSpeakingId === `card-${msg.id}` ? (
                              <>
                                <VolumeX className="w-3.5 h-3.5 text-amber-400" />
                                <span className="text-[11px] text-amber-300">Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5" />
                                <span className="text-[11px]">Read Aloud</span>
                              </>
                            )}
                          </button>
                          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30 shrink-0">
                            ✓ Verified Source
                          </span>
                        </div>
                      </div>

                      {/* Why it may be relevant */}
                      {msg.structuredCard.relevanceReason && (
                        <div className="text-xs text-slate-200 bg-cyan-950/30 p-3 rounded-xl border border-cyan-500/20 leading-relaxed">
                          <span className="font-bold text-amber-300 block mb-1 text-[11px] uppercase tracking-wide">
                            Why this may be relevant:
                          </span>
                          <span>{msg.structuredCard.relevanceReason}</span>
                        </div>
                      )}

                      {/* Published Eligibility */}
                      {msg.structuredCard.publishedEligibility?.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wide">
                            Published Eligibility Criteria
                          </span>
                          <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
                            {msg.structuredCard.publishedEligibility.map((item, idx) => (
                              <li key={idx} className="leading-snug">{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Required Documents */}
                      {msg.structuredCard.requiredDocuments?.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wide">
                            Required Documents Checklist
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.structuredCard.requiredDocuments.map((doc, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 text-slate-200 text-xs border border-white/10"
                              >
                                <CheckCircle className="w-3 h-3 text-emerald-400" />
                                {doc}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Step by step process */}
                      {msg.structuredCard.stepByStepProcess?.length > 0 && (
                        <div className="space-y-2">
                          <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wide">
                            How to Apply (Official Steps)
                          </span>
                          <div className="space-y-1.5 text-xs text-slate-300">
                            {msg.structuredCard.stepByStepProcess.map((step, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5 border border-cyan-500/40">
                                  {idx + 1}
                                </span>
                                <span className="leading-snug">{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Official Source Box & Inspect Trigger */}
                      {msg.structuredCard.officialSource && (
                        <div className="pt-3 border-t border-white/10 flex items-center justify-between flex-wrap gap-2">
                          <div>
                            <div className="text-[10px] text-slate-400 uppercase font-mono">
                              Official Government Source
                            </div>
                            <button
                              onClick={() => onOpenSourceModal?.(msg.structuredCard!.officialSource)}
                              className="text-xs text-cyan-300 font-bold hover:underline inline-flex items-center gap-1"
                            >
                              <span>{msg.structuredCard.officialSource.domain || msg.structuredCard.officialSource.portalName}</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => onOpenSourceModal?.(msg.structuredCard!.officialSource)}
                            className="px-3 py-1 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Inspect Verification</span>
                          </button>
                        </div>
                      )}

                      {/* Caveats Disclaimer */}
                      <div className="text-[10px] text-slate-400 italic pt-2 border-t border-white/5">
                        {msg.structuredCard.caveatsAndDisclaimer ||
                          'AI-generated guidance. Verify important details on the official government URL before submission.'}
                      </div>
                    </div>
                  )}

                  {/* Action Toolbar on Assistant Message */}
                  {msg.sender === 'assistant' && (
                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        {/* Bookmark / Save */}
                        <button
                          onClick={() => handleSaveToDashboard(msg)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors ${
                            savedIds.has(msg.id)
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                              : 'bg-white/5 hover:bg-white/10 text-slate-300'
                          }`}
                        >
                          {savedIds.has(msg.id) ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                          <span className="text-[11px]">{savedIds.has(msg.id) ? 'Saved' : 'Save'}</span>
                        </button>

                        {/* Thumbs Feedback */}
                        <button
                          onClick={() => handleFeedback(msg.id, 'up')}
                          className={`p-1.5 rounded-lg transition-colors ${feedbackState[msg.id] === 'up' ? 'text-emerald-400 bg-emerald-500/20' : 'hover:text-slate-200'}`}
                          title="Helpful"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleFeedback(msg.id, 'down')}
                          className={`p-1.5 rounded-lg transition-colors ${feedbackState[msg.id] === 'down' ? 'text-rose-400 bg-rose-500/20' : 'hover:text-slate-200'}`}
                          title="Not helpful"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[10px] text-slate-500 font-mono">
                        {msg.timestamp}
                      </div>
                    </div>
                  )}

                  {/* Suggested Follow-up Questions */}
                  {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Suggested Follow-ups:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedQuestions.map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => handleSendMessage(q)}
                            className="text-left text-[11px] px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-cyan-300 hover:text-cyan-200 transition-colors"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              </div>
            ))}

            {/* Neural Orb Loading Indicator */}
            {isLoading && (
              <div className="flex items-center justify-center py-4">
                <NeuralOrb />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Form Bar */}
          <div className="p-4 border-t border-white/10 bg-slate-950/80 backdrop-blur-2xl">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              {onOpenVoiceModal && (
                <button
                  type="button"
                  onClick={onOpenVoiceModal}
                  className="p-3 rounded-2xl bg-white/5 hover:bg-cyan-500/20 text-cyan-300 border border-white/10 transition-colors"
                  title="Ask by Voice"
                >
                  <Mic className="w-4 h-4" />
                </button>
              )}

              <input
                id="ai-chat-input"
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder="Ask about any scheme, required documents, or office..."
                className="flex-1 bg-slate-900/90 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 rounded-2xl px-4 py-3 focus:outline-none focus:border-cyan-400/80"
              />

              <button
                type="submit"
                id="ai-send-btn"
                disabled={!inputPrompt.trim() || isLoading}
                className="p-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold disabled:opacity-40 disabled:cursor-not-allowed hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg active:scale-95 flex items-center justify-center"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

            <div className="mt-2 text-[10px] text-center text-slate-400">
              AI-generated guidance. Verify important details with the official source.
            </div>
          </div>

        </div>

        {/* RIGHT PANE: Context & Source Verification (3 cols on lg) */}
        <div className="hidden lg:flex lg:col-span-3 flex-col border-l border-white/10 bg-slate-950/40 p-4 space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Source Verification</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono font-bold">
              NIC Whitelisted
            </span>
          </div>

          {activeSourceContext ? (
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
              <div className="flex items-start justify-between">
                <span className="text-xs font-bold text-white leading-tight">
                  {activeSourceContext.title}
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 mt-1 animate-pulse" />
              </div>

              <div className="text-[11px] text-slate-400 space-y-1.5">
                <div>
                  <span className="text-slate-500">Domain: </span>
                  <span className="font-mono text-cyan-300 font-semibold">{activeSourceContext.domain}</span>
                </div>
                <div>
                  <span className="text-slate-500">Ministry: </span>
                  <span className="text-slate-300">{activeSourceContext.ministryOrDepartment}</span>
                </div>
                <div>
                  <span className="text-slate-500">Verification: </span>
                  <span className="font-mono text-emerald-400">{activeSourceContext.verificationMethod}</span>
                </div>
                <div>
                  <span className="text-slate-500">Last Verified: </span>
                  <span className="text-slate-300">{activeSourceContext.lastVerifiedDate}</span>
                </div>
              </div>

              <button
                onClick={() => onOpenSourceModal?.(activeSourceContext)}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Deep Source Inspection</span>
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 text-xs text-slate-400 text-center space-y-2">
              <p>Ask a question or select a scheme to inspect its verified official government domain records.</p>
            </div>
          )}

          {/* Authoritative National Portals */}
          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Authoritative National Portals
            </span>
            <div className="space-y-1.5 text-xs">
              <a
                href="https://www.india.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 text-slate-300 hover:text-cyan-300 transition-colors"
              >
                <span>National Portal of India</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              </a>
              <a
                href="https://www.myscheme.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 text-slate-300 hover:text-cyan-300 transition-colors"
              >
                <span>myScheme Portal</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              </a>
              <a
                href="https://www.digilocker.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 text-slate-300 hover:text-cyan-300 transition-colors"
              >
                <span>DigiLocker India</span>
                <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              </a>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
