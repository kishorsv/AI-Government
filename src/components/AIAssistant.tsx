import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Send,
  Mic,
  Volume2,
  VolumeX,
  ExternalLink,
  ShieldCheck,
  CheckCircle,
  Globe,
  RefreshCw,
  PlusCircle,
  GraduationCap,
  Coins,
  Code2,
  Home,
  HeartPulse,
  Wheat,
  Copy,
  Check,
  Bookmark,
  BookmarkCheck,
  ThumbsUp,
  ThumbsDown,
  ArrowRightCircle,
} from 'lucide-react';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { AIChatMessage, Language, OfficialSource, UserProfile } from '../types';
import { getT } from '../data/translations';
import { NeuralOrb } from './NeuralOrb';
import { useToast } from './Toast';
import { useSpeech } from '../context/SpeechContext';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';

interface AIAssistantProps {
  language: Language;
  userProfile: UserProfile;
  initialQuery?: string;
  onOpenSourceModal?: (source: OfficialSource) => void;
  onOpenVoiceModal?: () => void;
  onLaunchActionAgent?: (problemText: string) => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({
  language,
  userProfile,
  initialQuery,
  onOpenSourceModal,
  onOpenVoiceModal,
  onLaunchActionAgent,
}) => {
  const t = getT(language);
  const { showToast } = useToast();
  const { speakText, isSpeaking, stopSpeaking } = useSpeech();
  const { user, getIdToken } = useAuth();

  const [messages, setMessages] = useState<AIChatMessage[]>([
    {
      id: 'welcome-msg',
      sender: 'assistant',
      text: `Namaste! I am GOVAI NEXUS Civic Intelligence. Ask me about Indian central and state welfare schemes, required documents, certificate processes, or toggle Web Grounding for live official portal references.`,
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
          domain: 'services.india.gov.in',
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
  const [enableSearchGrounding, setEnableSearchGrounding] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  const [feedbackState, setFeedbackState] = useState<{ [msgId: string]: 'up' | 'down' }>({});
  const [activeSourceContext, setActiveSourceContext] = useState<OfficialSource | null>(null);
  const [conversationId, setConversationId] = useState<string>(() => `conv_${Date.now()}`);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialQuery) {
      void handleSendMessage(initialQuery);
    }
  }, [initialQuery]);

  const persistMessage = async (sender: 'user' | 'assistant', text: string, threadId: string) => {
    if (!user || !user.emailVerified) return;
    try {
      await setDoc(
        doc(db, 'aiConversations', threadId),
        {
          uid: user.uid,
          title: text.slice(0, 120) || 'GOVAI NEXUS Consultation',
          language,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await addDoc(collection(db, 'aiConversations', threadId, 'messages'), {
        convId: threadId,
        uid: user.uid,
        sender,
        text: text.slice(0, 7800),
        createdAt: serverTimestamp(),
      });
    } catch {
      // Non-blocking audit persistence
    }
  };

  const handleCopyMessage = (msgId: string, text: string) => {
    void navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    showToast('Copied to clipboard', 'Guidance text copied', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveToDashboard = (msg: AIChatMessage) => {
    setSavedIds((prev) => {
      const next = new Set(prev);
      if (next.has(msg.id)) {
        next.delete(msg.id);
        showToast('Removed bookmark', undefined, 'info');
      } else {
        next.add(msg.id);
        showToast('Bookmarked in thread', msg.structuredCard?.schemeName || 'Guidance saved', 'success');
      }
      return next;
    });
  };

  const handleSendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? inputPrompt).trim();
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
    void persistMessage('user', query, conversationId);

    try {
      const idToken = await getIdToken();
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          message: query,
          history: messages,
          language,
          userProfile,
          enableSearchGrounding,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to reach GOVAI NEXUS AI assistant');
      }

      const assistantMsg: AIChatMessage = {
        id: `msg-resp-${Date.now()}`,
        sender: 'assistant',
        text: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        structuredCard: data.structuredCard,
        groundingLinks: data.groundingLinks,
        sources: data.sources,
        suggestedQuestions: data.suggestedQuestions,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      void persistMessage('assistant', data.text, conversationId);

      if (data.structuredCard?.officialSource) {
        setActiveSourceContext(data.structuredCard.officialSource);
      } else if (data.sources?.[0]) {
        setActiveSourceContext(data.sources[0]);
      }
    } catch (err: any) {
      const errMsg = err?.message || 'Unable to process AI request right now.';
      showToast('AI Assistant Error', errMsg, 'error');
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          sender: 'assistant',
          text: `Notice: ${errMsg}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const categoryChips = [
    {
      label: 'Scholarships',
      icon: GraduationCap,
      query: 'I am a college student. What government scholarships can I explore at Central and State levels?',
    },
    {
      label: 'Financial Support',
      icon: Coins,
      query: 'What direct cash transfer and social security schemes exist for low-income families?',
    },
    {
      label: 'Skill & Jobs',
      icon: Code2,
      query: 'What skill development training and allowances are available for young graduates?',
    },
    {
      label: 'Solar & Housing',
      icon: Home,
      query: 'How does PM Surya Ghar solar rooftop subsidy and PMAY house construction work?',
    },
    {
      label: 'Healthcare & ABHA',
      icon: HeartPulse,
      query: 'Explain Ayushman Bharat ₹5 Lakh health card coverage and how to generate an ABHA ID.',
    },
    {
      label: 'Agriculture & PM-KISAN',
      icon: Wheat,
      query: 'What are the eligibility conditions and mandatory e-KYC steps for PM-KISAN?',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-4 sm:py-6 h-[calc(100vh-8.5rem)] min-h-[620px] flex flex-col">
      {/* Top Banner */}
      <div className="mb-3 px-4 py-2 rounded-2xl frosted-glass text-xs text-slate-300 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="text-[11px] sm:text-xs">{t.officialNotice}</span>
        </div>
        <div className="hidden sm:flex items-center gap-2 shrink-0">
          <span className="text-cyan-300 font-mono-data text-[10px] font-bold px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/20">
            india.gov.in · myscheme.gov.in
          </span>
        </div>
      </div>

      {/* 3-Pane Workspace */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 overflow-hidden rounded-3xl frosted-glass-elevated">
        {/* LEFT PANE */}
        <div className="hidden lg:flex lg:col-span-3 flex-col border-r border-white/10 bg-slate-950/35 p-4 space-y-4 overflow-y-auto">
          <button
            onClick={() => {
              stopSpeaking();
              setConversationId(`conv_${Date.now()}`);
              setMessages([
                {
                  id: `welcome-${Date.now()}`,
                  sender: 'assistant',
                  text: 'New GOVAI NEXUS conversation started. How can I assist you with schemes, certificates, or civic grievances today?',
                  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                },
              ]);
            }}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/10 text-xs font-bold text-white transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 text-cyan-400" />
            <span>New Conversation</span>
          </button>

          {/* Search Grounding Toggle */}
          <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <span>Live Web Grounding</span>
              </div>
              <button
                type="button"
                onClick={() => setEnableSearchGrounding(!enableSearchGrounding)}
                aria-label="Toggle Google Search Grounding"
                className={`w-9 h-5 flex items-center rounded-full p-0.5 transition-colors cursor-pointer ${
                  enableSearchGrounding ? 'bg-cyan-500 justify-end' : 'bg-slate-700 justify-start'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-sm" />
              </button>
            </div>
            <p className="text-[11px] text-slate-400 leading-tight">
              Fetches live official portal citations via Google Search Grounding for recent scheme deadlines.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Explore by Topic
            </span>
            <div className="flex flex-col gap-1.5">
              {categoryChips.map((chip, idx) => {
                const Icon = chip.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => void handleSendMessage(chip.query)}
                    className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-cyan-500/30 text-left text-xs text-slate-300 hover:text-cyan-200 transition-all cursor-pointer"
                  >
                    <Icon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                    <span className="truncate">{chip.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {onLaunchActionAgent && (
            <button
              onClick={() => onLaunchActionAgent(inputPrompt || 'I need help preparing an official civic grievance.')}
              className="mt-auto w-full py-2.5 px-3 rounded-xl bg-violet-500/15 hover:bg-violet-500/25 border border-violet-500/30 text-violet-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowRightCircle className="w-4 h-4" />
              <span>Open Action Agent</span>
            </button>
          )}
        </div>

        {/* CENTER PANE */}
        <div className="lg:col-span-6 flex flex-col h-full bg-slate-950/15">
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[95%] sm:max-w-[90%] rounded-3xl p-4 sm:p-5 text-xs sm:text-sm leading-relaxed transition-all ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-br from-cyan-600 to-blue-700 text-white preserve-white rounded-br-md shadow-xl'
                      : 'bg-[#081226]/90 border border-white/10 text-slate-200 rounded-bl-md shadow-2xl space-y-4'
                  }`}
                >
                  {msg.sender === 'assistant' && (
                    <div className="flex items-center justify-between border-b border-white/10 pb-2 mb-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                        <div className="w-5 h-5 rounded-lg bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center">
                          <Sparkles className="w-3 h-3 text-cyan-300" />
                        </div>
                        <span>GOVAI NEXUS Intelligence</span>
                      </div>

                      <div className="flex items-center gap-1 text-slate-400">
                        <button
                          onClick={() => speakText(msg.id, msg.text, language, true)}
                          className={`p-1.5 rounded-lg hover:text-cyan-300 hover:bg-white/5 transition-colors cursor-pointer ${
                            isSpeaking(msg.id) ? 'text-cyan-400' : ''
                          }`}
                          title="Read aloud"
                        >
                          {isSpeaking(msg.id) ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleCopyMessage(msg.id, msg.text)}
                          className="p-1.5 rounded-lg hover:text-cyan-300 hover:bg-white/5 transition-colors cursor-pointer"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  )}

                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Live Grounding Links */}
                  {msg.groundingLinks && msg.groundingLinks.length > 0 && (
                    <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/25 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300 block">
                        Live Web Grounding Sources
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {msg.groundingLinks.map((link, idx) => (
                          <a
                            key={idx}
                            href={link.uri}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-900/80 border border-white/10 text-cyan-300 hover:underline"
                          >
                            <span className="truncate max-w-[200px]">{link.title}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Structured Card */}
                  {msg.structuredCard && (
                    <div className="mt-4 p-4 rounded-2xl bg-white/[0.03] border border-cyan-500/30 space-y-3.5">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <h4 className="font-extrabold text-cyan-300 text-sm sm:text-base">
                          {msg.structuredCard.schemeName || 'Government Service Details'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            const card = msg.structuredCard!;
                            const speechStr = `${card.schemeName}. ${card.relevanceReason}. Required documents: ${card.requiredDocuments?.join(', ')}`;
                            speakText(`card-${msg.id}`, speechStr, language);
                          }}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 bg-white/5 hover:bg-white/10 text-cyan-300 border border-white/10 cursor-pointer"
                        >
                          {isSpeaking(`card-${msg.id}`) ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                          <span>{isSpeaking(`card-${msg.id}`) ? 'Stop' : 'Read Aloud'}</span>
                        </button>
                      </div>

                      {msg.structuredCard.relevanceReason && (
                        <div className="text-xs text-slate-200 bg-cyan-950/30 p-3 rounded-xl border border-cyan-500/20">
                          <span className="font-bold text-amber-300 block mb-0.5 text-[11px] uppercase">
                            Why this may be relevant
                          </span>
                          {msg.structuredCard.relevanceReason}
                        </div>
                      )}

                      {msg.structuredCard.publishedEligibility?.length > 0 && (
                        <div className="space-y-1">
                          <span className="text-[11px] font-bold text-slate-300 uppercase">Published Criteria</span>
                          <ul className="space-y-1 text-xs text-slate-300 list-disc list-inside">
                            {msg.structuredCard.publishedEligibility.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {msg.structuredCard.requiredDocuments?.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-bold text-slate-300 uppercase">Required Documents</span>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.structuredCard.requiredDocuments.map((docItem, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 text-slate-200 text-xs border border-white/10"
                              >
                                <CheckCircle className="w-3 h-3 text-emerald-400" />
                                {docItem}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {msg.structuredCard.stepByStepProcess?.length > 0 && (
                        <div className="space-y-1.5">
                          <span className="text-[11px] font-bold text-slate-300 uppercase">Steps on Official Portal</span>
                          <div className="space-y-1.5 text-xs text-slate-300">
                            {msg.structuredCard.stepByStepProcess.map((step, idx) => (
                              <div key={idx} className="flex items-start gap-2">
                                <span className="w-4 h-4 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                                  {idx + 1}
                                </span>
                                <span>{step}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {msg.structuredCard.officialSource && (
                        <div className="pt-2.5 border-t border-white/10 flex items-center justify-between flex-wrap gap-2">
                          <a
                            href={msg.structuredCard.officialSource.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-cyan-300 font-bold hover:underline inline-flex items-center gap-1"
                          >
                            <span>{msg.structuredCard.officialSource.domain}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>

                          <button
                            onClick={() => onOpenSourceModal?.(msg.structuredCard!.officialSource)}
                            className="px-3 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Inspect Source</span>
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                  {msg.sender === 'assistant' && (
                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs text-slate-400 flex-wrap gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSaveToDashboard(msg)}
                          className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                            savedIds.has(msg.id) ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 hover:bg-white/10 text-slate-300'
                          }`}
                        >
                          {savedIds.has(msg.id) ? <BookmarkCheck className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
                          <span className="text-[11px]">{savedIds.has(msg.id) ? 'Saved' : 'Save'}</span>
                        </button>
                        <button
                          onClick={() => setFeedbackState((p) => ({ ...p, [msg.id]: 'up' }))}
                          className={`p-1.5 rounded-lg cursor-pointer ${feedbackState[msg.id] === 'up' ? 'text-emerald-400 bg-emerald-500/20' : 'hover:text-slate-200'}`}
                          title="Helpful"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setFeedbackState((p) => ({ ...p, [msg.id]: 'down' }))}
                          className={`p-1.5 rounded-lg cursor-pointer ${feedbackState[msg.id] === 'down' ? 'text-rose-400 bg-rose-500/20' : 'hover:text-slate-200'}`}
                          title="Needs improvement"
                        >
                          <ThumbsDown className="w-3.5 h-3.5" />
                        </button>
                        {onLaunchActionAgent && (
                          <button
                            onClick={() => onLaunchActionAgent(msg.text.slice(0, 300))}
                            className="px-2 py-1 rounded-lg bg-violet-500/15 text-violet-300 text-[11px] font-semibold hover:bg-violet-500/25 cursor-pointer"
                          >
                            Convert to Action Plan
                          </button>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono-data">{msg.timestamp}</span>
                    </div>
                  )}

                  {msg.suggestedQuestions && msg.suggestedQuestions.length > 0 && (
                    <div className="pt-2 space-y-1.5">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        Suggested Follow-ups
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestedQuestions.map((q, idx) => (
                          <button
                            key={idx}
                            onClick={() => void handleSendMessage(q)}
                            className="text-left text-[11px] px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-cyan-300 transition-colors cursor-pointer"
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

            {isLoading && (
              <div className="flex items-center justify-center py-4">
                <NeuralOrb />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 border-t border-white/10 bg-slate-950/70">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              {onOpenVoiceModal && (
                <button
                  type="button"
                  onClick={onOpenVoiceModal}
                  className="p-3 rounded-2xl bg-white/5 hover:bg-cyan-500/20 text-cyan-300 border border-white/10 transition-colors cursor-pointer"
                  title="Ask with JanVoice (6 languages)"
                >
                  <Mic className="w-4 h-4" />
                </button>
              )}

              <input
                id="ai-chat-input"
                type="text"
                value={inputPrompt}
                onChange={(e) => setInputPrompt(e.target.value)}
                placeholder="Ask about schemes, certificates, eligibility, or civic portals..."
                className="flex-1 bg-slate-900/90 border border-white/15 text-xs sm:text-sm text-white placeholder:text-slate-500 rounded-2xl px-4 py-3 focus:outline-none focus:border-cyan-400/80"
              />

              <button
                type="submit"
                disabled={!inputPrompt.trim() || isLoading}
                className="p-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold disabled:opacity-40 hover:from-cyan-400 hover:to-blue-500 transition-all shadow-lg flex items-center justify-center cursor-pointer"
              >
                {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          </div>
        </div>

        {/* RIGHT PANE */}
        <div className="hidden lg:flex lg:col-span-3 flex-col border-l border-white/10 bg-slate-950/35 p-4 space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Source Verification</span>
            </div>
            <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono-data font-bold">
              GOV Whitelist
            </span>
          </div>

          {activeSourceContext ? (
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-3">
              <div className="text-xs font-bold text-white leading-tight">{activeSourceContext.title}</div>
              <div className="text-[11px] text-slate-400 space-y-1.5">
                <div>
                  <span className="text-slate-500">Domain: </span>
                  <span className="font-mono-data text-cyan-300 font-semibold">{activeSourceContext.domain}</span>
                </div>
                <div>
                  <span className="text-slate-500">Ministry: </span>
                  <span className="text-slate-300">{activeSourceContext.ministryOrDepartment}</span>
                </div>
                <div>
                  <span className="text-slate-500">Last Verified: </span>
                  <span className="text-slate-300 font-mono-data">{activeSourceContext.lastVerifiedDate}</span>
                </div>
              </div>
              <button
                onClick={() => onOpenSourceModal?.(activeSourceContext)}
                className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-xs font-bold text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Inspect Verification</span>
              </button>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 text-xs text-slate-400 text-center">
              Ask a question to verify the official government portal domain and ministry details.
            </div>
          )}

          <div className="space-y-2">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              Official National Portals
            </span>
            <div className="space-y-1.5 text-xs">
              {[
                { label: 'myScheme Portal', url: 'https://www.myscheme.gov.in/' },
                { label: 'UMANG Services', url: 'https://web.umang.gov.in/' },
                { label: 'CPGRAMS Grievances', url: 'https://pgportal.gov.in/' },
                { label: 'DigiLocker India', url: 'https://www.digilocker.gov.in/' },
              ].map((item) => (
                <a
                  key={item.url}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white/[0.02] hover:bg-white/[0.06] border border-white/10 text-slate-300 hover:text-cyan-300 transition-colors"
                >
                  <span>{item.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
